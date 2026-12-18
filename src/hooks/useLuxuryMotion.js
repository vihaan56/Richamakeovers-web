import { deferDecoration } from '../lib/deferDecoration';
import { useEffect } from 'react';

export function useHeroLuxuryMotion(heroRef) {
  useEffect(() => {
    const heroEl = heroRef?.current;
    if (!heroEl || typeof window === 'undefined') return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktop = window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches;
    if (reducedMotion || !isDesktop) return undefined;

    let ctx;
    let active = true;

    const cancel = deferDecoration(() => Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      .then(([{ gsap }, { ScrollTrigger }]) => {
        if (!active || !heroEl) return;
        gsap.registerPlugin(ScrollTrigger);

        ctx = gsap.context(() => {
          const portrait = heroEl.querySelector('[data-hero-portrait]');
          const promoBadge = heroEl.querySelector('[data-hero-badge]');

          if (portrait) {
            gsap.to(portrait, {
              yPercent: -5,
              ease: 'none',
              scrollTrigger: {
                trigger: heroEl,
                start: 'top top',
                end: 'bottom top',
                scrub: 0.7,
              },
            });
          }

          if (promoBadge) {
            gsap.to(promoBadge, {
              y: -14,
              ease: 'none',
              scrollTrigger: {
                trigger: heroEl,
                start: 'top top',
                end: 'bottom top',
                scrub: 0.6,
              },
            });
          }
        }, heroEl);
      })
      .catch(() => {
        // Ignore dynamic motion load failure gracefully
      }));

    return () => {
      cancel();
      active = false;
      ctx?.revert();
    };
  }, [heroRef]);
}
