import AmbientFloralLayer from '../components/AmbientFloralLayer';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Check, MessageCircle, Sparkles } from 'lucide-react';
import { fadeUp, VIEWPORT_ONCE } from '../animations/variants';
import GuideLinks from '../components/GuideLinks';
import ReviewProof from '../components/ReviewProof';
import SectionHeading from '../components/SectionHeading';
import { useStudioSettings } from '../hooks/useStudioSettings';
import {
  CONSULTATION_SERVICES,
  PRICING_PACKAGES,
  SERVICE_LINKS,
  startingPrice,
} from '../data/siteData';

const guides = [
  ['bridal-makeup-packages-agra-price', 'Bridal makeup packages with a reception look: compare the cost'],
  ['engagement-makeup-packages-agra', 'Engagement packages: are hair and draping included?'],
  ['party-makeup-price-agra-wedding-guests', 'Party makeup price in Agra for wedding guests'],
  ['reception-makeup-artist-agra', 'Reception makeup: touch-up or a new look?'],
  ['agra-makeup-artist-reviews-prices', 'How to compare Agra makeup artists on reviews and prices'],
];

const PACKAGE_LINKS = {
  'engagement-studio': [
    ['/engagement-makeup-agra/', 'Engagement makeup details'],
    ['/haldi-sangeet-makeup-agra/', 'Haldi and sangeet makeup details'],
  ],
  'party-guest': [['/party-makeup-agra/', 'Party and guest makeup details']],
};

export default function PricesPage() {
  const { business } = useStudioSettings();
  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-[#E6DACB] bg-[#F3ECE1]/55 py-16 lg:py-24">
        <AmbientFloralLayer variant="light" />
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-10">
          <motion.div variants={fadeUp} initial={false} animate="visible">
            <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#8A6938]">
              Agra Studio Rates
            </span>
            <h1 className="mt-4 font-serif text-4xl font-medium tracking-tight text-[#161412] sm:text-5xl lg:text-6xl">
              Bridal &amp; Party Makeup Prices in Agra
            </h1>
            <p className="mt-5 text-sm leading-relaxed text-[#4E4842] sm:text-base">
              These are starting prices at our Agra studio. For a venue quote, share your date,
              location and ready-by time. Ask about hair styling, draping and travel when you
              compare packages. See our{' '}
              <Link to="/portfolio/" className="underline underline-offset-4">bridal and engagement looks</Link>.
            </p>
            <ReviewProof className="mt-4 text-[#4E4842]" />
          </motion.div>
        </div>
      </section>

      <section className="bg-[#FAF7F2] py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-3">
            {PRICING_PACKAGES.map((pkg, idx) => (
              <motion.article
                key={pkg.id}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT_ONCE}
                custom={idx * 0.08}
                className={`luxury-card flex flex-col justify-between border p-8 sm:p-10 ${
                  pkg.featured
                    ? 'border-[#B08D57] bg-[#161412] text-[#FAF7F2]'
                    : 'border-[#E6DACB] bg-[#FAF7F2] text-[#161412]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-medium uppercase tracking-[0.22em] ${
                        pkg.featured ? 'text-[#D9B982]' : 'text-[#8A6938]'
                      }`}
                    >
                      {pkg.category}
                    </span>
                    {pkg.featured && (
                      <span className="inline-flex items-center gap-1 border border-[#B08D57]/50 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.18em] text-[#D9B982]">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        Signature
                      </span>
                    )}
                  </div>

                  <h2 className="mt-4 font-serif text-3xl font-medium">{pkg.name}</h2>

                  <div className="mt-6 border-y border-current/15 py-5">
                    <p className="font-serif text-4xl font-medium sm:text-5xl">{pkg.price}</p>
                    <p
                      className={`mt-1 text-xs uppercase tracking-[0.18em] ${
                        pkg.featured ? 'text-[#D9B982]' : 'text-[#8A6938]'
                      }`}
                    >
                      {pkg.priceNote}
                    </p>
                  </div>

                  <p
                    className={`mt-6 text-sm leading-relaxed ${
                      pkg.featured ? 'text-[#E6DACB]' : 'text-[#4E4842]'
                    }`}
                  >
                    {pkg.summary}
                  </p>

                  <ul className="mt-6 space-y-3 text-sm">
                    {pkg.verifiedFacts.map((fact) => (
                      <li key={fact} className="flex items-start gap-2.5">
                        <Check
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            pkg.featured ? 'text-[#D9B982]' : 'text-[#8A6938]'
                          }`}
                          aria-hidden="true"
                        />
                        <span className={pkg.featured ? 'text-[#F3ECE1]' : 'text-[#4E4842]'}>
                          {fact}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {pkg.id === 'bridal-studio' && (
                    <Link to="/bridal-makeup-agra/" className="mt-5 inline-block text-sm text-[#D9B982] underline underline-offset-4">
                      Bridal makeup and venue booking details
                    </Link>
                  )}
                  {(PACKAGE_LINKS[pkg.id] || []).map(([to, label]) => (
                    <Link key={to} to={to} className="mt-4 block text-sm text-[#8A6938] underline underline-offset-4">
                      {label}
                    </Link>
                  ))}
                </div>

                <div className="mt-9 space-y-2.5">
                  <Link
                    to={`/contact/?service=${encodeURIComponent(
                      pkg.id === 'bridal-studio'
                        ? 'Bridal Makeup'
                        : pkg.id === 'engagement-studio'
                          ? 'Engagement Makeup'
                          : 'Party Makeup'
                    )}`}
                    className={`inline-flex min-h-12 w-full items-center justify-center gap-2 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] transition-colors ${
                      pkg.featured
                        ? 'bg-[#B08D57] text-[#161412] hover:bg-[#D9B982]'
                        : 'border border-[#161412] bg-[#161412] text-[#FAF7F2] hover:bg-[#8A6938]'
                    }`}
                  >
                    Book This Package
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <a
                    href={`https://wa.me/${business.whatsappNumber}?text=${encodeURIComponent(
                      `Hello Richa Makeovers, I would like to inquire about the ${pkg.name} package (${pkg.price}).`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-11 w-full items-center justify-center gap-2 border px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
                      pkg.featured
                        ? 'border-[#FAF7F2]/25 text-[#FAF7F2] hover:border-[#D9B982] hover:text-[#D9B982]'
                        : 'border-[#C8B49E] text-[#161412] hover:border-[#161412]'
                    }`}
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    Inquire on WhatsApp
                  </a>
                </div>
              </motion.article>
            ))}
          </div>

          {/* Consultation-quoted services (without inventing fake prices) */}
          <div className="mt-16 border border-[#E6DACB] bg-[#F3ECE1]/60 p-8 sm:p-10">
            <SectionHeading
              align="left"
              eyebrow="Additional Services"
              title="HD, Airbrush & Hair Styling"
              subtitle="Final pricing varies based on event schedule, studio vs. venue travel, and finish selection. Reach out directly for a transparent custom quote."
            />

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {CONSULTATION_SERVICES.map((item) => (
                <div key={item.name} className="luxury-card border border-[#E6DACB] bg-[#FAF7F2] p-6">
                  <h3 className="font-serif text-2xl font-medium text-[#161412]">{item.name}</h3>
                  <p className="mt-2 text-xs font-medium uppercase tracking-[0.16em] text-[#8A6938]">
                    Custom Quote on Consultation
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#4E4842]">{item.note}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-[#E6DACB] pt-8 sm:flex-row sm:items-center">
              <div>
                <p className="font-serif text-2xl text-[#161412]">{business.promoBanner}</p>
                <p className="mt-1 text-sm text-[#4E4842]">
                  Studio address: {business.address} · Hours: {business.hours}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a
                  href={business.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 border border-[#161412] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#161412] hover:bg-[#161412] hover:text-[#FAF7F2]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Ask on WhatsApp
                </a>
                <Link
                  to="/portfolio/"
                  className="inline-flex min-h-11 items-center gap-2 border border-[#E6DACB] bg-[#FAF7F2] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#161412] hover:border-[#161412]"
                >
                  Explore Bridal Portfolio
                </Link>
                <Link
                  to="/blog/hd-vs-airbrush-makeup-agra/"
                  className="inline-flex min-h-11 items-center gap-2 border border-[#E6DACB] bg-[#FAF7F2] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#8A6938] hover:border-[#8A6938]"
                >
                  HD vs Airbrush Guide
                </Link>
                <Link
                  to="/contact/"
                  className="inline-flex min-h-11 items-center gap-2 bg-[#161412] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF7F2] hover:bg-[#8A6938]"
                >
                  Request Custom Quote
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[#E6DACB] bg-[#F3ECE1]/50">
        <div className="mx-auto max-w-4xl px-5 py-14 sm:px-8 lg:py-20">
          <h2 className="font-serif text-4xl font-medium">Makeup price list in Agra</h2>
          <table className="mt-6 w-full text-left text-[#4E4842]">
            <thead>
              <tr className="border-b border-[#B08D57] text-sm text-[#161412]">
                <th scope="col" className="py-3 pr-4">Makeup</th>
                <th scope="col" className="py-3">Starting price</th>
              </tr>
            </thead>
            <tbody>
              {SERVICE_LINKS.map(service => (
                <tr key={service.to} className="border-b border-[#D6C6AF]">
                  <th scope="row" className="py-4 pr-4 font-normal">
                    <Link to={service.to} className="underline decoration-[#B08D57] underline-offset-4">{service.label}</Link>
                  </th>
                  <td className="py-4 font-medium text-[#161412]">{startingPrice(service.priceId)}</td>
                </tr>
              ))}
              {CONSULTATION_SERVICES.map(item => (
                <tr key={item.name} className="border-b border-[#D6C6AF]">
                  <th scope="row" className="py-4 pr-4 font-normal">{item.name}</th>
                  <td className="py-4">By quote</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 text-sm leading-relaxed text-[#4E4842]">
            Venue bookings are quoted separately because travel and start time change the cost.
          </p>
        </div>
      </section>

      <GuideLinks title="Compare costs before you book" guides={guides} />
    </>
  );
}
