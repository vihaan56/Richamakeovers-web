export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};

  // Honeypot check
  if (body.website) {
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

  const resendApiKey = process.env.RESEND_API_KEY;
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL;
  const recipientEmail = process.env.CONTACT_TO_EMAIL || 'rsdchhabra1@gmail.com';

  if (resendApiKey) {
    try {
      const resendRes = await fetch('https://api.resend.com/emails', {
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

      if (!resendRes.ok) {
        return res.status(502).json({
          ok: false,
          error: 'Email service returned an error. Please use WhatsApp or Email below.',
        });
      }

      return res.status(200).json({
        ok: true,
        message: 'Thank you! Your appointment request has been sent to Richa Makeovers.',
      });
    } catch {
      return res.status(502).json({
        ok: false,
        error: 'Could not connect to email relay. Please use WhatsApp or Email below.',
      });
    }
  }

  if (webhookUrl) {
    try {
      const hookRes = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email, service, eventDate, message }),
      });

      if (!hookRes.ok) {
        return res.status(502).json({
          ok: false,
          error: 'Booking webhook returned an error. Please use WhatsApp or Email below.',
        });
      }

      return res.status(200).json({
        ok: true,
        message: 'Thank you! Your appointment request has been sent to Richa Makeovers.',
      });
    } catch {
      return res.status(502).json({
        ok: false,
        error: 'Could not reach booking webhook. Please use WhatsApp or Email below.',
      });
    }
  }

  return res.status(503).json({
    ok: false,
    error:
      'Direct email delivery is not configured yet on this deployment. Click "Send Inquiry via WhatsApp" or "Open Email App" below to send your details instantly.',
  });
}
