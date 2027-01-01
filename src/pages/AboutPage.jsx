import AmbientFloralLayer from '../components/AmbientFloralLayer';
import { Link } from 'react-router-dom';
import { m } from 'framer-motion';
import { ArrowRight, Mail, Phone, Sparkles } from 'lucide-react';
import { fadeUp, imageReveal, VIEWPORT_ONCE } from '../animations/variants';
import ServiceLinks from '../components/ServiceLinks';
import SectionHeading from '../components/SectionHeading';
import imageVariants from '../data/imageVariants.json';
import { ABOUT_IMAGES } from '../data/portfolioData';
import { useStudioSettings } from '../hooks/useStudioSettings';

export default function AboutPage() {
  const { business } = useStudioSettings();
  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-[#E6DACB] bg-[#F3ECE1]/55 py-16 lg:py-24">
        <AmbientFloralLayer variant="light" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <m.div
            variants={fadeUp}
            initial={false}
            animate="visible"
            className="mx-auto max-w-3xl text-center"
          >
            <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#8A6938]">
              It&apos;s All About My Story
            </span>
            <h1 className="mt-4 font-serif text-4xl leading-[1.1] font-medium text-[#161412] sm:text-5xl lg:text-6xl">
              Richa Chhabra, Makeup Artist in Agra
            </h1>
            <p className="mt-5 font-serif text-xl italic text-[#4E4842] sm:text-2xl">
              Bridal, engagement and party makeup since 2010.
            </p>
          </m.div>
        </div>
      </section>

      <section className="bg-[#FAF7F2] py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-start gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-10">
          <m.div
            variants={imageReveal}
            initial={false}
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="lg:col-span-5"
          >
            <div className="border border-[#E6DACB] bg-[#F3ECE1] p-3">
              <img
                src={ABOUT_IMAGES.primary.src}
                srcSet={imageVariants[ABOUT_IMAGES.primary.src]}
                sizes="(min-width: 1280px) 437px, (min-width: 1024px) 35vw, calc(100vw - 58px)"
                alt={ABOUT_IMAGES.primary.alt}
                width={ABOUT_IMAGES.primary.width}
                height={ABOUT_IMAGES.primary.height}
                fetchPriority="high"
                loading="eager"
                className="aspect-[3/4] w-full object-cover object-top"
              />
            </div>

            <div className="mt-6 border border-[#E6DACB] bg-[#F3ECE1]/60 p-6">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#8A6938]">
                Direct Studio Desk
              </p>
              <p className="mt-2 font-serif text-2xl text-[#161412]">{business.legalName}</p>
              <div className="mt-4 space-y-2.5 text-sm text-[#4E4842]">
                <a href={business.phoneHref} className="flex items-center gap-2.5 hover:text-[#161412]">
                  <Phone className="h-4 w-4 text-[#8A6938]" aria-hidden="true" />
                  {business.phoneDisplay}
                </a>
                <a href={business.emailHref} className="flex items-center gap-2.5 hover:text-[#161412]">
                  <Mail className="h-4 w-4 text-[#8A6938]" aria-hidden="true" />
                  {business.email}
                </a>
              </div>
            </div>
          </m.div>

          <m.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="space-y-6 lg:col-span-7"
          >
            <SectionHeading
              align="left"
              eyebrow="Journey & Philosophy"
              title="Enhancing What Already Exists"
            />

            <div className="space-y-5 text-sm leading-relaxed text-[#4E4842] sm:text-base">
              <p>
                I have worked as a makeup artist since 2010. My journey began with a deep love for beauty, creativity, and
                self-expression. What started as a heartfelt passion naturally evolved into a
                profession the moment I saw how transformative thoughtful artistry can be—makeup
                does not mask who you are, it illuminates what already exists.
              </p>
              <p>
                In the early years, I devoted countless hours to studying skin undertones,
                diverse face shapes, and refined blending techniques. Every client taught me
                something invaluable. Through continuous practice and dedication, I shaped my
                signature aesthetic around skin-first, natural, flawless, and confidence-boosting
                makeovers in Agra.
              </p>
              <p>
                I believe every client is unique. Before picking up a brush, I take time to
                listen carefully, understand your outfit, lighting, and vision, and design a look
                that reflects your personality and comfort. From intimate family celebrations to
                grand wedding mornings, my goal remains constant: helping you feel poised,
                beautiful, and unmistakably yourself.
              </p>
              <p>
                As a bridal makeup artist in Agra, I believe every bride deserves a calm,
                personalized experience. By respecting your natural features and skin tone, we
                create soft, timeless bridal, HD, and party looks that appear effortless both
                face-to-face and on camera.
              </p>
            </div>

            <div className="grid gap-4 border-y border-[#E6DACB] py-8 sm:grid-cols-3">
              <div>
                <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#8A6938]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Specialties
                </p>
                <p className="mt-2 font-serif text-xl text-[#161412]">
                  Bridal, HD &amp; Airbrush
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#8A6938]">
                  Studio Base
                </p>
                <p className="mt-2 font-serif text-xl text-[#161412]">
                  Sikandra, Agra
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#8A6938]">
                  Approach
                </p>
                <p className="mt-2 font-serif text-xl text-[#161412]">
                  Skin-True &amp; Bespoke
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/contact/"
                className="inline-flex min-h-12 items-center gap-2.5 bg-[#161412] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#FAF7F2] transition-colors hover:bg-[#8A6938]"
              >
                Book Your Consultation
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/portfolio/"
                className="inline-flex min-h-12 items-center gap-2.5 border border-[#161412] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#161412] transition-colors hover:bg-[#161412] hover:text-[#FAF7F2]"
              >
                View Bridal Portfolio
              </Link>
            </div>
          </m.div>
        </div>
      </section>

      <section className="border-t border-[#E6DACB] bg-[#F3ECE1]/50 py-16 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-10">
          <div className="lg:col-span-7">
            <h2 className="font-serif text-3xl font-medium text-[#161412] sm:text-4xl">
              Planning your wedding in Agra?
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#4E4842] sm:text-base">
              Explore <Link to="/bridal-makeup-agra/" className="underline underline-offset-4">bridal makeup with Richa</Link>
              {' '}or visit the Agra studio near Kargil Hospital, open daily from 10 AM to 10 PM.
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link
                to="/prices/"
                className="inline-flex min-h-11 items-center gap-2 border border-[#161412] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#161412] hover:bg-[#161412] hover:text-[#FAF7F2]"
              >
                Explore Packages &amp; Prices
              </Link>
              <Link
                to="/blog/"
                className="inline-flex min-h-11 items-center gap-2 border border-[#E6DACB] bg-[#FAF7F2] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#4E4842] hover:border-[#161412] hover:text-[#161412]"
              >
                Read Bridal Journal
              </Link>
              <Link
                to="/contact/"
                className="inline-flex min-h-11 items-center gap-2 bg-[#B08D57] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#161412] hover:bg-[#D9B982]"
              >
                Get In Touch
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[4/5] overflow-hidden border border-[#E6DACB] bg-[#FAF7F2] p-2.5">
              <img
                src={ABOUT_IMAGES.secondary.src}
                alt={ABOUT_IMAGES.secondary.alt}
                width={ABOUT_IMAGES.secondary.width}
                height={ABOUT_IMAGES.secondary.height}
                loading="lazy"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      <ServiceLinks />
    </>
  );
}
