import imageVariants from '../data/imageVariants.json';
import { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Maximize2 } from 'lucide-react';
import { fadeUp, VIEWPORT_ONCE } from '../animations/variants';
import ServiceLinks from '../components/ServiceLinks';
import SectionHeading from '../components/SectionHeading';
import LightboxDialog from '../components/LightboxDialog';
import BeforeAfterSlider from '../components/BeforeAfterSlider';
import AmbientFloralLayer from '../components/AmbientFloralLayer';
import { BEFORE_AFTER_PAIRS, PORTFOLIO_ITEMS } from '../data/portfolioData';
import { loadPortfolioData } from '../lib/sanityClient';
import { useStudioSettings } from '../hooks/useStudioSettings';

const CATEGORIES = ['All', 'Bridal', 'Engagement & Reception', 'Party & Glam'];

export default function PortfolioPage() {
  const { business } = useStudioSettings();
  const [portfolioItems, setPortfolioItems] = useState(PORTFOLIO_ITEMS);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    let active = true;
    loadPortfolioData().then((items) => {
      if (active && Array.isArray(items)) {
        const normalized = items.map((item) => ({
          id: item._id || item.slug?.current || item.title,
          src: item.image?.asset?.url || item.src,
          fullSrc: item.image?.asset?.fullUrl || item.image?.asset?.url || item.fullSrc || item.src,
          alt: item.image?.alt || item.alt || item.title,
          category: item.category,
          title: item.title,
          width: item.image?.asset?.metadata?.dimensions?.width || item.width,
          height: item.image?.asset?.metadata?.dimensions?.height || item.height,
        }));
        setPortfolioItems(normalized);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const items = portfolioItems;

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') return items;
    return items.filter((item) => item.category === selectedCategory);
  }, [items, selectedCategory]);

  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-[#E6DACB] bg-[#F3ECE1]/55 py-16 lg:py-24">
        <AmbientFloralLayer variant="light" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-10">
          <motion.div variants={fadeUp} initial={false} animate="visible" className="mx-auto max-w-3xl">
            <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#8A6938]">
              Real Brides &amp; Editorial Transformations
            </span>
            <h1 className="mt-4 font-serif text-4xl font-medium tracking-tight text-[#161412] sm:text-5xl lg:text-6xl">
              Bridal, Engagement &amp; Party Makeup Photos
            </h1>
            <p className="mt-5 text-sm leading-relaxed text-[#4E4842] sm:text-base">
              Explore bridal, engagement, reception, and party makeovers crafted by Richa
              Chhabra in Agra. View{' '}
              <Link
                to="/prices/"
                className="font-medium text-[#8A6938] underline decoration-[#B08D57] underline-offset-4 hover:text-[#161412]"
              >
                studio packages &amp; pricing
              </Link>{' '}
              or <Link to="/bridal-makeup-agra/" className="underline underline-offset-4">plan your wedding look with Richa</Link>.
              Looking for ideas? Read about{' '}
              <Link to="/blog/indian-wedding-makeup-trends-2026/" className="underline underline-offset-4">bridal makeup trends for 2026</Link>.
              Select any portrait below for a closer look.
            </p>
          </motion.div>

          <div
            className="mt-10 flex flex-wrap items-center justify-center gap-2.5"
            role="group"
            aria-label="Filter portfolio by category"
          >
            {CATEGORIES.map((category) => {
              const count =
                category === 'All'
                  ? items.length
                  : items.filter((i) => i.category === category).length;

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(category);
                    setLightboxIndex(null);
                  }}
                  aria-pressed={selectedCategory === category}
                  className={`min-h-11 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
                    selectedCategory === category
                      ? 'bg-[#161412] text-[#FAF7F2]'
                      : 'border border-[#E6DACB] bg-[#FAF7F2] text-[#4E4842] hover:border-[#161412] hover:text-[#161412]'
                  }`}
                >
                  {category} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-[#FAF7F2] py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item, idx) => (
              <motion.button
                key={item.id}
                type="button"
                variants={fadeUp}
                initial={idx < 3 ? false : 'hidden'}
                whileInView="visible"
                viewport={VIEWPORT_ONCE}
                custom={(idx % 3) * 0.06}
                onClick={() => setLightboxIndex(idx)}
                aria-label={`Open full preview of ${item.title}`}
                className="editorial-photo-wrap luxury-card group relative flex flex-col overflow-hidden border border-[#E6DACB] bg-[#F3ECE1] text-left"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden">
                  <img
                    src={item.src}
                    srcSet={imageVariants[item.src]}
                    sizes="(min-width: 1280px) 384px, (min-width: 1024px) calc((100vw - 128px) / 3), (min-width: 640px) calc(50vw - 36px), calc(100vw - 32px)"
                    alt={item.alt}
                    width={item.width}
                    height={item.height}
                    fetchPriority={idx < 2 ? 'high' : undefined}
                    loading={idx < 3 ? 'eager' : 'lazy'}
                    className="h-full w-full object-cover object-top"
                  />
                  <span className="absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center bg-[#161412]/70 text-[#FAF7F2] opacity-0 backdrop-blur-xs transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <Maximize2 className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
                <div className="flex w-full items-center justify-between gap-3 bg-[#FAF7F2] px-5 py-4">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#8A6938]">
                      {item.category}
                    </p>
                    <h2 className="mt-0.5 font-serif text-xl font-medium text-[#161412]">
                      {item.title}
                    </h2>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Before & After Bridal Transformations */}
      <section className="border-t border-[#E6DACB] bg-[#F3ECE1]/65 py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <SectionHeading
            eyebrow="Transformation Stories"
            title="Before & After Bridal Artistry"
            subtitle="Slide across each portrait to compare bare-skin preparation with the finished bridal transformation."
          />

          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            {BEFORE_AFTER_PAIRS.map((pair) => (
              <BeforeAfterSlider key={pair.id} pair={pair} />
            ))}
          </div>
        </div>
      </section>

      <ServiceLinks title="Plan your look" />

      {/* Offer CTA */}
      <section className="bg-[#161412] py-16 text-[#FAF7F2]">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 px-4 text-center sm:px-6 md:flex-row md:text-left lg:px-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#D9B982]">
              Bridal &amp; Occasion Bookings Open
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium sm:text-4xl">
              {business.promoBanner}
            </h2>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/prices/"
              className="inline-flex min-h-12 shrink-0 items-center gap-2 border border-[#FAF7F2]/35 px-6 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#FAF7F2] transition-colors hover:border-[#D9B982] hover:text-[#D9B982]"
            >
              View Studio Prices
            </Link>
            <Link
              to="/contact/"
              className="inline-flex min-h-12 shrink-0 items-center gap-2 bg-[#B08D57] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#161412] transition-colors hover:bg-[#D9B982]"
            >
              Book An Appointment
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <LightboxDialog
        items={filteredItems}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </>
  );
}
