import { savedEnquiry } from '../lib/measurement';
import AmbientFloralLayer from '../components/AmbientFloralLayer';
import { useEffect, useId, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { fadeUp } from '../animations/variants';
import ReviewProof from '../components/ReviewProof';
import { FORM_SERVICES } from '../data/siteData';
import { useStudioSettings } from '../hooks/useStudioSettings';

const DIRECTIONS_URL = 'https://www.google.com/maps/dir/?api=1&destination=' +
  encodeURIComponent('Richa Makeovers, 138 Sikandra-Bodla Road, near Kargil Hospital, Agra 282007');

export default function ContactPage() {
  const { business } = useStudioSettings();
  const [searchParams] = useSearchParams();
  const initialService = FORM_SERVICES.includes(searchParams.get('service'))
    ? searchParams.get('service')
    : '';

  const [formState, setFormState] = useState({
    name: '',
    phone: '',
    email: '',
    service: '',
    eventDate: '',
    message: '',
  });

  const [touched, setTouched] = useState({});
  const [formResetKey, setFormResetKey] = useState(0);
  const [status, setStatus] = useState({ type: 'idle', text: '' });
  const [submitting, setSubmitting] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const formRef = useRef(null);
  const baseId = useId();

  // Set after load: the prerendered form has no service, and hydration keeps its value.
  useEffect(() => {
    if (initialService) setFormState((prev) => ({ ...prev, service: initialService }));
  }, [initialService]);

  const validateField = (field, value) => {
    const trimmed = String(value || '').trim();
    if (field === 'name') {
      if (trimmed.length < 2) return 'Please enter your full name.';
    }
    if (field === 'phone') {
      const digits = trimmed.replace(/\D/g, '');
      if (digits.length < 10) return 'Enter a valid 10-digit mobile or WhatsApp number.';
    }
    if (field === 'email') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return 'Enter an email address in the format you@example.com.';
      }
    }
    return '';
  };

  const errors = {
    name: validateField('name', formState.name),
    phone: validateField('phone', formState.phone),
    email: validateField('email', formState.email),
  };

  const buildWhatsAppLink = () => {
    const lines = [
      'Hello Richa Makeovers, I would like to book an appointment:',
      `Name: ${formState.name || '-'}`,
      `Contact No.: ${formState.phone || '-'}`,
      `Email: ${formState.email || '-'}`,
      `Service: ${formState.service || 'Not specified'}`,
      formState.eventDate ? `Event Date: ${formState.eventDate}` : null,
      formState.message ? `Message: ${formState.message}` : null,
    ]
      .filter(Boolean)
      .join('\n');
    return `https://wa.me/${business.whatsappNumber}?text=${encodeURIComponent(lines)}`;
  };

  const buildMailtoLink = () => {
    const subject = `Appointment Inquiry — ${formState.service || 'Makeup Booking'} (${formState.name})`;
    const body = [
      `Name: ${formState.name}`,
      `Contact No.: ${formState.phone}`,
      `Email: ${formState.email}`,
      `Service: ${formState.service || 'Not specified'}`,
      `Event Date: ${formState.eventDate || 'Not specified'}`,
      '',
      `Message:\n${formState.message || ''}`,
    ].join('\n');
    return `mailto:${business.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setFormState((prev) => ({ ...prev, [field]: value }));
    if (status.type !== 'idle') {
      setStatus({ type: 'idle', text: '' });
    }
  };

  const handleBlur = (field) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    if (errors[field]) {
      setAnnouncement(`${field}: ${errors[field]}`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, phone: true, email: true });

    const firstInvalidKey = ['name', 'phone', 'email'].find((k) => Boolean(errors[k]));
    if (firstInvalidKey) {
      const targetEl = document.getElementById(`${baseId}-${firstInvalidKey}`);
      targetEl?.focus();
      setAnnouncement(errors[firstInvalidKey]);
      return;
    }

    setSubmitting(true);
    setStatus({ type: 'idle', text: '' });

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formState),
      });

      const payload = await response.json().catch(() => ({}));

      if (response.ok && payload.ok) {
        savedEnquiry(payload);
        if (payload.notified === false) {
          // Keep the form filled so the WhatsApp button carries the details.
          setStatus({ type: 'fallback', text: payload.message });
          setAnnouncement(payload.message);
          return;
        }
        setStatus({
          type: 'success',
          text:
            payload.message ||
            'Your appointment inquiry has been sent to Richa Makeovers. We will reach out shortly.',
        });
        setAnnouncement('Appointment inquiry sent.');
        setFormState({
          name: '',
          phone: '',
          email: '',
          service: '',
          eventDate: '',
          message: '',
        });
        setTouched({});
        setFormResetKey((k) => k + 1);
      } else {
        setStatus({
          type: 'fallback',
          text:
            payload.error ||
            'Direct form email relay is not configured on this server yet. Use the pre-filled WhatsApp or Email buttons below to send your validated inquiry immediately.',
        });
        setAnnouncement(
          'Form endpoint unavailable. Please use the pre-filled WhatsApp or Email button below.'
        );
      }
    } catch {
      setStatus({
        type: 'fallback',
        text:
          'Unable to reach the form server right now. Send your validated booking details directly via WhatsApp or your email app below.',
      });
      setAnnouncement(
        'Unable to reach the form server. Use WhatsApp or Email below to send your inquiry.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-[#E6DACB] bg-[#F3ECE1]/55 py-16 lg:py-24">
        <AmbientFloralLayer variant="light" />
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-10">
          <motion.div variants={fadeUp} initial={false} animate="visible">
            <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#8A6938]">
              Reservations &amp; Inquiries
            </span>
            <h1 className="mt-4 font-serif text-4xl font-medium tracking-tight text-[#161412] sm:text-5xl lg:text-6xl">
              Makeup Artist in Sikandra, Agra
            </h1>
            <p className="mt-5 text-sm leading-relaxed text-[#4E4842] sm:text-base">
              Richa Makeovers is on Sikandra-Bodla Road, near Kargil Hospital.
              Share your date, venue and the time you need to be ready. Send an enquiry
              below or message the studio on WhatsApp. Your booking is confirmed
              only after the studio confirms availability and arrangements with you.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="bg-[#FAF7F2] py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-10">
          {/* Contact Form */}
          <div className="border border-[#E6DACB] bg-[#FAF7F2] p-6 sm:p-10 lg:col-span-7">
            <h2 className="font-serif text-3xl font-medium text-[#161412]">Get In Touch</h2>
            <p className="mt-2 text-sm text-[#4E4842]">
              Fields marked with <span aria-hidden="true">*</span>
              <span className="visually-hidden">an asterisk</span> are required.
            </p>

            <div aria-live="polite" className="visually-hidden">
              {announcement}
            </div>

            <form
              ref={formRef}
              onSubmit={handleSubmit}
              noValidate
              aria-label="Appointment inquiry form"
              className="mt-8 space-y-6"
            >
              <div key={formResetKey} className="space-y-6">
                <div>
                <label
                  htmlFor={`${baseId}-name`}
                  className="block text-xs font-medium uppercase tracking-[0.18em] text-[#161412]"
                >
                  Name <span aria-hidden="true">*</span>
                </label>
                <input
                  id={`${baseId}-name`}
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  enterKeyHint="next"
                  placeholder="Your full name"
                  value={formState.name}
                  onChange={handleChange('name')}
                  onBlur={handleBlur('name')}
                  aria-invalid={touched.name && errors.name ? 'true' : 'false'}
                  aria-describedby={touched.name && errors.name ? `${baseId}-name-err` : undefined}
                  className={`editorial-input mt-2 w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412] placeholder:text-[#787068] ${
                    touched.name && errors.name ? 'user-invalid-fallback' : ''
                  }`}
                />
                {touched.name && errors.name && (
                  <p
                    id={`${baseId}-name-err`}
                    className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B42318]"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.name}</span>
                  </p>
                )}
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`${baseId}-phone`}
                    className="block text-xs font-medium uppercase tracking-[0.18em] text-[#161412]"
                  >
                    Contact No. <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id={`${baseId}-phone`}
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    required
                    autoComplete="tel"
                    enterKeyHint="next"
                    placeholder="+91 98XXXXXXXX"
                    value={formState.phone}
                    onChange={handleChange('phone')}
                    onBlur={handleBlur('phone')}
                    aria-invalid={touched.phone && errors.phone ? 'true' : 'false'}
                    aria-describedby={touched.phone && errors.phone ? `${baseId}-phone-err` : undefined}
                    className={`editorial-input mt-2 w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412] placeholder:text-[#787068] ${
                      touched.phone && errors.phone ? 'user-invalid-fallback' : ''
                    }`}
                  />
                  {touched.phone && errors.phone && (
                    <p
                      id={`${baseId}-phone-err`}
                      className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B42318]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.phone}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor={`${baseId}-email`}
                    className="block text-xs font-medium uppercase tracking-[0.18em] text-[#161412]"
                  >
                    Email <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id={`${baseId}-email`}
                    name="email"
                    type="email"
                    inputMode="email"
                    required
                    autoComplete="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="next"
                    placeholder="you@example.com"
                    value={formState.email}
                    onChange={handleChange('email')}
                    onBlur={handleBlur('email')}
                    aria-invalid={touched.email && errors.email ? 'true' : 'false'}
                    aria-describedby={touched.email && errors.email ? `${baseId}-email-err` : undefined}
                    className={`editorial-input mt-2 w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412] placeholder:text-[#787068] ${
                      touched.email && errors.email ? 'user-invalid-fallback' : ''
                    }`}
                  />
                  {touched.email && errors.email && (
                    <p
                      id={`${baseId}-email-err`}
                      className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B42318]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`${baseId}-service`}
                    className="block text-xs font-medium uppercase tracking-[0.18em] text-[#161412]"
                  >
                    Services
                  </label>
                  <select
                    id={`${baseId}-service`}
                    name="service"
                    value={formState.service}
                    onChange={handleChange('service')}
                    className="editorial-input mt-2 w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412]"
                  >
                    <option value="">Select Service</option>
                    {FORM_SERVICES.map((svc) => (
                      <option key={svc} value={svc}>
                        {svc}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor={`${baseId}-date`}
                    className="block text-xs font-medium uppercase tracking-[0.18em] text-[#161412]"
                  >
                    Preferred Event Date
                  </label>
                  <input
                    id={`${baseId}-date`}
                    name="eventDate"
                    type="date"
                    value={formState.eventDate}
                    onChange={handleChange('eventDate')}
                    className="editorial-input mt-2 w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor={`${baseId}-message`}
                  className="block text-xs font-medium uppercase tracking-[0.18em] text-[#161412]"
                >
                  Comment or Message
                </label>
                <textarea
                  id={`${baseId}-message`}
                  name="message"
                  rows={4}
                  placeholder="Share your venue in Agra, event timing, or makeup preferences"
                  value={formState.message}
                  onChange={handleChange('message')}
                  className="editorial-input mt-2 w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412] placeholder:text-[#787068]"
                />
              </div>
              </div>

              {status.type === 'success' && (
                <div
                  role="status"
                  className="flex items-start gap-3 border border-[#188038]/30 bg-[#ECFDF3] p-4 text-sm text-[#065F46]"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  <p>{status.text}</p>
                </div>
              )}

              {status.type === 'fallback' && (
                <div
                  role="status"
                  className="space-y-3 border border-[#B08D57] bg-[#F3ECE1] p-5 text-sm text-[#161412]"
                >
                  <p>{status.text}</p>
                  <div className="flex flex-wrap gap-3">
                    <a
                      href={buildWhatsAppLink()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 bg-[#161412] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF7F2] hover:bg-[#8A6938]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      Send Inquiry via WhatsApp
                    </a>
                    <a
                      href={buildMailtoLink()}
                      className="inline-flex min-h-11 items-center gap-2 border border-[#161412] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#161412] hover:bg-[#161412] hover:text-[#FAF7F2]"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      Open Email App
                    </a>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-12 items-center gap-2.5 bg-[#161412] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#FAF7F2] transition-colors hover:bg-[#8A6938] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {submitting ? 'Sending Request...' : 'Send Request'}
                </button>

                <a
                  href={buildWhatsAppLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center gap-2 border border-[#B08D57] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#161412] transition-colors hover:bg-[#F3ECE1]"
                >
                  <MessageCircle className="h-4 w-4 text-[#8A6938]" aria-hidden="true" />
                  Book on WhatsApp
                </a>
              </div>
            </form>
          </div>

          {/* Studio Info & Map */}
          <div className="space-y-6 lg:col-span-5">
            <div className="border border-[#E6DACB] bg-[#F3ECE1]/60 p-8">
              <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#8A6938]">
                Agra Studio
              </span>
              <h2 className="mt-2 font-serif text-3xl font-medium text-[#161412]">
                Studio Details
              </h2>
              <dl className="mt-6 space-y-5 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#8A6938]" aria-hidden="true" />
                  <div>
                    <dt className="text-[11px] uppercase tracking-[0.18em] text-[#787068]">Address</dt>
                    <dd className="mt-1 text-[#161412]">{business.address}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#8A6938]" aria-hidden="true" />
                  <div>
                    <dt className="text-[11px] uppercase tracking-[0.18em] text-[#787068]">Call</dt>
                    <dd className="mt-1">
                      <a href={business.phoneHref} className="font-medium text-[#161412] hover:text-[#8A6938]">
                        {business.phoneDisplay}
                      </a>
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#8A6938]" aria-hidden="true" />
                  <div>
                    <dt className="text-[11px] uppercase tracking-[0.18em] text-[#787068]">WhatsApp</dt>
                    <dd className="mt-1">
                      <a
                        href={business.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-[#161412] hover:text-[#8A6938]"
                      >
                        {business.whatsappDisplay}
                      </a>
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#8A6938]" aria-hidden="true" />
                  <div>
                    <dt className="text-[11px] uppercase tracking-[0.18em] text-[#787068]">Email</dt>
                    <dd className="mt-1">
                      <a href={business.emailHref} className="text-[#161412] hover:text-[#8A6938]">
                        {business.email}
                      </a>
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#8A6938]" aria-hidden="true" />
                  <div>
                    <dt className="text-[11px] uppercase tracking-[0.18em] text-[#787068]">Hours</dt>
                    <dd className="mt-1 text-[#161412]">{business.hours}</dd>
                  </div>
                </div>
              </dl>

              <div className="mt-7 space-y-3 border-t border-[#E6DACB] pt-6">
                <a
                  href={business.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2.5 border border-[#161412] px-5 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#161412] transition-colors hover:bg-[#161412] hover:text-[#FAF7F2]"
                >
                  <Instagram className="h-4 w-4" aria-hidden="true" />
                  Follow @richa_makeovers_ on Instagram
                </a>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <Link
                    to="/portfolio/"
                    className="inline-flex min-h-11 items-center justify-center border border-[#E6DACB] bg-[#FAF7F2] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#4E4842] hover:border-[#161412] hover:text-[#161412]"
                  >
                    View Portfolio
                  </Link>
                  <Link
                    to="/prices/"
                    className="inline-flex min-h-11 items-center justify-center border border-[#E6DACB] bg-[#FAF7F2] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#4E4842] hover:border-[#161412] hover:text-[#161412]"
                  >
                    Studio Prices
                  </Link>
                </div>
              </div>
            </div>

            <div className="overflow-hidden border border-[#E6DACB] bg-[#FAF7F2]">
              <iframe
                src={business.mapEmbedContact}
                title="Richa Makeovers Agra location on Google Maps"
                width="600"
                height="340"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[320px] w-full border-0"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[#E6DACB] bg-[#F3ECE1]/50">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-20">
          <h2 className="font-serif text-4xl font-medium">Finding the studio in Sikandra</h2>
          <div className="mt-6 grid gap-8 leading-relaxed text-[#4E4842] md:grid-cols-2 lg:gap-16">
            <div>
              <p>
                Look for Kargil Hospital on Sikandra-Bodla Road. The studio is close by in
                Dushyant Nagar, about 2 km by road from Akbar’s Tomb. Call when you’re near
                and the studio can guide you to the entrance.
              </p>
              <a href={DIRECTIONS_URL} target="_blank" rel="noopener noreferrer"
                className="mt-5 inline-flex min-h-12 items-center gap-2 bg-[#161412] px-5 py-3 text-xs font-semibold uppercase tracking-[0.13em] text-[#FAF7F2] hover:bg-[#493B31]">
                <MapPin size={16} aria-hidden="true" /> Get directions
              </a>
            </div>
            <div>
              <p>
                Getting several people ready? Read{' '}
                <Link to="/blog/makeup-artist-near-kargil-hospital-agra/" className="font-medium underline decoration-[#B08D57] underline-offset-4">how to choose between the studio and your venue</Link>.
                You can also see <Link to="/bridal-makeup-agra/" className="font-medium underline decoration-[#B08D57] underline-offset-4">bridal makeup</Link>
                {' '}and <Link to="/party-makeup-agra/" className="font-medium underline decoration-[#B08D57] underline-offset-4">party makeup</Link> before you enquire.
              </p>
              <ReviewProof className="mt-4" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
