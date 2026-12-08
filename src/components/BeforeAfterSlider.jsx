import { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

export default function BeforeAfterSlider({ pair }) {
  const [position, setPosition] = useState(50);
  const frameRef = useRef(null);
  const draggingRef = useRef(false);

  const updatePositionFromPointer = (clientX) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    setPosition(Math.max(0, Math.min(100, Math.round(pct))));
  };

  return (
    <article className="luxury-card border border-[#E6DACB] bg-[#FAF7F2] p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h3 className="font-serif text-2xl font-medium text-[#161412]">{pair.title}</h3>
          <p className="mt-1 text-sm text-[#4E4842]">{pair.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPosition(15)}
            className="min-h-11 border border-[#E6DACB] px-3.5 py-2 text-[11px] uppercase tracking-[0.18em] text-[#4E4842] transition-colors hover:border-[#161412] hover:text-[#161412]"
          >
            After
          </button>
          <button
            type="button"
            onClick={() => setPosition(85)}
            className="min-h-11 border border-[#E6DACB] px-3.5 py-2 text-[11px] uppercase tracking-[0.18em] text-[#4E4842] transition-colors hover:border-[#161412] hover:text-[#161412]"
          >
            Before
          </button>
        </div>
      </div>

      <div
        ref={frameRef}
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture?.(e.pointerId);
          updatePositionFromPointer(e.clientX);
        }}
        onPointerMove={(e) => {
          if (draggingRef.current) {
            updatePositionFromPointer(e.clientX);
          }
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        className="relative aspect-[3/4] w-full touch-pan-y overflow-hidden bg-[#F3ECE1] select-none"
      >
        <img
          src={pair.after.src}
          alt={pair.after.alt}
          width={pair.after.width}
          height={pair.after.height}
          loading="lazy"
          className="h-full w-full object-cover object-top"
        />

        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src={pair.before.src}
            alt={pair.before.alt}
            width={pair.before.width}
            height={pair.before.height}
            loading="lazy"
            className="h-full w-full object-cover object-top"
          />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-[#FAF7F2] shadow"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#B08D57] bg-[#161412]/90 text-[#FAF7F2] shadow-lg">
            <MoveHorizontal className="h-4 w-4" />
          </div>
        </div>

        <span className="pointer-events-none absolute top-3 left-3 bg-[#161412]/80 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#FAF7F2]">
          Before
        </span>
        <span className="pointer-events-none absolute top-3 right-3 bg-[#FAF7F2]/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#161412]">
          After
        </span>

        <label htmlFor={`slider-${pair.id}`} className="visually-hidden">
          Compare before and after makeup for {pair.title}
        </label>
        <input
          id={`slider-${pair.id}`}
          type="range"
          min={0}
          max={100}
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label={`Before and after comparison slider for ${pair.title}`}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
    </article>
  );
}
