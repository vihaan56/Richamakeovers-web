import imageVariants from '../data/imageVariants.json';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  fadeIn,
  fadeUp,
  imageReveal,
  staggerContainer,
  VIEWPORT_ONCE,
} from '../animations/variants';
import ReviewProof from '../components/ReviewProof';
import SectionHeading from '../components/SectionHeading';
import LightboxDialog from '../components/LightboxDialog';
import AmbientFloralLayer from '../components/AmbientFloralLayer';
import {
  PRICING_PACKAGES,
  REVIEW_PROOF,
  SERVICES,
  WHY_CHOOSE,
} from '../data/siteData';
import { ABOUT_IMAGES, HERO_IMAGE, PORTFOLIO_ITEMS } from '../data/portfolioData';
import { loadPortfolioData } from '../lib/sanityClient';
import { useStudioSettings } from '../hooks/useStudioSettings';
import { useHeroLuxuryMotion } from '../hooks/useLuxuryMotion';

const wedmegood = REVIEW_PROOF.sources.find(source => source.name === 'WedMeGood');
const HOME_CATEGORIES = ['All', 'Bridal', 'Engagement & Reception', 'Party & Glam'];

export default function HomePage() {
  const { business, testimonials } = useStudioSettings();
  const heroRef = useRef(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [reviewProof, setReviewProof] = useState(null);
  const [portfolioItems, setPortfolioItems] = useState(PORTFOLIO_ITEMS);
  const [portraitTilt, setPortraitTilt] = useState({ rx: 0, ry: 0 });
  const [canHoverTilt, setCanHoverTilt] = useState(false);

  useHeroLuxuryMotion(heroRef);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mq = window.matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)');
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setCanHoverTilt(mq.matches && !rm.matches);
    sync();
    mq.addEventListener?.('change', sync);
    rm.addEventListener?.('change', sync);
    return () => {
      mq.removeEventListener?.('change', sync);
      rm.removeEventListener?.('change', sync);
    };
  }, []);

  useEffect(() => {
    let active = true;
    loadPortfolioData().then((items) => {
      if (active && Array.isArray(items)) {
        setPortfolioItems(
          items.map((item) => ({
            id: item._id || item.slug?.current || item.title,
            src: item.image?.asset?.url || item.src,
            fullSrc: item.image?.asset?.fullUrl || item.image?.asset?.url || item.fullSrc || item.src,
            alt: item.image?.alt || item.alt || item.title,
            category: item.category,
            title: item.title,
            width: item.image?.asset?.metadata?.dimensions?.width || item.width,
            height: item.image?.asset?.metadata?.dimensions?.height || item.height,
          }))
        );
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handlePortraitPointerMove = (e) => {
    if (!canHoverTilt) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const py = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setPortraitTilt({
      rx: Number((-py * 6).toFixed(2)),
      ry: Number((px * 7).toFixed(2)),
    });
  };

  const resetPortraitTilt = () => {
    if (portraitTilt.rx !== 0 || portraitTilt.ry !== 0) {
      setPortraitTilt({ rx: 0, ry: 0 });
    }
  };

  const featuredPortfolio =
    activeCategory === 'All'
      ? portfolioItems.slice(0, 8)
      : portfolioItems.filter((item) => item.category === activeCategory).slice(0, 8);

  const lightboxItems = reviewProof
    ? [
        {
          title: `${reviewProof.name} — Client review`,
          category: reviewProof.date,
          src: reviewProof.screenshot,
          fullSrc: reviewProof.screenshot,
          alt: reviewProof.alt || `Review by ${reviewProof.name} for Richa Makeovers`,
          width: 900,
          height: 900,
        },
      ]
    : featuredPortfolio;

  const activeLightboxIdx = reviewProof ? 0 : lightboxIndex;

  return (
    <>
      {/* A. CINEMATIC BRIDAL HERO SECTION */}
      <section
        ref={heroRef}
        className="relative isolate overflow-hidden bg-[#161412] text-[#FAF7F2]"
      >
        <AmbientFloralLayer variant="hero" />

        <div className="relative z-10 mx-auto grid min-h-[82svh] max-w-7xl items-center gap-0 px-4 py-6 sm:px-6 lg:min-h-[88svh] lg:grid-cols-12 lg:gap-12 lg:px-10 lg:py-16">
          <div className="contents lg:order-1 lg:col-span-6 lg:flex lg:flex-col lg:items-start">
            <motion.span
              variants={fadeIn}
              initial={false}
              animate="visible"
              custom={0.05}
              className="hidden items-center gap-2 border border-[#B08D57]/45 lg:inline-flex bg-[#161412]/60 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.24em] text-[#D9B982] backdrop-blur-xs"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Agra&apos;s Bespoke Bridal Atelier
            </motion.span>

            <motion.h1
              variants={fadeUp}
              initial={false}
              animate="visible"
              custom={0.12}
              className="font-serif text-4xl leading-[1.06] font-medium tracking-tight text-[#FAF7F2] sm:text-6xl lg:mt-6 lg:text-[4.1rem]"
            >
              Richa Makeovers
              <span className="mt-2 block text-2xl font-normal italic text-[#D9B982] sm:text-3xl lg:text-4xl">
                Bridal &amp; Party Makeup Artist in Agra
              </span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              initial={false}
              animate="visible"
              custom={0.22}
              className="mt-3 max-w-xl text-[16px] leading-relaxed text-[#E6DACB] lg:mt-6"
            >
              Richa Chhabra has been a makeup artist in Agra since 2010, with a {wedmegood.rating} rating from{' '}
              {wedmegood.count} reviews on WedMeGood.{' '}
              <Link to="/bridal-makeup-agra/" className="underline underline-offset-4">Bridal makeup</Link>
              {' '}starts at ₹18,000 and{' '}
              <Link to="/party-makeup-agra/" className="underline underline-offset-4">party makeup</Link>
              {' '}at ₹4,000.{' '}
              <Link to="/prices/" className="underline underline-offset-4">Compare all prices</Link>.
            </motion.p>

            <motion.div
              variants={fadeUp}
              initial={false}
              animate="visible"
              custom={0.32}
              className="order-2 mt-6 flex w-full flex-col gap-3 sm:mt-9 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
            >
              <Link
                to="/contact/"
                className="inline-flex min-h-12 items-center justify-center gap-2.5 bg-[#B08D57] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#161412] transition-colors duration-300 hover:bg-[#D9B982]"
              >
                <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                Check Your Wedding Date
              </Link>
              <Link
                to="/portfolio/"
                className="inline-flex min-h-12 items-center justify-center gap-2.5 border border-[#FAF7F2]/35 bg-[#161412]/40 px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#FAF7F2] transition-colors duration-300 hover:border-[#D9B982] hover:text-[#D9B982]"
              >
                Explore Portfolio
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </motion.div>

            <motion.div
              variants={fadeIn}
              initial={false}
              animate="visible"
              custom={0.42}
              className="order-3 mt-9 grid w-full max-w-lg grid-cols-3 gap-3 border-t border-[#FAF7F2]/15 pt-6 text-xs sm:mt-10 sm:gap-4"
            >
              <div>
                <p className="font-serif text-lg text-[#D9B982] sm:text-2xl">₹18,000/-</p>
                <p className="mt-0.5 text-[11px] text-[#C8B49E] sm:text-xs">Studio Bridal</p>
              </div>
              <div>
                <p className="font-serif text-lg text-[#D9B982] sm:text-2xl">HD &amp; Airbrush</p>
                <p className="mt-0.5 text-[11px] text-[#C8B49E] sm:text-xs">All Skin Types</p>
              </div>
              <div>
                <p className="font-serif text-lg text-[#D9B982] sm:text-2xl">10 AM – 10 PM</p>
                <p className="mt-0.5 text-[11px] text-[#C8B49E] sm:text-xs">Open All Days</p>
              </div>
            </motion.div>
          </div>

          <motion.div
            variants={imageReveal}
            initial={false}
            animate="visible"
            custom={0.1}
            className="order-first mb-5 lg:order-2 lg:col-span-6 lg:mb-0"
          >
            <div
              data-hero-portrait
              onPointerMove={handlePortraitPointerMove}
              onPointerLeave={resetPortraitTilt}
              style={
                canHoverTilt
                  ? {
                      transform: `perspective(1200px) rotateX(${portraitTilt.rx}deg) rotateY(${portraitTilt.ry}deg)`,
                      transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
                    }
                  : undefined
              }
              className="relative mx-auto aspect-[3/4] max-w-sm overflow-hidden border border-[#B08D57]/35 bg-[#231F1B] shadow-2xl sm:max-w-md lg:max-w-lg"
            >
              <img
                src={HERO_IMAGE.src}
                srcSet={imageVariants[HERO_IMAGE.src]}
                sizes="(min-width: 1024px) 512px, (min-width: 640px) 448px, min(384px, 100vw - 32px)"
                alt={HERO_IMAGE.alt}
                width={HERO_IMAGE.width}
                height={HERO_IMAGE.height}
                fetchPriority="high"
                loading="eager"
                decoding="sync"
                className="h-full w-full object-cover object-top"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#161412]/55 via-transparent to-transparent"
              />
              <div
                data-hero-badge
                className="absolute right-3 bottom-3 left-3 border border-[#FAF7F2]/25 bg-[#161412]/80 px-4 py-3 backdrop-blur-sm sm:right-4 sm:bottom-4 sm:left-4"
              >
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#D9B982]">
                  {business.promoBanner}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* B. ABOUT RICHA */}
      <section className="bg-[#FAF7F2] py-16 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-10">
          <motion.div
            variants={imageReveal}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="lg:col-span-5"
          >
            <div className="editorial-photo-wrap relative aspect-[3/4] overflow-hidden border border-[#E6DACB] bg-[#F3ECE1] p-3">
              <img
                src={ABOUT_IMAGES.primary.src}
                alt={ABOUT_IMAGES.primary.alt}
                width={ABOUT_IMAGES.primary.width}
                height={ABOUT_IMAGES.primary.height}
                loading="lazy"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="lg:col-span-7"
          >
            <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#8A6938]">
              Welcome To My Beauty Studio
            </span>
            <h2 className="mt-3 font-serif text-3xl leading-[1.12] font-medium text-[#161412] sm:text-4xl lg:text-5xl">
              Personalized Artistry by Richa Chhabra
            </h2>
            <div aria-hidden="true" className="mt-5 h-px w-14 bg-[#B08D57]" />

            <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#4E4842] sm:text-base">
              <p>
                Bring a photo of your outfit and one detail you love from a wedding look.
                At her Dushyant Nagar studio in Agra, Richa helps you choose colours and
                coverage that feel comfortable and work with your jewellery.
              </p>
              <p>
                Planning a morning ceremony and an evening reception? Explore how Richa
                approaches{' '}
                <Link to="/bridal-makeup-agra/" className="underline decoration-[#B08D57] underline-offset-4">
                  bridal makeup in Agra
                </Link>
                {' '}and what to share when requesting a venue quote.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4 sm:gap-6">
              <Link
                to="/about/"
                className="inline-flex min-h-11 items-center gap-2 border border-[#161412] px-6 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[#161412] transition-colors duration-300 hover:bg-[#161412] hover:text-[#FAF7F2]"
              >
                Know More About Richa
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/contact/"
                className="inline-flex min-h-11 items-center text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6938] underline decoration-[#B08D57] underline-offset-8 transition-colors hover:text-[#161412]"
              >
                Schedule a Studio Consultation
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* C. MAKEUP SERVICES */}
      <section className="border-y border-[#E6DACB] bg-[#F3ECE1]/60 py-16 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <SectionHeading
            eyebrow="Curated Services"
            title="Professional Makeup Services in Agra"
            subtitle="Thoughtfully designed bridal, pre-wedding, and occasion services tailored to Indian skin tones, lighting, and multi-hour celebrations."
          />

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="mt-12 grid gap-6 sm:mt-14 md:grid-cols-2 lg:grid-cols-3"
          >
            {SERVICES.map((service) => (
              <motion.article
                key={service.id}
                variants={fadeUp}
                className="luxury-card group relative flex flex-col justify-between border border-[#E6DACB] bg-[#FAF7F2] p-7 sm:p-8 hover:border-[#B08D57]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 right-0 left-0 h-0.5 origin-left scale-x-0 bg-[#B08D57] transition-transform duration-500 group-hover:scale-x-100"
                />
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <img
                      src={service.icon}
                      alt=""
                      width={44}
                      height={44}
                      loading="lazy"
                      className="h-11 w-11 object-contain opacity-85"
                    />
                    <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8A6938]">
                      {service.startingPrice}
                    </span>
                  </div>
                  <h3 className="mt-6 font-serif text-2xl font-medium text-[#161412]">
                    {service.title}
                  </h3>
                  <p className="mt-1 text-xs uppercase tracking-[0.16em] text-[#787068]">
                    {service.subtitle}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-[#4E4842]">
                    {service.description}
                  </p>
                  {service.id === 'bridal' && (
                    <Link className="mt-3 inline-block text-sm underline underline-offset-4" to="/bridal-makeup-agra/">
                      Plan your bridal look
                    </Link>
                  )}
                  {service.id === 'engagement' && (
                    <p className="mt-3 text-sm">
                      <Link className="underline underline-offset-4" to="/engagement-makeup-agra/">Engagement makeup</Link>
                      {' '}and{' '}
                      <Link className="underline underline-offset-4" to="/haldi-sangeet-makeup-agra/">haldi and sangeet makeup</Link>
                    </p>
                  )}
                  {service.id === 'party' && (
                    <Link className="mt-3 inline-block text-sm underline underline-offset-4" to="/party-makeup-agra/">
                      Party makeup in Agra
                    </Link>
                  )}
                  {['hd', 'airbrush'].includes(service.id) && (
                    <Link className="mt-3 inline-block text-sm underline underline-offset-4" to="/blog/hd-vs-airbrush-makeup-agra/">
                      Compare HD and airbrush makeup
                    </Link>
                  )}
                </div>

                <div className="mt-6 border-t border-[#E6DACB]/70 pt-4">
                  <Link
                    to={`/contact/?service=${encodeURIComponent(service.title)}`}
                    className="inline-flex min-h-11 items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#161412] transition-colors hover:text-[#8A6938]"
                  >
                    Check Availability
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </motion.article>
            ))}
          </motion.div>

          {/* Priced Beauty Solutions Highlight Strip */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="mt-12 border border-[#E6DACB] bg-[#161412] p-7 text-[#FAF7F2] sm:mt-14 lg:p-10"
          >
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <span className="text-[11px] uppercase tracking-[0.24em] text-[#D9B982]">
                  Priced Beauty Solutions
                </span>
                <h3 className="mt-2 font-serif text-2xl font-medium sm:text-3xl">
                  Transparent Studio Starting Rates
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-6">
                <Link
                  to="/prices/"
                  className="inline-flex min-h-11 items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-[#D9B982] hover:underline"
                >
                  View Full Pricing Details
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/blog/"
                  className="inline-flex min-h-11 items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-[#E6DACB] hover:text-[#D9B982] hover:underline"
                >
                  Read Bridal Beauty Guides
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="mt-8 grid gap-6 border-t border-[#FAF7F2]/15 pt-8 md:grid-cols-3">
              {PRICING_PACKAGES.map((pkg) => (
                <div key={pkg.id} className="space-y-1.5">
                  <p className="text-xs uppercase tracking-[0.18em] text-[#C8B49E]">{pkg.name}</p>
                  <p className="font-serif text-3xl text-[#FAF7F2]">{pkg.price}</p>
                  <p className="text-xs text-[#D9B982]">{pkg.priceNote}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* D. BRIDAL PORTFOLIO */}
      <section className="bg-[#FAF7F2] py-16 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end lg:gap-8">
            <SectionHeading
              align="left"
              eyebrow="Editorial Lookbook"
              title="Bridal & Occasion Portfolio"
              subtitle="Real brides and clients styled at Richa Makeovers in Agra."
            />

            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter portfolio preview">
              {HOME_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  aria-pressed={activeCategory === category}
                  className={`min-h-11 px-4 py-2 text-xs font-medium uppercase tracking-[0.15em] transition-colors ${
                    activeCategory === category
                      ? 'bg-[#161412] text-[#FAF7F2]'
                      : 'border border-[#E6DACB] bg-transparent text-[#4E4842] hover:border-[#161412] hover:text-[#161412]'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-12 sm:gap-6 lg:grid-cols-4">
            {featuredPortfolio.map((item, idx) => (
              <motion.button
                key={item.id}
                type="button"
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT_ONCE}
                custom={(idx % 4) * 0.06}
                onClick={() => {
                  setReviewProof(null);
                  setLightboxIndex(idx);
                }}
                aria-label={`View ${item.title} — ${item.category}`}
                className="editorial-photo-wrap luxury-card group relative aspect-[3/4] overflow-hidden border border-[#E6DACB] bg-[#F3ECE1] text-left"
              >
                <img
                  src={item.src}
                  srcSet={imageVariants[item.src]}
                  sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  loading="lazy"
                  className="h-full w-full object-cover object-top"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#161412]/88 via-[#161412]/45 to-transparent p-3 transition-opacity duration-300 sm:p-4 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-visible:opacity-100">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#D9B982]">
                    {item.category}
                  </p>
                  <p className="mt-0.5 font-serif text-sm text-[#FAF7F2] sm:text-lg">{item.title}</p>
                </div>
              </motion.button>
            ))}
          </div>

          <div className="mt-10 text-center sm:mt-12">
            <Link
              to="/portfolio/"
              className="inline-flex min-h-12 items-center gap-2.5 border border-[#161412] bg-[#161412] px-8 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#FAF7F2] transition-colors duration-300 hover:border-[#8A6938] hover:bg-[#8A6938]"
            >
              Explore Full Bridal Portfolio
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* E. WHY CHOOSE RICHA MAKEOVERS */}
      <section className="border-y border-[#E6DACB] bg-[#F3ECE1] py-16 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <SectionHeading
            eyebrow="The Studio Standard"
            title="Why Brides Choose Richa Makeovers"
            subtitle="Looking for the best makeup artist in Agra for your wedding? Compare real bridal looks, ask what your package includes and discuss how you want to look in daylight and in photos."
          />

          <div className="mt-12 grid gap-6 sm:mt-14 md:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE.map((reason, index) => (
              <motion.div
                key={reason.title}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT_ONCE}
                custom={index * 0.08}
                className="luxury-card border border-[#E6DACB] bg-[#FAF7F2] p-7"
              >
                <span className="font-serif text-3xl text-[#B08D57]">0{index + 1}</span>
                <h3 className="mt-4 font-serif text-2xl font-medium text-[#161412]">
                  {reason.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#4E4842]">{reason.detail}</p>
              </motion.div>
            ))}
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-6 border border-[#B08D57]/40 bg-[#FAF7F2] px-6 py-7 sm:flex-row sm:items-center sm:px-8 sm:py-8">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#8A6938]">
                Limited Seasonal Offer
              </p>
              <p className="mt-1 font-serif text-2xl font-medium text-[#161412] sm:text-3xl">
                {business.promoBanner}
              </p>
            </div>
            <Link
              to="/contact/"
              className="inline-flex min-h-12 shrink-0 items-center gap-2 bg-[#161412] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#FAF7F2] transition-colors hover:bg-[#8A6938]"
            >
              Book An Appointment
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* F. CLIENT TESTIMONIALS */}
      {testimonials.length > 0 && (
      <section className="bg-[#FAF7F2] py-16 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <SectionHeading
            eyebrow="Client Reviews"
            title="Kind Words From Our Brides"
            subtitle="Brides and makeup clients share their experiences at Richa Makeovers in Agra."
          />

          <div className="mt-12 grid gap-6 sm:mt-14 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((review, index) => (
              <motion.article
                key={review.id}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT_ONCE}
                custom={(index % 3) * 0.07}
                className="luxury-card flex flex-col justify-between border border-[#E6DACB] bg-[#FAF7F2] p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1 text-[#B08D57]" role="img" aria-label={`${review.rating} out of 5 stars`}>
                      {Array.from({ length: review.rating }).map((_, sIdx) => (
                        <Star key={sIdx} className="h-4 w-4 fill-current" aria-hidden="true" />
                      ))}
                    </div>
                    <span className="text-[11px] uppercase tracking-[0.16em] text-[#787068]">
                      {review.date}
                    </span>
                  </div>

                  {review.headline && (
                    <p className="mt-4 font-serif text-xl font-medium text-[#161412]">
                      &ldquo;{review.headline}&rdquo;
                    </p>
                  )}

                  <blockquote className="mt-3 text-sm leading-relaxed text-[#4E4842]">
                    &ldquo;{review.quote}&rdquo;
                  </blockquote>

                  {review.tags && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {review.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 bg-[#F3ECE1] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#4E4842]"
                        >
                          <CheckCircle2 className="h-3 w-3 text-[#8A6938]" aria-hidden="true" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#E6DACB]/80 pt-4">
                  <div>
                    <p className="font-serif text-lg font-medium text-[#161412]">{review.name}</p>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#787068]">
                      {review.source}
                    </p>
                  </div>
                  {review.screenshot && <button
                    type="button"
                    onClick={() => setReviewProof(review)}
                    className="inline-flex min-h-11 items-center px-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#8A6938] underline underline-offset-4 hover:text-[#161412]"
                  >
                    View review
                  </button>}
                </div>
              </motion.article>
            ))}
          </div>
          <ReviewProof className="mt-10 text-center" />
        </div>
      </section>
      )}

      {/* G. LOCATION AND CONTACT */}
      <section className="border-t border-[#E6DACB] bg-[#F3ECE1]/60 py-16 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-stretch gap-8 px-4 sm:gap-10 sm:px-6 lg:grid-cols-12 lg:px-10">
          <div className="flex flex-col justify-between border border-[#E6DACB] bg-[#FAF7F2] p-7 sm:p-10 lg:col-span-5">
            <div>
              <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#8A6938]">
                Connect With Us
              </span>
              <h2 className="mt-3 font-serif text-3xl font-medium text-[#161412] sm:text-4xl">
                Visit Our Agra Studio
              </h2>
              <div aria-hidden="true" className="mt-5 h-px w-14 bg-[#B08D57]" />

              <dl className="mt-8 space-y-5 text-sm">
                <div className="flex items-start gap-3.5">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#8A6938]" aria-hidden="true" />
                  <div>
                    <dt className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#787068]">
                      Find Us Here
                    </dt>
                    <dd className="mt-1 text-[#161412]">{business.address}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#8A6938]" aria-hidden="true" />
                  <div>
                    <dt className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#787068]">
                      Give Us a Call
                    </dt>
                    <dd className="mt-1">
                      <a href={business.phoneHref} className="inline-flex min-h-11 items-center font-medium text-[#161412] hover:text-[#8A6938]">
                        {business.phoneDisplay}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#8A6938]" aria-hidden="true" />
                  <div>
                    <dt className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#787068]">
                      Drop Us an Email
                    </dt>
                    <dd className="mt-1">
                      <a href={business.emailHref} className="inline-flex min-h-11 items-center text-[#161412] hover:text-[#8A6938]">
                        {business.email}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#8A6938]" aria-hidden="true" />
                  <div>
                    <dt className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#787068]">
                      Our Hours
                    </dt>
                    <dd className="mt-1 text-[#161412]">{business.hours}</dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                to="/contact/"
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 bg-[#161412] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF7F2] transition-colors hover:bg-[#8A6938]"
              >
                Book Appointment
              </Link>
              <a
                href={business.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 border border-[#161412] px-5 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#161412] transition-colors hover:bg-[#161412] hover:text-[#FAF7F2]"
              >
                <Instagram className="h-4 w-4" aria-hidden="true" />
                Instagram
              </a>
            </div>
          </div>

          <div className="min-h-[320px] overflow-hidden border border-[#E6DACB] bg-[#FAF7F2] lg:col-span-7">
            <iframe
              src={business.mapEmbedHome}
              title="Richamakeovers Makeup Studio in Agra on Google Maps"
              width="800"
              height="520"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full min-h-[320px] w-full border-0"
            />
          </div>
        </div>
      </section>

      <LightboxDialog
        items={lightboxItems}
        currentIndex={activeLightboxIdx}
        onClose={() => {
          setLightboxIndex(null);
          setReviewProof(null);
        }}
        onNavigate={(nextIdx) => {
          if (!reviewProof) setLightboxIndex(nextIdx);
        }}
      />
    </>
  );
}
