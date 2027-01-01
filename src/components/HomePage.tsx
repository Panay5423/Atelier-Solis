import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, MapPin, MoveHorizontal, Star } from 'lucide-react';
import { useState } from 'react';
import { useSalon } from '../context/SalonContext';
import { ASSETS } from '../data/seedData';
import type { PageRoute } from '../types/salon';
import { formatDuration, formatINR } from '../utils/bookingLogic';
import { MediaImage } from './MediaImage';
import { EDITORIAL_EASE, EditorialReveal } from './MotionPrimitives';

interface HomePageProps {
  onNavigate: (route: PageRoute) => void;
  onBookService: (serviceId: string) => void;
  onViewStylist: (stylistId: string) => void;
  onBookPackage: (packageId: string) => void;
}

export function HomePage({
  onNavigate,
  onBookService,
  onViewStylist,
  onBookPackage,
}: HomePageProps) {
  const { state } = useSalon();
  const [sliderPos, setSliderPos] = useState(52);

  const featuredServices = state.services.filter((s) => s.featured).slice(0, 6);
  const featuredStylists = state.stylists.slice(0, 3);
  const featuredOffer = state.packages.find((p) => p.popular) ?? state.packages[1];
  const membershipPkg = state.packages.find((p) => p.isMembership) ?? state.packages[5];

  return (
    <div className="bg-[#F8F5F0]">
      {/* 1. Full-Screen Cinematic Hero */}
      <section className="relative min-h-[100svh] flex items-end bg-[#141312] overflow-hidden">
        <motion.div
          initial={{ scale: 1.05 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.2, ease: EDITORIAL_EASE }}
          className="absolute inset-0"
        >
          <MediaImage
            src={ASSETS.hero}
            alt="Atelier Solis sunlit travertine unisex salon interior"
            className="w-full h-full object-cover"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#141312]/90 via-[#141312]/42 to-[#141312]/32" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#141312]/72 via-[#141312]/25 to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 pt-28 pb-16 sm:pb-24">
          <div className="max-w-3xl">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
              className="text-xs sm:text-sm text-[#E0C792] tracking-wide mb-4 sm:mb-5"
            >
              Hair · Clinical Skin · Grooming · Spa Sanctuary
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05, ease: EDITORIAL_EASE }}
              className="font-serif-display text-[clamp(3rem,7vw,5.5rem)] leading-[1.02] font-normal text-[#F8F5F0] tracking-tight"
            >
              Your Style. Your Statement.
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: EDITORIAL_EASE }}
              className="mt-6 text-base sm:text-lg text-[#F8F5F0]/86 leading-relaxed max-w-xl"
            >
              An architectural salon atelier where precision craft, calm hospitality, and restorative rituals converge for every hair texture and identity.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.14, ease: EDITORIAL_EASE }}
              className="mt-9 sm:mt-10 flex flex-wrap items-center gap-4"
            >
              <button
                type="button"
                onClick={() => onNavigate('booking')}
                className="px-7 py-3.5 bg-[#D1B47E] text-[#141312] text-sm font-medium hover:bg-[#F8F5F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Book Your Appointment
              </button>
              <button
                type="button"
                onClick={() => onNavigate('services')}
                className="px-7 py-3.5 border border-[#F8F5F0]/40 text-[#F8F5F0] text-sm font-medium hover:border-[#D1B47E] hover:text-[#D1B47E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore Services
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Quiet Editorial Metric Strip */}
      <section className="bg-[#FDFBF7] border-b border-[#141312]/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 grid grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { value: '12+', label: 'Master craft specialists' },
            { value: '4.9 / 5', label: 'Verified guest rating across 820+ visits' },
            { value: '28', label: 'Curated unisex rituals' },
            { value: '100%', label: 'Ammonia-free & botanical formulations' },
          ].map((stat) => (
            <div key={stat.label} className="space-y-1">
              <p className="font-serif-display text-3xl text-[#141312] tabular-nums">{stat.value}</p>
              <p className="text-xs sm:text-sm text-[#5F5A52]">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Featured Services */}
      <section className="py-24 max-w-7xl mx-auto px-5 sm:px-8">
        <EditorialReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-xl">
            <p className="text-sm text-[#9A7A45] mb-3">Signature Menu</p>
            <h2 className="font-serif-display text-4xl sm:text-5xl text-[#141312] leading-[1.1]">
              Crafted services for hair, skin, and quiet renewal
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('services')}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#141312] border-b border-[#141312]/30 pb-1 hover:border-[#B4925A] hover:text-[#9A7A45] transition-colors self-start md:self-auto whitespace-nowrap shrink-0 cursor-pointer"
          >
            View All 28 Services
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </EditorialReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {featuredServices.map((service, idx) => (
            <EditorialReveal key={service.id} delay={idx * 0.05} className="group flex flex-col">
              <div className="aspect-[4/3] overflow-hidden bg-[#EFEAE1] mb-5">
                <MediaImage
                  src={service.image}
                  alt={service.name}
                  objectPosition={service.imagePosition}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>
              <p className="text-xs text-[#5F5A52] mb-1.5">
                {service.category} · {formatDuration(service.durationMinutes)}
              </p>
              <div className="flex items-baseline justify-between gap-4 mb-2">
                <h3 className="font-serif-display text-2xl text-[#141312]">{service.name}</h3>
                <span className="text-sm font-medium text-[#141312] tabular-nums shrink-0">
                  From {formatINR(service.price)}
                </span>
              </div>
              <p className="text-sm text-[#5F5A52] leading-relaxed mb-5 flex-1">
                {service.description}
              </p>
              <button
                type="button"
                onClick={() => onBookService(service.id)}
                className="self-start text-sm font-medium text-[#141312] inline-flex items-center gap-1.5 hover:text-[#9A7A45] transition-colors cursor-pointer"
              >
                Book Now
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </EditorialReveal>
          ))}
        </div>
      </section>

      {/* 3. Why Choose Us — Asymmetrical Dark Editorial Band */}
      <section className="bg-[#141312] text-[#F8F5F0] py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <p className="text-sm text-[#D1B47E] mb-3">Why Atelier Solis</p>
              <h2 className="font-serif-display text-4xl sm:text-5xl leading-[1.08] mb-6">
                Precision without rush, luxury without pretense
              </h2>
              <p className="text-sm sm:text-base text-[#F8F5F0]/72 leading-relaxed">
                Every appointment begins with an unhurried diagnostic consultation, hospital-grade sterilized tools, and calm acoustics designed to turn routine care into genuine restoration.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="mt-10 self-start inline-flex items-center gap-2 text-sm text-[#D1B47E] border-b border-[#D1B47E]/40 pb-1 hover:text-[#F8F5F0] hover:border-[#F8F5F0] transition-colors cursor-pointer"
            >
              Read Our Story
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-10 lg:pl-8">
            {[
              {
                num: '01.',
                title: 'Master Specialists',
                body: 'Internationally trained hair architects, color alchemists, aestheticians, and bridal artists united under one roof.',
              },
              {
                num: '02.',
                title: 'Hospital-Grade Hygiene',
                body: 'Autoclaved shears, single-use natural linens, and sealed apothecary dispensing before every single guest session.',
              },
              {
                num: '03.',
                title: 'Clean Botanical Formulas',
                body: 'Exclusive partnerships with ammonia-free color houses, peptide-rich clinical serums, and sulfate-free scalp elixirs.',
              },
              {
                num: '04.',
                title: 'Transparent Online Booking',
                body: 'Live stylist schedules, upfront INR pricing, instant confirmation IDs, and effortless online or pay-at-salon checkout.',
              },
            ].map((item) => (
              <div key={item.num} className="pt-5 border-t border-[#F8F5F0]/16 space-y-2.5">
                <p className="font-mono text-xs text-[#D1B47E] tabular-nums">{item.num}</p>
                <h3 className="font-serif-display text-2xl text-[#F8F5F0]">{item.title}</h3>
                <p className="text-sm text-[#F8F5F0]/68 leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Meet Our Experts */}
      <section className="py-24 max-w-7xl mx-auto px-5 sm:px-8">
        <EditorialReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-sm text-[#9A7A45] mb-3">The Artisans</p>
            <h2 className="font-serif-display text-4xl sm:text-5xl text-[#141312]">
              Meet our experts
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('team')}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#141312] border-b border-[#141312]/30 pb-1 hover:border-[#B4925A] hover:text-[#9A7A45] transition-colors self-start md:self-auto whitespace-nowrap shrink-0 cursor-pointer"
          >
            Meet the Full Team
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </EditorialReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featuredStylists.map((stylist, idx) => (
            <EditorialReveal key={stylist.id} delay={idx * 0.06} className="group">
              <button
                type="button"
                onClick={() => onViewStylist(stylist.id)}
                className="w-full text-left cursor-pointer"
              >
                <div className="aspect-[3/4] overflow-hidden bg-[#EFEAE1] mb-5">
                  <MediaImage
                    src={stylist.portrait}
                    alt={stylist.name}
                    objectPosition={stylist.portraitPosition}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
                <p className="text-xs text-[#5F5A52] mb-1">
                  {stylist.designation} · {stylist.experienceYears} yrs
                </p>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-serif-display text-2xl text-[#141312]">{stylist.name}</h3>
                  <span className="inline-flex items-center gap-1 text-xs text-[#1C1A18] tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-[#B4925A] text-[#B4925A]" />
                    {stylist.rating.toFixed(1)}
                  </span>
                </div>
                <p className="mt-2 text-sm text-[#5F5A52] line-clamp-2">{stylist.bio}</p>
              </button>
            </EditorialReveal>
          ))}
        </div>
      </section>

      {/* 5. Interactive Before & After Transformation Slider */}
      <section className="py-24 bg-[#EFEAE1]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-sm text-[#9A7A45]">Transformations</p>
            <h2 className="font-serif-display text-4xl sm:text-5xl text-[#141312] leading-[1.08]">
              Restored depth, tone, and luminous shine
            </h2>
            <p className="text-sm sm:text-base text-[#5F5A52] leading-relaxed">
              Drag the divider to compare pre-visit dullness against our signature Champagne Honey Balayage, molecular bond repair, and sculpted blowout finish.
            </p>
            <div className="pt-2 space-y-2 text-sm text-[#1C1A18]">
              <p>Treatment · Highlights &amp; Hair Spa</p>
              <p>Specialist · Elena DeSouza</p>
              <p>Duration · 2 hr 30 min</p>
            </div>
            <button
              type="button"
              onClick={() => onBookService('hair-highlights')}
              className="mt-4 px-6 py-3 bg-[#141312] text-[#F8F5F0] text-sm font-medium hover:bg-[#2A2623] transition-colors cursor-pointer"
            >
              Book This Transformation
            </button>
          </div>

          <div className="lg:col-span-7">
            <div className="relative aspect-[4/3] w-full overflow-hidden select-none bg-[#1C1A18]">
              {/* After Layer (Right / Full) */}
              <MediaImage
                src={ASSETS.hair}
                alt="After Atelier Solis champagne honey balayage and blowout"
                objectPosition="center 20%"
                className="w-full h-full object-cover"
              />

              {/* Before Layer (Left Clipped with desaturated/muted finish to visualize transformation) */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
              >
                <MediaImage
                  src={ASSETS.hair}
                  alt="Before color toning and gloss restoration"
                  objectPosition="center 20%"
                  className="w-full h-full object-cover"
                  style={{ filter: 'saturate(0.28) brightness(0.84) contrast(0.92) sepia(0.18)' }}
                />
              </div>

              {/* Labels */}
              <span className="pointer-events-none absolute bottom-4 left-4 text-xs tracking-wide text-[#F8F5F0] bg-[#141312]/70 px-3 py-1">
                Before
              </span>
              <span className="pointer-events-none absolute bottom-4 right-4 text-xs tracking-wide text-[#F8F5F0] bg-[#141312]/70 px-3 py-1">
                After
              </span>

              {/* Handle line */}
              <div
                className="pointer-events-none absolute top-0 bottom-0 w-px bg-[#F8F5F0]"
                style={{ left: `${sliderPos}%` }}
              >
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 bg-[#F8F5F0] text-[#141312] flex items-center justify-center shadow-lg">
                  <MoveHorizontal className="w-4 h-4" strokeWidth={1.5} />
                </div>
              </div>

              {/* Accessible Range Input */}
              <input
                type="range"
                min={5}
                max={95}
                value={sliderPos}
                onChange={(e) => setSliderPos(Number(e.target.value))}
                aria-label="Compare before and after transformation"
                className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 6. Offers & Membership Spotlight */}
      <section className="py-24 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          <EditorialReveal className="bg-[#FDFBF7] hairline-all p-8 sm:p-12 flex flex-col justify-between">
            <div>
              <p className="text-xs text-[#9A7A45] mb-3">Seasonal Privilege · Save {formatINR(featuredOffer.originalPrice - featuredOffer.price)}</p>
              <h3 className="font-serif-display text-3xl sm:text-4xl text-[#141312] mb-3">
                {featuredOffer.name}
              </h3>
              <p className="text-sm text-[#5F5A52] leading-relaxed mb-6">
                {featuredOffer.description}
              </p>
              <ul className="space-y-2 text-sm text-[#1C1A18] mb-8">
                {featuredOffer.features.map((feat) => (
                  <li key={feat} className="pb-2 border-b border-[#141312]/8">
                    {feat}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs text-[#5F5A52] line-through tabular-nums block">
                  {formatINR(featuredOffer.originalPrice)}
                </span>
                <span className="font-serif-display text-3xl text-[#141312] tabular-nums">
                  {formatINR(featuredOffer.price)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onBookPackage(featuredOffer.id)}
                className="px-6 py-3 bg-[#141312] text-[#F8F5F0] text-sm font-medium hover:bg-[#2A2623] transition-colors cursor-pointer"
              >
                Book Package
              </button>
            </div>
          </EditorialReveal>

          <EditorialReveal delay={0.08} className="bg-[#1C1A18] text-[#F8F5F0] p-8 sm:p-12 flex flex-col justify-between">
            <div>
              <p className="text-xs text-[#D1B47E] mb-3">Monthly Membership · Use code SOLIS15</p>
              <h3 className="font-serif-display text-3xl sm:text-4xl text-[#F8F5F0] mb-3">
                {membershipPkg.name}
              </h3>
              <p className="text-sm text-[#F8F5F0]/72 leading-relaxed mb-6">
                {membershipPkg.description}
              </p>
              <ul className="space-y-2 text-sm text-[#F8F5F0]/88 mb-8">
                {membershipPkg.features.map((feat) => (
                  <li key={feat} className="pb-2 border-b border-[#F8F5F0]/12">
                    {feat}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs text-[#F8F5F0]/55 block">Starting monthly</span>
                <span className="font-serif-display text-3xl text-[#D1B47E] tabular-nums">
                  {formatINR(membershipPkg.price)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('packages')}
                className="px-6 py-3 bg-[#D1B47E] text-[#141312] text-sm font-medium hover:bg-[#F8F5F0] transition-colors cursor-pointer"
              >
                Explore Packages
              </button>
            </div>
          </EditorialReveal>
        </div>
      </section>

      {/* 7. Customer Testimonials */}
      <section className="py-24 bg-[#FDFBF7] border-y border-[#141312]/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-xl mb-14">
            <p className="text-sm text-[#9A7A45] mb-3">Client Words</p>
            <h2 className="font-serif-display text-4xl sm:text-5xl text-[#141312]">
              Loved by guests who notice every detail
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {state.testimonials.slice(0, 3).map((item) => (
              <figure key={item.id} className="flex flex-col justify-between pt-6 border-t border-[#141312]/12">
                <div>
                  <div className="flex items-center gap-1 mb-4" aria-label={`${item.rating} out of 5 stars`}>
                    {Array.from({ length: item.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#B4925A] text-[#B4925A]" />
                    ))}
                  </div>
                  <blockquote className="font-serif-display text-xl sm:text-[22px] text-[#1C1A18] leading-snug">
                    “{item.comment}”
                  </blockquote>
                </div>
                <figcaption className="mt-6 text-xs text-[#5F5A52] space-y-1">
                  <p className="text-sm font-medium text-[#141312]">{item.customerName}</p>
                  <p>
                    {item.service} · Styled by {item.stylistName}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Interior & Instagram Editorial Feed */}
      <section className="py-24 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-sm text-[#9A7A45] mb-2">Inside the Atelier · @ateliersolis</p>
            <h2 className="font-serif-display text-3xl sm:text-4xl text-[#141312]">
              Moments from the styling floor
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('gallery')}
            className="text-sm font-medium text-[#141312] inline-flex items-center gap-1.5 hover:text-[#9A7A45] transition-colors self-start cursor-pointer"
          >
            View Full Gallery
            <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {state.gallery.slice(0, 4).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate('gallery')}
              className="group relative aspect-square overflow-hidden bg-[#EFEAE1] text-left cursor-pointer"
            >
              <MediaImage
                src={item.image}
                alt={item.title}
                objectPosition={item.imagePosition}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141312]/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                <span className="text-xs text-[#F8F5F0]">{item.title}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 9. Location & Opening Hours Strip */}
      <section className="py-20 bg-[#EFEAE1] border-t border-[#141312]/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-sm text-[#9A7A45]">Indiranagar Flagship</p>
            <h2 className="font-serif-display text-3xl sm:text-4xl text-[#141312]">
              418 12th Main Road, Bengaluru
            </h2>
            <p className="text-sm text-[#5F5A52] leading-relaxed max-w-md">
              Complimentary valet parking is available throughout the day. Step inside for private bridal consultations, bespoke color blending, and quiet evening appointments.
            </p>
            <div className="pt-2 flex flex-wrap gap-6 text-sm text-[#1C1A18] tabular-nums">
              <span>Mon – Fri · 9:30 AM – 8:30 PM</span>
              <span>Sat – Sun · 9:00 AM – 9:00 PM</span>
            </div>
          </div>
          <div className="lg:col-span-6 flex flex-wrap lg:justify-end gap-4">
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#141312]/30 text-[#141312] text-sm font-medium hover:border-[#141312] transition-colors cursor-pointer"
            >
              <MapPin className="w-4 h-4" strokeWidth={1.5} />
              Directions &amp; Contact
            </button>
            <button
              type="button"
              onClick={() => onNavigate('booking')}
              className="px-6 py-3.5 bg-[#141312] text-[#F8F5F0] text-sm font-medium hover:bg-[#2A2623] transition-colors cursor-pointer"
            >
              Book Appointment
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
