import { MessageCircle } from 'lucide-react';
import { useStudioSettings } from '../hooks/useStudioSettings';

export default function WhatsAppFloat() {
  const { business } = useStudioSettings();
  return (
    <a
      href={business.whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp with Richa Makeovers"
      className="fixed right-5 bottom-5 z-30 inline-flex items-center gap-2.5 rounded-full border border-[#B08D57]/40 bg-[#161412] px-4 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#8A6938] sm:px-5"
    >
      <MessageCircle className="h-4 w-4 text-[#D9B982]" aria-hidden="true" />
      <span>WhatsApp Us</span>
    </a>
  );
}
