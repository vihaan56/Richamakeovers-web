import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Calendar } from 'lucide-react';
import { NAV_LINKS } from '../data/siteData';
import { useStudioSettings } from '../hooks/useStudioSettings';

export default function Navbar() {
  const { business } = useStudioSettings();
  const [open, setOpen] = useState(false);
  const dialogRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
    if (dialogRef.current?.open) {
      dialogRef.current.close();
    }
  }, [location.pathname]);

  const openDrawer = () => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) {
      dialog.showModal();
      setOpen(true);
    }
  };

  const closeDrawer = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    setOpen(false);
  };

  const handleBackdropClick = (e) => {
    if (e.target === dialogRef.current) {
      closeDrawer();
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6DACB]/80 bg-[#FAF7F2]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-10">
        <Link
          to="/"
          className="group flex items-center gap-3 focus-visible:outline-none"
          aria-label="Richa Makeovers — Home"
        >
          <img
            src={business.logo.src}
            alt={business.logo.alt}
            width={44}
            height={44}
            className="h-[44px] w-[44px] rounded-full object-contain transition-transform duration-500 group-hover:scale-105"
          />
          <div className="flex flex-col">
            <span className="font-serif text-xl font-semibold tracking-wide text-[#161412] sm:text-2xl">
              {business.brandName}
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#8A6938]">
              Bridal Studio · Agra
            </span>
          </div>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-4 lg:flex xl:gap-8">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative py-1 text-xs font-medium uppercase tracking-[0.2em] transition-colors duration-200 ${
                  isActive
                    ? 'text-[#161412] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-[#B08D57]'
                    : 'text-[#4E4842] hover:text-[#161412]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3 whitespace-nowrap">
          <Link
            to="/contact/"
            className="hidden items-center gap-2 border border-[#161412] bg-[#161412] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF7F2] transition-colors duration-300 hover:border-[#8A6938] hover:bg-[#8A6938] sm:inline-flex"
          >
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            Book Now
          </Link>

          <button
            type="button"
            onClick={openDrawer}
            aria-label="Open navigation menu"
            aria-expanded={open}
            aria-controls="mobile-nav-drawer"
            className="inline-flex h-[44px] w-[44px] items-center justify-center border border-[#E6DACB] bg-[#FAF7F2] text-[#161412] transition-colors hover:border-[#B08D57] lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <dialog
        id="mobile-nav-drawer"
        ref={dialogRef}
        aria-label="Mobile navigation"
        onClose={() => setOpen(false)}
        onClick={handleBackdropClick}
        className="nav-drawer"
      >
        <div className="ml-auto flex h-full w-full max-w-xs flex-col justify-between bg-[#FAF7F2] p-6 shadow-2xl">
          <div>
            <div className="flex items-center justify-between border-b border-[#E6DACB] pb-4">
              <span className="font-serif text-xl font-semibold text-[#161412]">
                {business.brandName}
              </span>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close navigation menu"
                autoFocus
                className="inline-flex h-[44px] w-[44px] items-center justify-center border border-[#E6DACB] text-[#161412] transition-colors hover:border-[#161412]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile navigation links" className="mt-8">
              <ul className="space-y-2">
                {NAV_LINKS.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.to === '/'}
                      onClick={closeDrawer}
                      className={({ isActive }) =>
                        `block border-b border-[#E6DACB]/60 py-3.5 font-serif text-2xl transition-colors ${
                          isActive ? 'font-semibold text-[#8A6938]' : 'text-[#161412] hover:text-[#8A6938]'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="space-y-4 border-t border-[#E6DACB] pt-5">
            <Link
              to="/contact/"
              onClick={closeDrawer}
              className="flex w-full items-center justify-center gap-2 bg-[#161412] px-5 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#FAF7F2]"
            >
              Book Appointment
            </Link>
            <div className="text-xs leading-relaxed text-[#4E4842]">
              <p>{business.address}</p>
              <p className="mt-1 font-medium text-[#161412]">{business.phoneDisplay}</p>
            </div>
          </div>
        </div>
      </dialog>
    </header>
  );
}
