import { Link } from 'react-router-dom';
import ServicePageLayout, { TwoColumns, inlineLink } from '../components/ServicePageLayout';
import { startingPrice } from '../data/siteData';

const price = startingPrice('engagement-studio');

export default function HaldiSangeetPage() {
  return (
    <ServicePageLayout
      path="/haldi-sangeet-makeup-agra/"
      name="Haldi & Sangeet Makeup"
      heading="Haldi & Sangeet Makeup in Agra"
      intro={<>
        One function has turmeric and daylight. The other has dancing and stage lights. Tell{' '}
        <Link to="/about/" className={inlineLink}>Richa Chhabra</Link> about both and she can
        plan a separate look for each.
      </>}
      priceLine={`Haldi and sangeet makeup from ${price} at the studio`}
      heroId="img-4249"
      looksTitle="Sangeet looks by Richa"
      lookIds={['img-4250', 'img-4139']}
      questions={[
        ['Do I pay for haldi and sangeet separately?', `${price} is the starting price for a haldi, sangeet, engagement or cocktail look. If you want makeup for more than one function, send every date and ask for a price beside each.`],
        ['What if both functions are on the same day?', 'Give Richa the finish time of the first function and the start time of the second. Allow time to wash off the haldi and dry your hair, then ask whether you need a fresh look or a second appointment.'],
        ['Can my sisters and friends get ready too?', <>
          Yes, add them to your enquiry. Family and guest looks start at {startingPrice('party-guest')} per person. See{' '}
          <Link className={inlineLink} to="/party-makeup-agra/">party makeup in Agra</Link>.
        </>],
      ]}
      guidesTitle="Plan your functions"
      guides={[
        ['party-makeup-artist-agra-sangeet', 'Test your sangeet hairstyle with a dance rehearsal'],
        ['pre-bridal-skincare-glow-plan', 'A six-week skincare plan before the wedding'],
      ]}
      closing={{ title: 'Which functions are you planning?', text: 'Share each date, the venue and when you need to be ready. Richa will check the schedule before confirming.' }}
      service="Haldi & Sangeet Makeup"
      whatsapp={'Hi Richa, could you check your availability for haldi and sangeet makeup?\nHaldi date: \nSangeet date: \nStudio or venue: \nReady by: '}
    >
      <TwoColumns
        title="Two functions, two different looks"
        items={[
          { title: 'For the haldi', text: 'Think light base, soft lip and hair pinned away from your face, because haldi goes on your cheeks and arms. Ask for water-resistant eye makeup, and wear the flowers or jewellery you don’t mind getting stained.' },
          { title: 'For the sangeet', text: 'Stage lights can wash out soft colours, so try a stronger eye or a deeper lip. If you’re dancing, choose a hairstyle that stays off your face when you turn, and tell Richa what time you perform.' },
        ]}
      />
    </ServicePageLayout>
  );
}
