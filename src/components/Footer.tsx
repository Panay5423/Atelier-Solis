import { ArrowUpRight } from 'lucide-react';
import type { PageRoute } from '../types/salon';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#141312] text-[#F8F5F0] pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-16 border-b border-[#F8F5F0]/12">
          <div className="lg:col-span-4 space-y-5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-serif-display text-3xl tracking-tight text-[#F8F5F0] cursor-pointer"
            >
              Atelier Solis
            </button>
            <p className="text-sm leading-relaxed text-[#F8F5F0]/68 max-w-sm">
              A serene unisex sanctuary for architectural hair artistry, clinical skin renewal, bespoke grooming, bridal makeup, and restorative spa rituals.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('booking')}
              className="inline-flex items-center gap-2 text-sm text-[#D1B47E] hover:text-[#F8F5F0] transition-colors cursor-pointer"
            >
              Reserve an Appointment
              <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-medium text-[#F8F5F0] font-sans">Discover</h3>
            <ul className="space-y-2.5 text-sm text-[#F8F5F0]/68">
              {[
                { label: 'Home', route: 'home' as PageRoute },
                { label: 'Services', route: 'services' as PageRoute },
                { label: 'Our Team', route: 'team' as PageRoute },
                { label: 'Packages', route: 'packages' as PageRoute },
                { label: 'Gallery', route: 'gallery' as PageRoute },
              ].map((link) => (
                <li key={link.route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.route)}
                    className="hover:text-[#D1B47E] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-medium text-[#F8F5F0] font-sans">Salon &amp; Portals</h3>
            <ul className="space-y-2.5 text-sm text-[#F8F5F0]/68">
              {[
                { label: 'About Us', route: 'about' as PageRoute },
                { label: 'Book Online', route: 'booking' as PageRoute },
                { label: 'Contact & Location', route: 'contact' as PageRoute },
                { label: 'Customer Account', route: 'account' as PageRoute },
                { label: 'Admin Console', route: 'admin' as PageRoute },
              ].map((link) => (
                <li key={link.route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.route)}
                    className="hover:text-[#D1B47E] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-medium text-[#F8F5F0] font-sans">Visit Us</h3>
            <div className="space-y-2 text-sm text-[#F8F5F0]/68 leading-relaxed">
              <p>418 12th Main Road, Indiranagar<br />Bengaluru 560038, India</p>
              <p className="tabular-nums">Mon – Fri · 9:30 AM – 8:30 PM<br />Sat – Sun · 9:00 AM – 9:00 PM</p>
              <p className="tabular-nums pt-1">
                <a href="tel:+919845012345" className="hover:text-[#D1B47E] transition-colors">
                  +91 98450 12345
                </a>
              </p>
              <p>
                <a href="mailto:concierge@ateliersolis.in" className="hover:text-[#D1B47E] transition-colors">
                  concierge@ateliersolis.in
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F8F5F0]/50">
          <p>© {new Date().getFullYear()} Atelier Solis. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a
              href="https://wa.me/919845012345"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#D1B47E] transition-colors"
            >
              WhatsApp Concierge
            </a>
            <button
              type="button"
              onClick={() => onNavigate('gallery')}
              className="hover:text-[#D1B47E] transition-colors cursor-pointer"
            >
              @ateliersolis
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
