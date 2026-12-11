import { createInquiry } from './_lib/db.js';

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

  // Always save inquiry into the website database first
  let savedInquiry = null;
  try {
    savedInquiry = await createInquiry({ name, phone, email, service, eventDate, message });
  } catch (err) {
    console.error('Failed to store contact inquiry:', err);
    return res.status(500).json({
      ok: false,
      error: 'Could not save your inquiry right now. Please use WhatsApp or Email below.',
    });
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL;
  const recipientEmail = process.env.CONTACT_TO_EMAIL || 'rsdchhabra1@gmail.com';

  if (resendApiKey) {
    try {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.CONTACT_FROM_EMAIL || 'Richa Makeovers <onboarding@resend.dev>',
          to: [recipientEmail],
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
        }),
      });
    } catch (err) {
      console.warn('Email relay failed (inquiry saved in DB):', err.message);
    }
  } else if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email, service, eventDate, message }),
      });
    } catch (err) {
      console.warn('Webhook relay failed (inquiry saved in DB):', err.message);
    }
  }

  return res.status(200).json({
    ok: true,
    inquiryId: savedInquiry?.id || savedInquiry?._id,
    message:
      'Thank you! Your appointment inquiry has been saved for Richa Makeovers. We will reach out shortly.',
  });
}
