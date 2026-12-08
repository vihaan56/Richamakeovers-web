import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export default function LightboxDialog({ items, currentIndex, onClose, onNavigate }) {
  const dialogRef = useRef(null);
  const pointerStartedOutside = useRef(false);
  const touchStartX = useRef(null);
  const isOpen = currentIndex !== null && currentIndex >= 0 && currentIndex < items.length;
  const current = isOpen ? items[currentIndex] : null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNavigate((currentIndex + 1) % items.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onNavigate((currentIndex - 1 + items.length) % items.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex, items.length, onNavigate]);

  // Fallback light-dismiss for browsers without native closedby="any" (Safari)
  const isOutsideContent = (e, dialog) => {
    const content = dialog.querySelector('[data-lightbox-frame]');
    if (!content) return e.target === dialog;
    const rect = content.getBoundingClientRect();
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  };

  const handlePointerDown = (e) => {
    if ('closedBy' in HTMLDialogElement.prototype) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    pointerStartedOutside.current = isOutsideContent(e, dialog);
  };

  const handlePointerUp = (e) => {
    if ('closedBy' in HTMLDialogElement.prototype) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (pointerStartedOutside.current && isOutsideContent(e, dialog)) {
      onClose();
    }
    pointerStartedOutside.current = false;
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={current ? 'lightbox-title' : undefined}
      aria-label={current ? undefined : 'Portfolio image preview'}
      onClose={onClose}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="m-auto max-h-[94dvh] max-w-[94vw] border-0 bg-transparent p-0 text-[#FAF7F2] outline-none"
    >
      {current && (
        <div
          data-lightbox-frame
          onTouchStart={(e) => {
            touchStartX.current = e.changedTouches?.[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null || items.length <= 1) return;
            const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
            const delta = endX - touchStartX.current;
            touchStartX.current = null;
            if (Math.abs(delta) > 45) {
              onNavigate(
                delta < 0
                  ? (currentIndex + 1) % items.length
                  : (currentIndex - 1 + items.length) % items.length
              );
            }
          }}
          className="relative flex flex-col items-center bg-[#161412] p-3 shadow-2xl sm:p-5"
        >
          <div className="mb-3 flex w-full items-center justify-between gap-4 border-b border-[#FAF7F2]/10 pb-3">
            <div>
              <h2 id="lightbox-title" className="font-serif text-xl font-medium text-[#FAF7F2] sm:text-2xl">
                {current.title || 'Bridal Portfolio'}
              </h2>
              {current.category && (
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#C8B49E]">
                  {current.category} · {currentIndex + 1} / {items.length}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              autoFocus
              aria-label="Close image preview"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-[#FAF7F2]/20 text-[#FAF7F2] transition-colors hover:border-[#B08D57] hover:text-[#D9B982]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="relative flex max-h-[74dvh] items-center justify-center overflow-hidden">
            <img
              src={current.fullSrc || current.src}
              alt={current.alt}
              width={current.width}
              height={current.height}
              className="max-h-[74dvh] w-auto max-w-full object-contain"
            />
          </div>

          {items.length > 1 && (
            <div className="mt-4 flex w-full items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => onNavigate((currentIndex - 1 + items.length) % items.length)}
                className="inline-flex min-h-11 items-center gap-2 border border-[#FAF7F2]/20 px-4 py-2 text-xs uppercase tracking-[0.18em] text-[#FAF7F2] transition-colors hover:border-[#B08D57] hover:text-[#D9B982]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </button>
              <button
                type="button"
                onClick={() => onNavigate((currentIndex + 1) % items.length)}
                className="inline-flex min-h-11 items-center gap-2 border border-[#FAF7F2]/20 px-4 py-2 text-xs uppercase tracking-[0.18em] text-[#FAF7F2] transition-colors hover:border-[#B08D57] hover:text-[#D9B982]"
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
