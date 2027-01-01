import { ArrowUpRight, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSalon } from '../context/SalonContext';
import { SERVICE_CATEGORIES } from '../data/seedData';
import type { ServiceCategory } from '../types/salon';
import { formatDuration, formatINR } from '../utils/bookingLogic';
import { MediaImage } from './MediaImage';
import { EditorialReveal } from './MotionPrimitives';

interface ServicesPageProps {
  onBookService: (serviceId: string) => void;
}

export function ServicesPage({ onBookService }: ServicesPageProps) {
  const { state } = useSalon();
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.services.filter((s) => {
      const catMatch = selectedCategory === 'All' || s.category === selectedCategory;
      const queryMatch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [state.services, selectedCategory, searchQuery]);

  return (
    <div className="bg-[#F8F5F0] pt-28 pb-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-3xl mb-14">
          <p className="text-sm text-[#9A7A45] mb-3">Service Menu</p>
          <h1 className="font-serif-display text-5xl sm:text-6xl text-[#141312] leading-[1.05]">
            Bespoke rituals tailored to you
          </h1>
          <p className="mt-5 text-base text-[#5F5A52] leading-relaxed">
            Browse our full unisex menu across hair architecture, clinical skin therapy, grooming, makeup, nails, and restorative spa care. All prices include consultation and botanical refreshments.
          </p>
        </div>

        {/* Search & Category Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 border-b border-[#141312]/12 mb-12">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Service categories">
            {(['All', ...SERVICE_CATEGORIES] as const).map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#141312] text-[#F8F5F0]'
                      : 'bg-transparent text-[#5F5A52] hover:text-[#141312] hover:bg-[#EFEAE1]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-[#5F5A52] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search services..."
              aria-label="Search services"
              className="w-full pl-10 pr-9 py-2.5 bg-[#FDFBF7] border border-[#141312]/15 text-sm text-[#1C1A18] placeholder:text-[#5F5A52]/70 focus:border-[#B4925A] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5F5A52] hover:text-[#141312] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <p className="text-xs text-[#5F5A52] mb-8 tabular-nums">
          Showing {filtered.length} {filtered.length === 1 ? 'service' : 'services'}
          {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
        </p>

        {filtered.length === 0 ? (
          <div className="py-20 text-center bg-[#FDFBF7] hairline-all">
            <p className="font-serif-display text-2xl text-[#141312] mb-2">No matching services found</p>
            <p className="text-sm text-[#5F5A52] mb-6">Try clearing your search term or viewing all categories.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="px-5 py-2.5 bg-[#141312] text-[#F8F5F0] text-sm font-medium cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {filtered.map((service, idx) => (
              <EditorialReveal
                key={service.id}
                delay={Math.min(idx * 0.03, 0.2)}
                className="group flex flex-col border-b border-[#141312]/12 pb-6"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#EFEAE1] mb-4">
                  <MediaImage
                    src={service.image}
                    alt={service.name}
                    objectPosition={service.imagePosition}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
                <p className="text-xs text-[#5F5A52] mb-1">
                  {service.category} · {formatDuration(service.durationMinutes)}
                </p>
                <div className="flex items-baseline justify-between gap-4 mb-2">
                  <h2 className="font-serif-display text-2xl text-[#141312]">{service.name}</h2>
                  <span className="text-sm font-medium text-[#141312] tabular-nums shrink-0">
                    {formatINR(service.price)}
                  </span>
                </div>
                <p className="text-sm text-[#5F5A52] leading-relaxed mb-5 flex-1">
                  {service.description}
                </p>
                <button
                  type="button"
                  onClick={() => onBookService(service.id)}
                  className="self-start inline-flex items-center gap-1.5 px-4 py-2 bg-[#141312] text-[#F8F5F0] text-xs font-medium hover:bg-[#B4925A] hover:text-[#141312] transition-colors cursor-pointer"
                >
                  Book Now
                  <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </EditorialReveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
