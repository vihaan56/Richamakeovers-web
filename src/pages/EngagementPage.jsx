import { Link } from 'react-router-dom';
import ServicePageLayout, { TwoColumns, inlineLink } from '../components/ServicePageLayout';
import { startingPrice } from '../data/siteData';

const price = startingPrice('engagement-studio');

export default function EngagementPage() {
  return (
    <ServicePageLayout
      path="/engagement-makeup-agra/"
      name="Engagement Makeup"
      heading="Engagement Makeup Artist in Agra"
      intro={<>
        Your ring ceremony puts your face and hands in the same close-up.{' '}
        <Link to="/about/" className={inlineLink}>Richa Chhabra</Link> plans your makeup
        with your outfit, your jewellery and the light where you’ll exchange rings.
      </>}
      priceLine={`Engagement makeup from ${price} at the studio`}
      heroId="img-8048"
      looksTitle="Engagement and reception looks by Richa"
      lookIds={['img-4246', 'img-4234', 'img-4126']}
      questions={[
        [`What does the ${price} starting price cover?`, <>
          It’s the starting price for engagement makeup at the Agra studio. Ask for hair styling,
          draping, lashes and travel on the same quote, with a price beside each. The{' '}
          <Link className={inlineLink} to="/blog/engagement-makeup-packages-agra/">engagement quote checklist</Link> covers what to ask.
        </>],
        ['Can I book my engagement and wedding together?', <>
          Yes, send both dates in one enquiry and ask for a separate price for each. See{' '}
          <Link className={inlineLink} to="/bridal-makeup-agra/">bridal makeup in Agra</Link> for the wedding day.
        </>],
        ['Can Richa come to our venue?', 'Venue appointments depend on travel and availability. Send the venue name, the date and the time of your first photo, and ask for the travel cost.'],
      ]}
      guidesTitle="Plan your ring ceremony"
      guides={[
        ['engagement-makeup-packages-agra', 'Engagement packages: are hair and draping included?'],
        ['engagement-makeup-agra-day-to-evening', 'One look from a daytime ceremony to dinner'],
      ]}
      closing={{ title: 'When is your engagement?', text: 'Share the date, venue and the time of your first photo. Richa will check the schedule before confirming.' }}
      service="Engagement Makeup"
      whatsapp={'Hi Richa, could you check your availability for engagement makeup?\nDate: \nStudio or venue: \nOutfit: \nReady by: '}
    >
      <TwoColumns
        title="Start with your outfit"
        items={[
          { title: 'A gown', text: 'Decide on your hair and neckline together. Hair swept to one side leaves room for earrings, while an open back can suit a sleek style. Check whether your gown goes on over your head before your hair is set.' },
          { title: 'A lehenga or saree', text: 'Choose where the dupatta or pallu will sit before you pick a hairstyle, so your hair doesn’t catch on the embroidery. Send Richa a photo of the blouse and border in daylight to help match your lip colour.' },
        ]}
      />
    </ServicePageLayout>
  );
}
