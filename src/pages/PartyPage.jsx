import { Link } from 'react-router-dom';
import ServicePageLayout, { TwoColumns, inlineLink } from '../components/ServicePageLayout';
import { startingPrice } from '../data/siteData';

const guest = startingPrice('party-guest');

export default function PartyPage() {
  return (
    <ServicePageLayout
      path="/party-makeup-agra/"
      name="Party Makeup"
      heading="Party Makeup Artist in Agra"
      intro={<>
        Dressing for your cousin’s reception, a family function or a night out?{' '}
        <Link to="/about/" className={inlineLink}>Richa Chhabra</Link> matches your
        makeup to your outfit, the time of day and how much coverage you like to wear.
      </>}
      priceLine={`Party and guest makeup from ${guest}`}
      heroId="img-4252"
      looksTitle="Party looks by Richa"
      lookIds={['dsc-403', 'dsc-395']}
      questions={[
        ['Can my family get ready together?', 'Ask Richa how many people the studio can take on your date. List each person, the time they need to leave and whether they want hair styling or saree draping, so you get a price for each of you.'],
        ['Can Richa come to our hotel or home?', 'Venue appointments depend on travel and availability. Send the address, date and ready-by time, and ask for the travel cost in the same quote.'],
      ]}
      guidesTitle="Plan your party look"
      guides={[
        ['party-makeup-price-agra-wedding-guests', 'What party makeup costs for a group of wedding guests'],
        ['reception-makeup-artist-agra', 'Reception makeup: touch-up or a new look?'],
      ]}
      closing={{ title: 'When is your function?', text: 'Share the date, how many of you are getting ready and the time you need to leave.' }}
      service="Party Makeup"
      whatsapp={'Hi Richa, could you check your availability for party makeup?\nDate: \nFunction: \nNumber of people: \nStudio or venue: \nReady by: '}
    >
      <TwoColumns
        title="Which booking do you need?"
        items={[
          { title: 'You’re a guest', price: `From ${guest} per person`, text: 'For wedding guests, bridesmaids, mothers and sisters of the couple, and anyone going to a party. Send a photo of your saree, lehenga or gown so the eye and lip colours suit it.' },
          { title: 'It’s your function', price: `From ${startingPrice('engagement-studio')} at the studio`, text: <>
            If you’re the one celebrating, see{' '}
            <Link to="/engagement-makeup-agra/" className={inlineLink}>engagement makeup</Link>,{' '}
            <Link to="/haldi-sangeet-makeup-agra/" className={inlineLink}>haldi and sangeet makeup</Link> or{' '}
            <Link to="/bridal-makeup-agra/" className={inlineLink}>bridal makeup</Link>.
          </> },
        ]}
      />
    </ServicePageLayout>
  );
}
