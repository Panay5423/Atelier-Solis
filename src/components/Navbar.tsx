import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSalon } from '../context/SalonContext';
import type { PageRoute } from '../types/salon';
import { EDITORIAL_EASE } from './MotionPrimitives';

interface NavbarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

const DESKTOP_LINKS: { route: PageRoute; label: string }[] = [
  { route: 'services', label: 'Services' },
  { route: 'team', label: 'Team' },
  { route: 'packages', label: 'Packages' },
  { route: 'gallery', label: 'Gallery' },
  { route: 'contact', label: 'Contact' },
];

const MOBILE_LINKS: { route: PageRoute; label: string }[] = [
  { route: 'home', label: 'Home' },
  { route: 'services', label: 'Services' },
  { route: 'team', label: 'Our Team' },
  { route: 'packages', label: 'Packages & Pricing' },
  { route: 'gallery', label: 'Gallery' },
  { route: 'about', label: 'About Us' },
  { route: 'contact', label: 'Contact & Location' },
  { route: 'account', label: 'My Account' },
  { route: 'admin', label: 'Admin Console' },
];

export function Navbar({ currentRoute, onNavigate }: NavbarProps) {
  const { currentUser } = useSalon();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const isHeroOverlay = currentRoute === 'home' && !scrolled && !menuOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNav = (route: PageRoute) => {
    setMenuOpen(false);
    onNavigate(route);
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 h-16 transition-colors duration-300 ${
          isHeroOverlay
            ? 'bg-gradient-to-b from-[#141312]/70 to-transparent text-[#F8F5F0]'
            : 'bg-[#FDFBF7]/92 backdrop-blur-md text-[#1C1A18] border-b border-[#141312]/10'
        }`}
      >
        <div className="max-w-7xl mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single wordmark */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="font-serif-display text-2xl sm:text-[26px] tracking-tight whitespace-nowrap shrink-0 cursor-pointer"
          >
            Atelier Solis
          </button>

          {/* Zone 2: Concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium"
          >
            {DESKTOP_LINKS.map((item) => {
              const active =
                currentRoute === item.route ||
                (item.route === 'team' && currentRoute === 'stylist');
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isHeroOverlay
                      ? active
                        ? 'text-[#D1B47E]'
                        : 'text-[#F8F5F0]/88 hover:text-[#F8F5F0]'
                      : active
                      ? 'text-[#141312]'
                      : 'text-[#5F5A52] hover:text-[#141312]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className={`absolute left-0 right-0 bottom-0 h-px ${
                        isHeroOverlay ? 'bg-[#D1B47E]' : 'bg-[#B4925A]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Account + Primary Booking CTA */}
          <div className="hidden lg:flex items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={() => handleNav(currentUser?.role === 'admin' ? 'admin' : 'account')}
              className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isHeroOverlay
                  ? 'text-[#F8F5F0]/88 hover:text-[#D1B47E]'
                  : 'text-[#5F5A52] hover:text-[#141312]'
              }`}
            >
              {currentUser ? (currentUser.role === 'admin' ? 'Admin' : 'Account') : 'Sign In'}
            </button>
            <button
              type="button"
              onClick={() => handleNav('booking')}
              className={`px-5 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isHeroOverlay
                  ? 'bg-[#F8F5F0] text-[#141312] hover:bg-[#D1B47E]'
                  : 'bg-[#141312] text-[#F8F5F0] hover:bg-[#2A2623]'
              }`}
            >
              Book Now
            </button>
          </div>

          {/* Mobile trigger */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="lg:hidden p-2 -mr-2 cursor-pointer"
          >
            {menuOpen ? <X className="w-6 h-6" strokeWidth={1.5} /> : <Menu className="w-6 h-6" strokeWidth={1.5} />}
          </button>
        </div>
      </header>

      {/* Mobile slide-over drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-30 lg:hidden bg-[#141312]/98 text-[#F8F5F0] pt-20 px-6 pb-8 flex flex-col justify-between overflow-y-auto"
          >
            <motion.nav
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
              aria-label="Mobile navigation"
              className="flex flex-col divide-y divide-[#F8F5F0]/10"
            >
              {MOBILE_LINKS.map((item) => {
                const active = currentRoute === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => handleNav(item.route)}
                    className={`py-4 text-left font-serif-display text-2xl transition-colors cursor-pointer ${
                      active ? 'text-[#D1B47E]' : 'text-[#F8F5F0] hover:text-[#D1B47E]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </motion.nav>

            <div className="pt-8 space-y-4">
              <button
                type="button"
                onClick={() => handleNav('booking')}
                className="w-full py-3.5 bg-[#D1B47E] text-[#141312] font-medium text-sm tracking-wide cursor-pointer"
              >
                Book Your Appointment
              </button>
              <p className="text-xs text-[#F8F5F0]/60 text-center">
                418 12th Main Road, Indiranagar · Mon–Fri 9:30 AM–8:30 PM · Sat–Sun 9 AM–9 PM
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
