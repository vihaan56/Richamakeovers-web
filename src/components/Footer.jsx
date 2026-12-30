import MeasurementChoice from './MeasurementChoice';
import { Link } from 'react-router-dom';
import { Instagram, Facebook, Youtube, MapPin, Phone, Mail, Clock } from 'lucide-react';
import { NAV_LINKS } from '../data/siteData';
import { useStudioSettings } from '../hooks/useStudioSettings';

export default function Footer() {
  const { business } = useStudioSettings();
  return (
    <footer className="border-t border-[#E6DACB] bg-[#161412] text-[#F3ECE1]">
      <div className="mx-auto max-w-7xl px-4 pt-16 pb-24 sm:px-6 sm:pb-16 lg:px-10 lg:py-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <img
                src={business.logo.src}
                alt={business.logo.alt}
                width={48}
                height={48}
                loading="lazy"
                className="h-12 w-12 rounded-full bg-[#FAF7F2] object-contain p-0.5"
              />
              <div>
                <p className="font-serif text-2xl font-semibold tracking-wide text-[#FAF7F2]">
                  {business.brandName}
                </p>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#C8B49E]">
                  Agra Bridal Makeup Studio
                </p>
              </div>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#C8B49E]">
              Dedicated bridal, engagement, HD, and party makeup artistry in Agra by Richa
              Chhabra — tailored to every bride&apos;s natural features, skin tone, and celebration.
            </p>
          </div>

          <div className="lg:col-span-2">
            <h2 className="font-serif text-lg font-medium tracking-wide text-[#FAF7F2]">
              Quick Links
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-[#C8B49E] transition-colors duration-200 hover:text-[#FAF7F2]"
                  >
                    {link.label === 'About'
                      ? 'About Me'
                      : link.label === 'Prices'
                        ? 'Pricing'
                        : link.label === 'Contact'
                          ? 'Contact Us'
                          : link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/bridal-makeup-agra/" className="text-[#C8B49E] hover:text-[#FAF7F2]">
                  Bridal Makeup
                </Link>
              </li>
              <li>
                <Link to="/party-makeup-agra/" className="text-[#C8B49E] hover:text-[#FAF7F2]">
                  Party Makeup
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h2 className="font-serif text-lg font-medium tracking-wide text-[#FAF7F2]">
              Studio &amp; Contact
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-[#C8B49E]">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B08D57]" aria-hidden="true" />
                <span>{business.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#B08D57]" aria-hidden="true" />
                <a
                  href={business.phoneHref}
                  className="transition-colors hover:text-[#FAF7F2]"
                >
                  {business.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-[#B08D57]" aria-hidden="true" />
                <a
                  href={business.emailHref}
                  className="transition-colors hover:text-[#FAF7F2]"
                >
                  {business.email}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Clock className="h-4 w-4 shrink-0 text-[#B08D57]" aria-hidden="true" />
                <span>{business.hours}</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="font-serif text-lg font-medium tracking-wide text-[#FAF7F2]">
              Follow Us
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-[#C8B49E]">
              <li>
                <a
                  href={business.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-[#FAF7F2]"
                >
                  <Instagram className="h-4 w-4 text-[#B08D57]" aria-hidden="true" />
                  Instagram
                </a>
              </li>
              <li>
                <a
                  href={business.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-[#FAF7F2]"
                >
                  <Facebook className="h-4 w-4 text-[#B08D57]" aria-hidden="true" />
                  Facebook
                </a>
              </li>
              <li>
                <a
                  href={business.social.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-[#FAF7F2]"
                >
                  <Youtube className="h-4 w-4 text-[#B08D57]" aria-hidden="true" />
                  YouTube
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#FAF7F2]/10 pt-8 text-xs text-[#C8B49E]/80 sm:flex-row sm:flex-wrap sm:items-center">
          <p>Copyright © 2026 Makeup by Richamakeovers</p>
          <MeasurementChoice />
          <p className="tracking-wide">Agra, Uttar Pradesh, India</p>
          <p className="text-balance">
            Website created and managed by{' '}
            <a
              href="https://www.brandbuddies.co.in/"
              className="whitespace-nowrap text-[#C8B49E] underline underline-offset-4 transition-colors hover:text-[#FAF7F2]"
            >
              Brand Buddies
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
