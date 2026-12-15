import { Suspense, lazy, useEffect, useState } from 'react';

const LazyFloralCanvas = lazy(() => import('./LuxuryFloralCanvas'));

export default function AmbientFloralLayer({ variant = 'hero' }) {
  const [enable3D, setEnable3D] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const desktopQuery = window.matchMedia('(min-width: 768px) and (pointer: fine)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluate = () => {
      setEnable3D(desktopQuery.matches && !motionQuery.matches);
    };

    evaluate();
    desktopQuery.addEventListener?.('change', evaluate);
    motionQuery.addEventListener?.('change', evaluate);
    return () => {
      desktopQuery.removeEventListener?.('change', evaluate);
      motionQuery.removeEventListener?.('change', evaluate);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      {/* Lightweight CSS champagne depth glow (always rendered, zero JS cost on mobile) */}
      <div
        className={`absolute -top-24 right-[-10%] h-96 w-96 rounded-full blur-3xl ${
          variant === 'light'
            ? 'bg-[#D9B982]/14'
            : 'bg-[#B08D57]/16'
        }`}
      />
      <div
        className={`absolute -bottom-28 left-[-8%] h-80 w-80 rounded-full blur-3xl ${
          variant === 'light'
            ? 'bg-[#E6DACB]/35'
            : 'bg-[#8A6938]/12'
        }`}
      />

      {!enable3D && (
        <div className={variant === 'light' ? 'touch-petals text-[#896437]' : 'touch-petals text-[#E9C998]'}>
          <i /><i /><i /><i /><i />
        </div>
      )}

      {enable3D && (
        <Suspense fallback={null}>
          <LazyFloralCanvas variant={variant} />
        </Suspense>
      )}
    </div>
  );
}
