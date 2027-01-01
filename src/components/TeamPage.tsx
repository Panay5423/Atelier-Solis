import { ArrowLeft, Heart, Star } from 'lucide-react';
import { useSalon } from '../context/SalonContext';
import type { Stylist } from '../types/salon';
import { MediaImage } from './MediaImage';
import { EditorialReveal } from './MotionPrimitives';

interface TeamPageProps {
  selectedStylistId: string | null;
  onSelectStylist: (id: string | null) => void;
  onBookWithStylist: (stylistId: string) => void;
}

export function TeamPage({
  selectedStylistId,
  onSelectStylist,
  onBookWithStylist,
}: TeamPageProps) {
  const { state, currentUser, toggleFavoriteStylist } = useSalon();

  const activeStylist: Stylist | undefined = selectedStylistId
    ? state.stylists.find((s) => s.id === selectedStylistId)
    : undefined;

  if (activeStylist) {
    const isFavorite = currentUser?.favoriteStylistIds.includes(activeStylist.id) ?? false;
    return (
      <div className="bg-[#F8F5F0] pt-28 pb-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <button
            type="button"
            onClick={() => onSelectStylist(null)}
            className="inline-flex items-center gap-2 text-sm text-[#5F5A52] hover:text-[#141312] mb-10 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            Back to Our Team
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <div className="aspect-[3/4] bg-[#EFEAE1] overflow-hidden">
                <MediaImage
                  src={activeStylist.portrait}
                  alt={activeStylist.name}
                  objectPosition={activeStylist.portraitPosition}
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-8">
              <div>
                <p className="text-sm text-[#9A7A45] mb-2">{activeStylist.designation}</p>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h1 className="font-serif-display text-5xl sm:text-6xl text-[#141312]">
                    {activeStylist.name}
                  </h1>
                  <button
                    type="button"
                    onClick={() => toggleFavoriteStylist(activeStylist.id)}
                    aria-label={isFavorite ? `Remove ${activeStylist.name} from favorites` : `Save ${activeStylist.name} as favorite`}
                    className={`inline-flex items-center gap-2 px-4 py-2 border text-xs font-medium transition-colors cursor-pointer ${
                      isFavorite
                        ? 'bg-[#141312] text-[#D1B47E] border-[#141312]'
                        : 'border-[#141312]/20 text-[#1C1A18] hover:border-[#B4925A]'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-[#D1B47E]' : ''}`} strokeWidth={1.5} />
                    {isFavorite ? 'Saved' : 'Save Favorite'}
                  </button>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-[#5F5A52] tabular-nums">
                  <span className="inline-flex items-center gap-1 text-[#1C1A18]">
                    <Star className="w-4 h-4 fill-[#B4925A] text-[#B4925A]" />
                    {activeStylist.rating.toFixed(1)} ({activeStylist.reviewCount} reviews)
                  </span>
                  <span>·</span>
                  <span>{activeStylist.experienceYears} years experience</span>
                  <span>·</span>
                  <span>{activeStylist.languages.join(', ')}</span>
                </div>
              </div>

              <p className="text-base text-[#1C1A18] leading-relaxed">{activeStylist.bio}</p>

              <p className="font-serif-display italic text-2xl text-[#5F5A52] py-5 border-y border-[#141312]/12">
                “{activeStylist.philosophy}”
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div>
                  <h2 className="text-xs font-medium text-[#5F5A52] mb-2">Specialization</h2>
                  <p className="text-sm text-[#141312] leading-relaxed">{activeStylist.specialization}</p>
                </div>
                <div>
                  <h2 className="text-xs font-medium text-[#5F5A52] mb-2">Working Days</h2>
                  <p className="text-sm text-[#141312]">{activeStylist.workingDays.join(' · ')}</p>
                </div>
                <div className="sm:col-span-2">
                  <h2 className="text-xs font-medium text-[#5F5A52] mb-2">Credentials &amp; Training</h2>
                  <p className="text-sm text-[#141312]">{activeStylist.certifications.join(' · ')}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onBookWithStylist(activeStylist.id)}
                className="px-8 py-3.5 bg-[#141312] text-[#F8F5F0] text-sm font-medium hover:bg-[#B4925A] hover:text-[#141312] transition-colors cursor-pointer"
              >
                Book With {activeStylist.name}
              </button>
            </div>
          </div>

          {/* Portfolio */}
          <section className="mt-20 pt-14 border-t border-[#141312]/12">
            <h2 className="font-serif-display text-3xl text-[#141312] mb-8">Selected Portfolio</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {activeStylist.portfolio.map((work) => (
                <div key={work.title} className="space-y-2.5">
                  <div className="aspect-[4/3] overflow-hidden bg-[#EFEAE1]">
                    <MediaImage
                      src={work.image}
                      alt={work.title}
                      objectPosition={work.imagePosition}
                    />
                  </div>
                  <p className="text-xs text-[#5F5A52]">{work.category}</p>
                  <p className="font-serif-display text-xl text-[#141312]">{work.title}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Reviews */}
          <section className="mt-20 pt-14 border-t border-[#141312]/12">
            <h2 className="font-serif-display text-3xl text-[#141312] mb-8">Client Reviews</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {activeStylist.reviews.map((rev) => (
                <div key={rev.id} className="bg-[#FDFBF7] hairline-all p-6 space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#5F5A52]">
                    <span className="inline-flex items-center gap-1 text-[#1C1A18]">
                      <Star className="w-3.5 h-3.5 fill-[#B4925A] text-[#B4925A]" />
                      {rev.rating}.0 · {rev.service}
                    </span>
                    <span>{rev.date}</span>
                  </div>
                  <p className="text-sm text-[#1C1A18] leading-relaxed">“{rev.comment}”</p>
                  <p className="text-xs font-medium text-[#5F5A52]">— {rev.customerName}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8F5F0] pt-28 pb-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-3xl mb-16">
          <p className="text-sm text-[#9A7A45] mb-3">Our Team</p>
          <h1 className="font-serif-display text-5xl sm:text-6xl text-[#141312] leading-[1.05]">
            Artisans dedicated to timeless craft
          </h1>
          <p className="mt-5 text-base text-[#5F5A52] leading-relaxed">
            Meet the hair directors, colorists, aestheticians, bridal artists, and grooming specialists who bring calm expertise to every appointment.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
          {state.stylists.map((stylist, idx) => (
            <EditorialReveal key={stylist.id} delay={idx * 0.05} className="flex flex-col border-b border-[#141312]/12 pb-6">
              <div className="aspect-[3/4] overflow-hidden bg-[#EFEAE1] mb-5">
                <MediaImage
                  src={stylist.portrait}
                  alt={stylist.name}
                  objectPosition={stylist.portraitPosition}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>
              <p className="text-xs text-[#5F5A52] mb-1">
                {stylist.designation} · {stylist.experienceYears} yrs exp.
              </p>
              <div className="flex items-center justify-between gap-3 mb-2">
                <h2 className="font-serif-display text-3xl text-[#141312]">{stylist.name}</h2>
                <span className="inline-flex items-center gap-1 text-xs text-[#1C1A18] tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-[#B4925A] text-[#B4925A]" />
                  {stylist.rating.toFixed(1)}
                </span>
              </div>
              <p className="text-sm text-[#5F5A52] leading-relaxed mb-3 flex-1">{stylist.bio}</p>
              <p className="text-xs text-[#5F5A52] mb-5">
                Available · {stylist.workingDays.join(', ')}
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onSelectStylist(stylist.id)}
                  className="flex-1 py-2.5 px-4 border border-[#141312]/25 text-[#141312] text-xs font-medium hover:border-[#141312] transition-colors whitespace-nowrap cursor-pointer"
                >
                  View Profile
                </button>
                <button
                  type="button"
                  onClick={() => onBookWithStylist(stylist.id)}
                  className="flex-1 py-2.5 px-4 bg-[#141312] text-[#F8F5F0] text-xs font-medium hover:bg-[#B4925A] hover:text-[#141312] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Book With Stylist
                </button>
              </div>
            </EditorialReveal>
          ))}
        </div>
      </div>
    </div>
  );
}
