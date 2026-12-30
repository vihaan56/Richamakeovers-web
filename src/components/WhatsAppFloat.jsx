import { Link } from 'react-router-dom';
import { Calendar, MessageCircle } from 'lucide-react';
import { useStudioSettings } from '../hooks/useStudioSettings';

export default function WhatsAppFloat() {
  const { business } = useStudioSettings();
  return (
    <>
      {/* Mobile sticky booking & WhatsApp bar */}
      <div
        role="region"
        aria-label="Quick booking actions"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#B08D57]/35 bg-[#161412]/95 px-3 py-2.5 backdrop-blur-md sm:hidden"
        style={{ paddingBottom: 'max(0.625rem, env(safe-area-inset-bottom))' }}
      >
        <div className="mx-auto grid max-w-md grid-cols-2 gap-2.5">
          <Link
            to="/contact/"
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 bg-[#B08D57] px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#161412] transition-colors active:bg-[#D9B982]"
          >
            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Check Date
          </Link>
          <a
            href={business.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp with Richa Makeovers"
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 border border-[#FAF7F2]/30 bg-transparent px-3 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#FAF7F2] transition-colors active:border-[#D9B982]"
          >
            <MessageCircle className="h-3.5 w-3.5 shrink-0 text-[#D9B982]" aria-hidden="true" />
            WhatsApp
          </a>
        </div>
      </div>

      {/* Desktop / tablet floating WhatsApp CTA */}
      <a
        href={business.whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp with Richa Makeovers"
        className="fixed right-5 bottom-5 z-30 hidden items-center gap-2.5 rounded-full border border-[#B08D57]/40 bg-[#161412] px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#8A6938] sm:inline-flex"
      >
        <MessageCircle className="h-4 w-4 text-[#D9B982]" aria-hidden="true" />
        <span>WhatsApp Us</span>
      </a>
    </>
  );
}
