import assert from 'node:assert/strict';
import { visit, savedEnquiry } from '../src/lib/measurement.js';

const scripts = [];
let click;
globalThis.window = {};
globalThis.document = {
  createElement: () => ({}),
  head: { append: s => scripts.push(s.src) },
  addEventListener: (name, handler) => { if (name === 'click') click = handler; },
};
globalThis.location = new URL('https://preview.example/contact/');
visit();
location = new URL('https://www.richamakeovers.com/admin/');
visit();
assert.equal(scripts.length, 0);
location = new URL('https://www.richamakeovers.com/?email=private');
savedEnquiry({ ok: true, inquiryId: 'private' });
assert.equal(window.dataLayer, undefined);
visit();
visit();
assert.equal(scripts.length, 1);
location.pathname = '/contact/';
visit();
visit();
for (const href of ['https://wa.me/?text=private', 'https://wa.me/919927200552?text=private', 'tel:+918218754368', 'mailto:private@example.com']) {
  click({ target: { closest: () => new URL(href) } });
}
savedEnquiry({ ok: false });
savedEnquiry({ ok: true });
savedEnquiry({ ok: true, inquiryId: 'private' });
location.pathname = '/admin/';
visit();
savedEnquiry({ ok: true, inquiryId: 'private' });
assert.deepEqual(window.dataLayer.filter(x => x[0] === 'event').map(x => x[1]),
  ['page_view', 'whatsapp_click', 'phone_click', 'generate_lead']);
assert.doesNotMatch(JSON.stringify(window.dataLayer), /private|919927200552|918218754368/);
console.log('Measurement checks passed');
