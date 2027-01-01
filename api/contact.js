import { clientId } from './_lib/auth.js';
import { countAttempt, createInquiry, updateInquiry } from './_lib/db.js';

export const ALERT_FAILED_NOTE = 'Alert not sent. No email went out for this enquiry.';

// Generous, because many phones can share one mobile network address.
const MAX_ENQUIRIES = 10;
const WINDOW_MS = 60 * 60 * 1000;
const MAX_LENGTHS = { name: 120, phone: 30, email: 254, service: 120, eventDate: 30, message: 4000 };

async function post(label, url, headers, body) {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) return true;
    console.error(`${label} rejected the enquiry alert: HTTP ${res.status}`);
  } catch (err) {
    console.error(`${label} could not be reached for the enquiry alert:`, err.message);
  }
  return false;
}

// Returns true once one channel has accepted the alert.
async function notifyStudio(enquiry) {
  const { name, phone, email, service, eventDate, message } = enquiry;
  const { RESEND_API_KEY, CONTACT_WEBHOOK_URL, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = process.env;
  if (RESEND_API_KEY) {
    const sent = await post('Resend', 'https://api.resend.com/emails', { Authorization: `Bearer ${RESEND_API_KEY}` }, {
      from: CONTACT_FROM_EMAIL || 'Richa Makeovers <onboarding@resend.dev>',
      to: [CONTACT_TO_EMAIL || 'rsdchhabra1@gmail.com'],
      reply_to: email,
      subject: `New Appointment Inquiry: ${service || 'Makeup'} — ${name}`,
      text: [
        `Name: ${name}`,
        `Contact No.: ${phone}`,
        `Email: ${email}`,
        `Service: ${service || 'Not specified'}`,
        `Preferred Event Date: ${eventDate || 'Not specified'}`,
        '',
        `Message:\n${message || 'None'}`,
      ].join('\n'),
    });
    if (sent) return true;
  }
  if (CONTACT_WEBHOOK_URL && await post('Webhook', CONTACT_WEBHOOK_URL, {}, enquiry)) return true;
  if (!RESEND_API_KEY && !CONTACT_WEBHOOK_URL) console.error('No enquiry alert is configured.');
  return false;
}

// The persisted inquiry ID makes retrying safe even after a network timeout.
async function forwardToCRM(saved, enquiry) {
  const { BB_CRM_URL, BB_CRM_KEY } = process.env;
  if (!BB_CRM_URL || !BB_CRM_KEY) return false;
  const submission_id = saved?.id || saved?._id;
  if (!submission_id) return false;
  const { name, phone, email, service, eventDate, message } = enquiry;
  const payload = {
    submission_id: String(submission_id), name: name.slice(0, 120), phone, email,
    service: service.slice(0, 120),
    notes: [eventDate && 'Preferred date: ' + eventDate, message].filter(Boolean).join('\n').slice(0, 5000),
  };
  for (let attempt = 0; attempt < 2; attempt++) {
    if (await post('Brand Buddies CRM', BB_CRM_URL, { Authorization: 'Bearer ' + BB_CRM_KEY }, payload)) return true;
  }
  return false;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};

  // Non-autofillable bot trap check
  if (body.rm_hp_check) {
    return res.status(200).json({ ok: true, message: 'Inquiry received.' });
  }

  const name = String(body.name || '').trim();
  const phone = String(body.phone || '').trim();
  const email = String(body.email || '').trim();
  const service = String(body.service || '').trim();
  const eventDate = String(body.eventDate || '').trim();
  const message = String(body.message || '').trim();

  if (name.length < 2) {
    return res.status(400).json({ ok: false, error: 'Please enter a valid name.' });
  }
  if (phone.replace(/\D/g, '').length < 10) {
    return res.status(400).json({ ok: false, error: 'Please enter a valid 10-digit contact number.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
  }

  const enquiry = { name, phone, email, service, eventDate, message };
  if (Object.entries(MAX_LENGTHS).some(([field, max]) => enquiry[field].length > max)) {
    return res.status(400).json({ ok: false, error: 'Your enquiry is too long. Please shorten it and try again.' });
  }

  // Always save inquiry into the website database first
  let savedInquiry = null;
  try {
    const { attempts, waitMs } = await countAttempt(clientId(req, 'contact'), WINDOW_MS);
    if (attempts > MAX_ENQUIRIES) {
      res.setHeader('Retry-After', String(Math.max(1, Math.ceil(waitMs / 1000))));
      return res.status(429).json({
        ok: false,
        error: 'Too many enquiries were sent from this connection. Please use WhatsApp or Email below.',
      });
    }
    savedInquiry = await createInquiry(enquiry);
  } catch (err) {
    console.error('Failed to store contact inquiry:', err);
    return res.status(500).json({
      ok: false,
      error: 'Could not save your inquiry right now. Please use WhatsApp or Email below.',
    });
  }

  const [forwarded, alerted] = await Promise.all([
    forwardToCRM(savedInquiry, enquiry),
    process.env.RESEND_API_KEY || process.env.CONTACT_WEBHOOK_URL ? notifyStudio(enquiry) : false,
  ]);
  const notified = forwarded || alerted;
  if (!notified || (process.env.BB_CRM_KEY && !forwarded)) {
    // The dashboard shows this note beside the enquiry.
    await updateInquiry(savedInquiry._id, { notes: notified ? "CRM sync failed. Check the website enquiry." : ALERT_FAILED_NOTE })
      .catch(err => console.error('Could not flag enquiry', savedInquiry._id, err.message));
  }

  return res.status(200).json({
    ok: true,
    inquiryId: savedInquiry?.id || savedInquiry?._id,
    notified,
    message: notified
      ? 'Thank you! Your appointment inquiry has been saved for Richa Makeovers. We will reach out shortly.'
      : 'Your enquiry is saved, but our instant alert did not go out. Please also send it on WhatsApp so Richa sees it quickly.',
  });
}
