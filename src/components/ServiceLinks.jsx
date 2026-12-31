import { Link } from 'react-router-dom';
import { SERVICE_LINKS, startingPrice } from '../data/siteData';

// Links every service page to the others. Pass the current path to leave it out.
export default function ServiceLinks({ title = 'Makeup services in Agra', except }) {
  const services = SERVICE_LINKS.filter(service => service.to !== except);
  return (
    <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-20">
      <h2 className="font-serif text-4xl font-medium">{title}</h2>
      <ul className={'mt-6 grid gap-x-8 sm:grid-cols-2 ' + (services.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4')}>
        {services.map(service => (
          <li key={service.to} className="border-t border-[#D6C6AF] py-4">
            <Link to={service.to} className="font-serif text-2xl font-semibold text-[#161412] underline decoration-[#B08D57] decoration-1 underline-offset-4 hover:decoration-current">
              {service.label}
            </Link>
            <p className="mt-1 text-sm text-[#4E4842]">From {startingPrice(service.priceId)}</p>
          </li>
        ))}
      </ul>
      <Link to="/prices/" className="mt-2 inline-block py-2 text-sm font-medium underline decoration-[#B08D57] underline-offset-4">
        See the full price list
      </Link>
    </section>
  );
}
