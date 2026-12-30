const destination = 'G-Z3RW7FTM39';
const container = 'GTM-WF3VXVX9';
let active = false;
let previousPath;

export function publicSite({ hostname, pathname }) {
  return /^(www\.)?richamakeovers\.com$/i.test(hostname) && !/^\/admin/i.test(pathname);
}

// Never send outbound URLs. A WhatsApp fallback link can contain the entire enquiry.
export function contactEvent(link) {
  if (link.protocol === 'tel:') return 'phone_click';
  if (link.hostname === 'wa.me' && /^\/\d+\/?$/.test(link.pathname)) return 'whatsapp_click';
  return null;
}

function gtag() {
  window.dataLayer.push(arguments);
}

function send(event) {
  if (!active || !publicSite(location)) return;
  gtag('event', event, {
    send_to: destination,
    page_location: location.origin + location.pathname,
  });
}

export function savedEnquiry(payload) {
  if (payload?.ok && payload.inquiryId) send('generate_lead');
}

export function visit() {
  if (!publicSite(location) || previousPath === location.pathname) return;
  previousPath = location.pathname;
  if (active) {
    send('page_view');
    return;
  }
  active = true;
  window.dataLayer = window.dataLayer || [];
  gtag('consent', 'default', {
    analytics_storage: 'granted', ad_storage: 'denied',
    ad_user_data: 'denied', ad_personalization: 'denied',
  });
  const landing = new URL(location.pathname, location.origin);
  for (const [key, value] of new URLSearchParams(location.search)) {
    if (/^(gclid|gbraid|wbraid|utm_source|utm_medium|utm_campaign)$/.test(key)
        && /^[a-zA-Z0-9_.~-]{1,256}$/.test(value)) landing.searchParams.set(key, value);
  }
  gtag('set', { page_location: landing.href });
  // The initialization tag sends the first page view. React Router handles later views.
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtm.js?id=' + container;
  document.head.append(script);
  document.addEventListener('click', (e) => {
    const link = e.target.closest?.('a[href]');
    const event = link && contactEvent(link);
    if (event) send(event);
  }, true);
}
