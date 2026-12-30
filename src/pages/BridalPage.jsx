import AmbientFloralLayer from '../components/AmbientFloralLayer';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import GuideLinks from '../components/GuideLinks';
import ReviewProof from '../components/ReviewProof';
import { ABOUT_IMAGES, PORTFOLIO_ITEMS } from '../data/portfolioData';
import imageVariants from '../data/imageVariants.json';
import { PRICING_PACKAGES } from '../data/siteData';
import { useStudioSettings } from '../hooks/useStudioSettings';

const portrait = ABOUT_IMAGES.secondary;
const looks = ['img-4113', 'img-4241', 'img-4120', 'img-7096', 'img-7094', 'img-4122']
  .map(id => PORTFOLIO_ITEMS.find(item => item.id === id));
const guides = [
  ['bridal-makeup-packages-agra-price', 'Bridal makeup packages in Agra: prices and a quote worksheet'],
  ['bridal-makeup-trial-agra', 'What to bring and check at your bridal makeup trial'],
  ['natural-bridal-makeup-agra', 'Natural bridal makeup for a day wedding'],
  ['hd-bridal-makeup-agra-close-ups', 'HD bridal makeup: a camera check for close-up photos'],
  ['bridal-hairstyle-double-dupatta-agra', 'Bridal hairstyles that work with a double dupatta'],
  ['destination-wedding-makeup-artist-agra', 'Booking a makeup artist for a destination wedding in Agra'],
];
const price = PRICING_PACKAGES.find(pkg => pkg.id === 'bridal-studio').price.replace('/-', '');
const enquiry = '/contact/?service=Bridal%20Makeup';
const inlineLink = 'font-medium underline decoration-[#B08D57] underline-offset-4 hover:decoration-current';
const action = 'inline-flex min-h-12 items-center justify-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-[0.13em]';

export default function BridalPage() {
  const { business, testimonials } = useStudioSettings();
  const message = 'Hi Richa, could you check your availability for bridal makeup?\nWedding date: \nStudio or venue: \nReady by: \nOther functions: ';
  return (
    <>
      <section className="relative isolate overflow-hidden bg-[#F3ECE1]/60">
        <AmbientFloralLayer variant="light" />
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-9 sm:px-8 sm:py-14 md:grid-cols-[1.15fr_1fr] lg:gap-20 lg:py-20">
          <div>
            <nav aria-label="Breadcrumb" className="mb-7 text-xs text-[#62574D]">
              <Link to="/" className="hover:underline">Home</Link>
              <span aria-hidden="true" className="mx-3">/</span>
              <span aria-current="page">Bridal Makeup</span>
            </nav>
            <h1 className="font-serif text-5xl font-medium leading-[1.04] lg:text-7xl">
              Bridal Makeup Artist in Agra
            </h1>
            <p className="mt-5 leading-relaxed text-[#4E4842]">
              What do you want to recognise first in your wedding photos? Your favourite
              kohl liner, the freckles you love, or the red lip you always wear?{' '}
              <Link to="/about/" className={inlineLink}>Richa Chhabra</Link> plans your
              bridal look around those details, your outfit and the light at your ceremony.
            </p>
            <p className="mt-6 font-serif text-2xl font-semibold">Studio bridal makeup from {price}</p>
            <ReviewProof className="mt-2 text-[#62574D]" />
            <p className="mt-2 text-sm text-[#62574D]">
              Studio in Sikandra, near Kargil Hospital.{' '}
              <Link to="/contact/" className={inlineLink}>Map and directions</Link>
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link to={enquiry} className={action + ' bg-[#161412] text-[#FAF7F2] hover:bg-[#493B31]'}>
                Check my date <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link to="/portfolio/" className={inlineLink + ' py-3 text-sm'}>See bridal looks</Link>
            </div>
          </div>
          <img src={portrait.src} srcSet={imageVariants[portrait.src]}
            sizes="(min-width: 1152px) 470px, (min-width: 768px) 43vw, 95vw"
            alt={portrait.alt} width={portrait.width} height={portrait.height} fetchPriority="high"
            className="aspect-[4/5] w-full object-cover object-top" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-20">
        <h2 className="font-serif text-4xl font-medium sm:text-5xl">From the first photos to the pheras</h2>
        <div className="mt-8 grid gap-8 text-[#4E4842] md:grid-cols-2 lg:gap-16">
          <div className="border-t border-[#B08D57] pt-5">
            <h3 className="font-serif text-3xl text-[#161412]">A daytime wedding</h3>
            <p className="mt-3 leading-relaxed">
              For an outdoor ceremony, bring a photo of your lehenga in daylight. A peach
              dupatta can look warmer in the sun than it does indoors. Try pairing it with
              a soft rose lip and fine liner, or choose one bolder detail from the{' '}
              <Link to="/portfolio/" className={inlineLink}>bridal portfolio</Link>.
            </p>
          </div>
          <div className="border-t border-[#B08D57] pt-5">
            <h3 className="font-serif text-3xl text-[#161412]">An evening reception</h3>
            <p className="mt-3 leading-relaxed">
              If you’re changing into a darker outfit, a deeper lip or a softly smoked lash
              line can change the mood without covering up your skin. Tell Richa how much
              time you have between events so she can quote for a touch-up or a second look.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-14 sm:px-8 lg:pb-20">
        <h2 className="font-serif text-4xl font-medium sm:text-5xl">Bridal looks by Richa</h2>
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

      {testimonials.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 pb-14 sm:px-8 lg:pb-20">
          <h2 className="font-serif text-4xl font-medium">What brides say</h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {testimonials.slice(0, 3).map(review => (
              <blockquote key={review.id} className="border-t border-[#B08D57] pt-5">
                <p className="leading-relaxed text-[#4E4842]">{review.quote}</p>
                <footer className="mt-3 text-sm font-medium">{review.name}</footer>
              </blockquote>
            ))}
          </div>
          <a href={business.listings.wedmegood} target="_blank" rel="noopener noreferrer"
            className={inlineLink + ' mt-6 inline-block py-2 text-sm'}>Read more reviews on WedMeGood</a>
        </section>
      )}

      <section className="border-y border-[#E6DACB] bg-[#F3ECE1]/50">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-14 sm:px-8 md:grid-cols-[1fr_2fr] lg:py-20">
          <h2 className="font-serif text-4xl font-medium">Before you book</h2>
          <div className="divide-y divide-[#D6C6AF]">
            <details open className="pb-5">
              <summary className="cursor-pointer font-serif text-2xl font-semibold">What does the studio price cover?</summary>
              <p className="mt-3 leading-relaxed text-[#4E4842]">
                The {price} starting rate is for bridal makeup at our Agra studio, with shade
                matching and a look tailored to your outfit. Ask for an itemised quote for
                hair styling, draping, lashes or a change of look. You can also{' '}
                <Link className={inlineLink} to="/party-makeup-agra/">see engagement and guest makeup</Link>
                {' '}or <Link className={inlineLink} to="/prices/">compare all prices</Link>.
              </p>
            </details>
            <details className="py-5">
              <summary className="cursor-pointer font-serif text-2xl font-semibold">Should I choose HD or airbrush makeup?</summary>
              <p className="mt-3 leading-relaxed text-[#4E4842]">
                Tell Richa where you prefer extra coverage and where you want your natural
                skin to show. Both techniques are available by quote. Read the{' '}
                <Link className={inlineLink} to="/blog/hd-vs-airbrush-makeup-agra/">HD and airbrush comparison</Link>
                {' '}before discussing your preferred finish.
              </p>
            </details>
            <details className="pt-5">
              <summary className="cursor-pointer font-serif text-2xl font-semibold">Can I get ready at my wedding venue in Agra?</summary>
              <p className="mt-3 leading-relaxed text-[#4E4842]">
                Venue appointments depend on travel and availability. Send the hotel or venue
                name, the date and the time you need to leave for photos. If you’re planning
                from abroad, include your time zone. Ask Richa to confirm travel costs and
                any early start charges before reserving your date.
              </p>
            </details>
          </div>
        </div>
      </section>

      <GuideLinks title="Plan your bridal look" guides={guides} />

      <section className="bg-[#161412] px-5 py-14 text-center text-[#FAF7F2]">
        <h2 className="font-serif text-4xl font-medium">When is your wedding?</h2>
        <p className="mx-auto mt-3 max-w-xl leading-relaxed text-[#E6DACB]">
          Share your date, venue and ready-by time. Richa will check the schedule before confirming your booking.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          <a href={`https://wa.me/${business.whatsappNumber}?text=${encodeURIComponent(message)}`}
            className={action + ' bg-[#D9B982] text-[#161412] hover:bg-[#FAF7F2]'}>WhatsApp Richa</a>
          <Link to={enquiry} className={action + ' border border-[#D9B982] hover:text-[#D9B982]'}>Send a bridal enquiry</Link>
        </div>
      </section>
    </>
  );
}
