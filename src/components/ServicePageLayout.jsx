import AmbientFloralLayer from './AmbientFloralLayer';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import GuideLinks from './GuideLinks';
import ReviewProof from './ReviewProof';
import ServiceLinks from './ServiceLinks';
import { PORTFOLIO_ITEMS } from '../data/portfolioData';
import imageVariants from '../data/imageVariants.json';
import { useStudioSettings } from '../hooks/useStudioSettings';

const find = id => PORTFOLIO_ITEMS.find(item => item.id === id);
const action = 'inline-flex min-h-12 items-center justify-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-[0.13em]';
export const inlineLink = 'font-medium underline decoration-[#B08D57] underline-offset-4 hover:decoration-current';

export function TwoColumns({ title, items }) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-20">
      <h2 className="font-serif text-4xl font-medium sm:text-5xl">{title}</h2>
      <div className="mt-8 grid gap-8 text-[#4E4842] md:grid-cols-2 lg:gap-16">
        {items.map(item => (
          <div key={item.title} className="border-t border-[#B08D57] pt-5">
            <h3 className="font-serif text-3xl text-[#161412]">{item.title}</h3>
            {item.price && <p className="mt-2 font-medium text-[#161412]">{item.price}</p>}
            <p className="mt-3 leading-relaxed">{item.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

// Shared layout of the party, engagement, and haldi and sangeet pages.
export default function ServicePageLayout({
  path, name, heading, intro, priceLine, heroId, children, looksTitle, lookIds, questions,
  guidesTitle, guides, closing, service, whatsapp,
}) {
  const { business } = useStudioSettings();
  const hero = find(heroId);
  const looks = lookIds.map(find);
  const enquiry = '/contact/?service=' + encodeURIComponent(service);
  const columns = looks.length % 3 ? 'max-w-3xl' : 'md:grid-cols-3';
  return (
    <>
      <section className="relative isolate overflow-hidden bg-[#F3ECE1]/60">
        <AmbientFloralLayer variant="light" />
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-9 sm:px-8 sm:py-14 md:grid-cols-[1.15fr_1fr] lg:gap-20 lg:py-20">
          <div>
            <nav aria-label="Breadcrumb" className="mb-7 text-xs text-[#62574D]">
              <Link to="/" className="hover:underline">Home</Link>
              <span aria-hidden="true" className="mx-3">/</span>
              <span aria-current="page">{name}</span>
            </nav>
            <h1 className="font-serif text-5xl font-medium leading-[1.04] lg:text-7xl">{heading}</h1>
            <p className="mt-5 leading-relaxed text-[#4E4842]">{intro}</p>
            <p className="mt-6 font-serif text-2xl font-semibold">{priceLine}</p>
            <ReviewProof className="mt-2 text-[#62574D]" />
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link to={enquiry} className={action + ' bg-[#161412] text-[#FAF7F2] hover:bg-[#493B31]'}>
                Check my date <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link to="/prices/" className={inlineLink + ' py-3 text-sm'}>Compare all prices</Link>
            </div>
          </div>
          <img src={hero.src} srcSet={imageVariants[hero.src]}
            sizes="(min-width: 1152px) 470px, (min-width: 768px) 43vw, 95vw"
            alt={hero.alt} width={hero.width} height={hero.height} fetchPriority="high"
            className="aspect-[4/5] w-full object-cover object-top" />
        </div>
      </section>

      {children}

      <section className="mx-auto max-w-6xl px-5 pb-14 sm:px-8 lg:pb-20">
        <h2 className="font-serif text-4xl font-medium sm:text-5xl">{looksTitle}</h2>
        <div className={'mt-8 grid grid-cols-2 gap-3 sm:gap-6 ' + columns}>
          {looks.map(look => (
            <figure key={look.id}>
              <img src={look.src} srcSet={imageVariants[look.src]}
                sizes="(min-width: 1152px) 350px, (min-width: 768px) 30vw, 46vw"
                alt={look.alt} width={look.width} height={look.height} loading="lazy"
                className="aspect-[3/4] w-full object-cover object-top" />
              <figcaption className="mt-2 text-sm text-[#4E4842]">{look.title}</figcaption>
            </figure>
          ))}
        </div>
        <Link to="/portfolio/" className={inlineLink + ' mt-6 inline-block py-2 text-sm'}>See the full makeup portfolio</Link>
      </section>

      <section className="border-y border-[#E6DACB] bg-[#F3ECE1]/50">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-14 sm:px-8 md:grid-cols-[1fr_2fr] lg:py-20">
          <h2 className="font-serif text-4xl font-medium">Before you book</h2>
          <div className="divide-y divide-[#D6C6AF]">
            {questions.map(([question, answer], index) => (
              <details key={question} open={index === 0} className="py-5 first:pt-0 last:pb-0">
                <summary className="cursor-pointer font-serif text-2xl font-semibold">{question}</summary>
                <p className="mt-3 leading-relaxed text-[#4E4842]">{answer}</p>
              </details>
            ))}
            <p className="pt-5 leading-relaxed text-[#4E4842]">
              The studio is at {business.address}.{' '}
              <Link className={inlineLink} to="/contact/">See the map and directions</Link>.
            </p>
          </div>
        </div>
      </section>

      <ServiceLinks title="Planning other functions?" except={path} />

      <div className="border-t border-[#E6DACB]" />

      <GuideLinks title={guidesTitle} guides={guides} />

      <section className="bg-[#161412] px-5 py-14 text-center text-[#FAF7F2]">
        <h2 className="font-serif text-4xl font-medium">{closing.title}</h2>
        <p className="mx-auto mt-3 max-w-xl leading-relaxed text-[#E6DACB]">{closing.text}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          <a href={`https://wa.me/${business.whatsappNumber}?text=${encodeURIComponent(whatsapp)}`}
            className={action + ' bg-[#D9B982] text-[#161412] hover:bg-[#FAF7F2]'}>WhatsApp Richa</a>
          <Link to={enquiry} className={action + ' border border-[#D9B982] hover:text-[#D9B982]'}>Send an enquiry</Link>
        </div>
      </section>
    </>
  );
}
