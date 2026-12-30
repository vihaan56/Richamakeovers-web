import AmbientFloralLayer from '../components/AmbientFloralLayer';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import GuideLinks from '../components/GuideLinks';
import ReviewProof from '../components/ReviewProof';
import { PORTFOLIO_ITEMS } from '../data/portfolioData';
import imageVariants from '../data/imageVariants.json';
import { PRICING_PACKAGES } from '../data/siteData';
import { useStudioSettings } from '../hooks/useStudioSettings';

const find = id => PORTFOLIO_ITEMS.find(item => item.id === id);
const hero = find('img-4252');
const looks = ['img-4249', 'dsc-403', 'img-4126', 'img-4246', 'img-4250', 'img-4234'].map(find);
const priceOf = id => PRICING_PACKAGES.find(pkg => pkg.id === id).price.replace('/-', '');
const partyPrice = priceOf('party-guest');
const engagementPrice = priceOf('engagement-studio');
const guides = [
  ['party-makeup-price-agra-wedding-guests', 'What party makeup costs for a group of wedding guests'],
  ['party-makeup-artist-agra-sangeet', 'Test your sangeet hairstyle with a dance rehearsal'],
  ['engagement-makeup-agra-day-to-evening', 'Engagement makeup that works from daylight to dinner'],
  ['reception-makeup-artist-agra', 'Reception makeup: touch-up or a new look?'],
];
const enquiry = '/contact/?service=Party%20Makeup';
const inlineLink = 'font-medium underline decoration-[#B08D57] underline-offset-4 hover:decoration-current';
const action = 'inline-flex min-h-12 items-center justify-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-[0.13em]';

export default function PartyPage() {
  const { business } = useStudioSettings();
  const message = 'Hi Richa, could you check your availability for party makeup?\nDate: \nFunction: \nNumber of people: \nStudio or venue: \nReady by: ';
  return (
    <>
      <section className="relative isolate overflow-hidden bg-[#F3ECE1]/60">
        <AmbientFloralLayer variant="light" />
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-9 sm:px-8 sm:py-14 md:grid-cols-[1.15fr_1fr] lg:gap-20 lg:py-20">
          <div>
            <nav aria-label="Breadcrumb" className="mb-7 text-xs text-[#62574D]">
              <Link to="/" className="hover:underline">Home</Link>
              <span aria-hidden="true" className="mx-3">/</span>
              <span aria-current="page">Party Makeup</span>
            </nav>
            <h1 className="font-serif text-5xl font-medium leading-[1.04] lg:text-7xl">
              Party Makeup Artist in Agra
            </h1>
            <p className="mt-5 leading-relaxed text-[#4E4842]">
              Dressing for your cousin’s reception, a family function or your own ring
              ceremony?{' '}
              <Link to="/about/" className={inlineLink}>Richa Chhabra</Link> matches your
              makeup to your outfit, the time of day and how much coverage you like to wear.
            </p>
            <p className="mt-6 font-serif text-2xl font-semibold">Party and guest makeup from {partyPrice}</p>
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

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-20">
        <h2 className="font-serif text-4xl font-medium sm:text-5xl">Which booking do you need?</h2>
        <div className="mt-8 grid gap-8 text-[#4E4842] md:grid-cols-2 lg:gap-16">
          <div className="border-t border-[#B08D57] pt-5">
            <h3 className="font-serif text-3xl text-[#161412]">You’re a guest</h3>
            <p className="mt-2 font-medium text-[#161412]">From {partyPrice} per person</p>
            <p className="mt-3 leading-relaxed">
              For wedding guests, bridesmaids, mothers and sisters of the couple, and anyone
              going to a party. Send a photo of your saree, lehenga or gown so the eye and lip
              colours suit it.
            </p>
          </div>
          <div className="border-t border-[#B08D57] pt-5">
            <h3 className="font-serif text-3xl text-[#161412]">It’s your function</h3>
            <p className="mt-2 font-medium text-[#161412]">From {engagementPrice} at the studio</p>
            <p className="mt-3 leading-relaxed">
              For your own engagement, cocktail, haldi or sangeet. If one look has to last from
              daylight photos to dinner, mention both timings when you enquire. For the wedding
              itself, see <Link to="/bridal-makeup-agra/" className={inlineLink}>bridal makeup in Agra</Link>.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-14 sm:px-8 lg:pb-20">
        <h2 className="font-serif text-4xl font-medium sm:text-5xl">Party and engagement looks by Richa</h2>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3">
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
            <details open className="pb-5">
              <summary className="cursor-pointer font-serif text-2xl font-semibold">Can my family get ready together?</summary>
              <p className="mt-3 leading-relaxed text-[#4E4842]">
                Ask Richa how many people the studio can take on your date. List each person,
                the time they need to leave and whether they want hair styling or saree draping,
                so you get a price for each of you.
              </p>
            </details>
            <details className="py-5">
              <summary className="cursor-pointer font-serif text-2xl font-semibold">Where is the studio?</summary>
              <p className="mt-3 leading-relaxed text-[#4E4842]">
                {business.address}. Appointments run all days, 10 AM to 10 PM.{' '}
                <Link className={inlineLink} to="/contact/">See the map and directions</Link>.
              </p>
            </details>
            <details className="pt-5">
              <summary className="cursor-pointer font-serif text-2xl font-semibold">Can Richa come to our hotel or home?</summary>
              <p className="mt-3 leading-relaxed text-[#4E4842]">
                Venue appointments depend on travel and availability. Send the address, date and
                ready-by time, and ask for the travel cost in the same quote.
              </p>
            </details>
          </div>
        </div>
      </section>

      <GuideLinks title="Plan your party look" guides={guides} />

      <section className="bg-[#161412] px-5 py-14 text-center text-[#FAF7F2]">
        <h2 className="font-serif text-4xl font-medium">When is your function?</h2>
        <p className="mx-auto mt-3 max-w-xl leading-relaxed text-[#E6DACB]">
          Share the date, how many of you are getting ready and the time you need to leave.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          <a href={`https://wa.me/${business.whatsappNumber}?text=${encodeURIComponent(message)}`}
            className={action + ' bg-[#D9B982] text-[#161412] hover:bg-[#FAF7F2]'}>WhatsApp Richa</a>
          <Link to={enquiry} className={action + ' border border-[#D9B982] hover:text-[#D9B982]'}>Send a party enquiry</Link>
        </div>
      </section>
    </>
  );
}
