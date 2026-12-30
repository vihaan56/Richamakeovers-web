import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { publicSite, visit } from '../lib/measurement';

const key = 'rm-analytics-v1';

export default function MeasurementChoice() {
  const { pathname } = useLocation();
  const [choice, setChoice] = useState(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!publicSite(window.location)) return;
    let saved;
    try { saved = localStorage.getItem(key); } catch { /* session only */ }
    setChoice(saved || 'unset');
    setOpen(!saved);
  }, []);
  useEffect(() => {
    if (choice === 'allow') visit();
  }, [choice, pathname]);

  function choose(value) {
    try { localStorage.setItem(key, value); } catch { /* session only */ }
    setOpen(false);
    setChoice(value);
    if (choice === 'allow' && value === 'decline') window.location.reload();
  }

  if (!choice || pathname.startsWith('/admin')) return null;
  return (
    <>
      <button type="button" className="underline" onClick={() => setOpen(true)}>Cookie settings</button>
      {open && (
        <section aria-label="Analytics cookies" className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-4 sm:bottom-4 z-[100] max-w-[min(23rem,calc(100vw-2rem))] border border-[#C8B49E] bg-[#FAF7F2] p-5 text-left text-sm leading-relaxed text-[#161412] shadow-lg">
          <p>May we use Google Analytics cookies to measure visits, ad performance and enquiries? You can change your choice in Cookie settings.</p>
          <div className="mt-3 flex gap-3">
            {['allow', 'decline'].map(value => (
              <button type="button" key={value} onClick={() => choose(value)} className="flex-1 border border-current py-3 capitalize">{value}</button>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
