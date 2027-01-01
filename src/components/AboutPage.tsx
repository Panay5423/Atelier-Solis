import { ArrowRight } from 'lucide-react';
import { ASSETS } from '../data/seedData';
import type { PageRoute } from '../types/salon';
import { MediaImage } from './MediaImage';
import { EditorialReveal } from './MotionPrimitives';

interface AboutPageProps {
  onNavigate: (route: PageRoute) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="bg-[#F8F5F0] pt-28 pb-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Hero Story */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch mb-24">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-sm text-[#9A7A45]">Our Story</p>
            <h1 className="font-serif-display text-5xl sm:text-6xl text-[#141312] leading-[1.04]">
              Quiet luxury shaped by craft and calm
            </h1>
            <p className="text-base text-[#5F5A52] leading-relaxed">
              Founded in Indiranagar in 2021, Atelier Solis was conceived as an antidote to rushed, brightly lit salon chains. We built a sunlit travertine sanctuary where every appointment—whether a crisp thirty-minute beard sculpture or a full bridal preparation—moves at a thoughtful, restorative pace.
            </p>
            <p className="text-base text-[#5F5A52] leading-relaxed">
              Our unisex space welcomes every guest, hair pattern, and personal aesthetic with genuine warmth and international technical mastery.
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] lg:h-full overflow-hidden bg-[#EFEAE1]">
              <MediaImage
                src={ASSETS.hero}
                alt="Atelier Solis architectural salon interior"
              />
            </div>
          </div>
        </div>

        {/* Philosophy, Mission, Vision */}
        <EditorialReveal className="grid grid-cols-1 md:grid-cols-3 gap-10 py-16 border-y border-[#141312]/12 mb-24">
          {[
            {
              title: 'Philosophy',
              body: 'Enhancement over disguise. We study bone structure, natural texture, and skin undertones to reveal effortless beauty that grows out gracefully.',
            },
            {
              title: 'Mission',
              body: 'To elevate everyday grooming and self-care into deeply restorative rituals powered by transparent expertise, clean formulations, and hospitality.',
            },
            {
              title: 'Vision',
              body: 'To set the benchmark for independent modern unisex ateliers across India—where architectural calm meets world-class technical artistry.',
            },
          ].map((block) => (
            <div key={block.title} className="space-y-3">
              <h2 className="font-serif-display text-3xl text-[#141312]">{block.title}</h2>
              <p className="text-sm text-[#5F5A52] leading-relaxed">{block.body}</p>
            </div>
          ))}
        </EditorialReveal>

        {/* Hygiene & Safety + Products */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-24">
          <div className="lg:col-span-5">
            <div className="aspect-[4/3] overflow-hidden bg-[#EFEAE1]">
              <MediaImage src={ASSETS.facial} alt="Botanical apothecary skincare tools and clean linen" />
            </div>
          </div>
          <div className="lg:col-span-7 space-y-6">
            <p className="text-sm text-[#9A7A45]">Standards &amp; Apothecary</p>
            <h2 className="font-serif-display text-4xl text-[#141312]">
              Clinical hygiene meets botanical purity
            </h2>
            <p className="text-sm sm:text-base text-[#5F5A52] leading-relaxed">
              Every metal instrument completes hospital-grade ultrasonic and autoclave sterilization between guests. Towels and capes are sealed fresh, treatment beds are sanitized with medical-grade botanical disinfectants, and all hair color is blended openly at our apothecary bar.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-4 border-t border-[#141312]/10 text-sm text-[#141312]">
              <span>Kérastase Paris</span>
              <span>Oribe Hair Care</span>
              <span>Olaplex Bond Repair</span>
              <span>Dermalogica Pro</span>
              <span>Biologique Recherche</span>
              <span>Charlotte Tilbury</span>
            </div>
          </div>
        </div>

        {/* CTA Band */}
        <div className="bg-[#141312] text-[#F8F5F0] p-10 sm:p-14 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="font-serif-display text-3xl sm:text-4xl mb-2">
              Experience Atelier Solis in person
            </h2>
            <p className="text-sm text-[#F8F5F0]/72">
              Reserve your consultation online or speak with our concierge for bridal and couple suites.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('booking')}
              className="px-6 py-3.5 bg-[#D1B47E] text-[#141312] text-sm font-medium hover:bg-[#F8F5F0] transition-colors cursor-pointer"
            >
              Book Appointment
            </button>
            <button
              type="button"
              onClick={() => onNavigate('team')}
              className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#F8F5F0]/35 text-[#F8F5F0] text-sm font-medium hover:border-[#D1B47E] hover:text-[#D1B47E] transition-colors cursor-pointer"
            >
              Meet Our Team
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
