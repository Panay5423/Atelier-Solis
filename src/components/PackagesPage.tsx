import { Check } from 'lucide-react';
import { useSalon } from '../context/SalonContext';
import { formatINR } from '../utils/bookingLogic';
import { EditorialReveal } from './MotionPrimitives';

interface PackagesPageProps {
  onBookPackage: (packageId: string) => void;
}

export function PackagesPage({ onBookPackage }: PackagesPageProps) {
  const { state } = useSalon();
  const activePackages = state.packages.filter((p) => p.active);

  return (
    <div className="bg-[#F8F5F0] pt-28 pb-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-3xl mb-16">
          <p className="text-sm text-[#9A7A45] mb-3">Pricing &amp; Packages</p>
          <h1 className="font-serif-display text-5xl sm:text-6xl text-[#141312] leading-[1.05]">
            Curated journeys &amp; monthly memberships
          </h1>
          <p className="mt-5 text-base text-[#5F5A52] leading-relaxed">
            Bundled signature services and recurring memberships crafted for exceptional value, extended validity, and priority studio access.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
          {activePackages.map((pkg, idx) => {
            const savings = pkg.originalPrice - pkg.price;
            const discountPct = Math.round((savings / pkg.originalPrice) * 100);
            const isDark = Boolean(pkg.isMembership);
            return (
              <EditorialReveal
                key={pkg.id}
                delay={idx * 0.05}
                className={`p-8 flex flex-col justify-between transition-colors ${
                  isDark
                    ? 'bg-[#141312] text-[#F8F5F0]'
                    : 'bg-[#FDFBF7] text-[#1C1A18] hairline-all'
                }`}
              >
                <div>
                  <p className={`text-xs mb-2 ${isDark ? 'text-[#D1B47E]' : 'text-[#9A7A45]'}`}>
                    {pkg.audience}
                    {pkg.popular ? ' · Most Booked' : ''}
                  </p>
                  <h2
                    className={`font-serif-display text-3xl mb-3 ${
                      isDark ? 'text-[#F8F5F0]' : 'text-[#141312]'
                    }`}
                  >
                    {pkg.name}
                  </h2>
                  <p className={`text-sm leading-relaxed mb-6 ${isDark ? 'text-[#F8F5F0]/70' : 'text-[#5F5A52]'}`}>
                    {pkg.description}
                  </p>

                  <div className={`pb-6 mb-6 border-b ${isDark ? 'border-[#F8F5F0]/14' : 'border-[#141312]/10'}`}>
                    <div className="flex items-baseline gap-3">
                      <span className="font-serif-display text-4xl tabular-nums">
                        {formatINR(pkg.price)}
                      </span>
                      <span className={`text-sm line-through tabular-nums ${isDark ? 'text-[#F8F5F0]/45' : 'text-[#5F5A52]/70'}`}>
                        {formatINR(pkg.originalPrice)}
                      </span>
                    </div>
                    <p className={`text-xs mt-1.5 tabular-nums ${isDark ? 'text-[#D1B47E]' : 'text-[#9A7A45]'}`}>
                      Save {formatINR(savings)} ({discountPct}% off) · {pkg.validity}
                    </p>
                  </div>

                  <ul className="space-y-3 mb-8 text-sm">
                    {pkg.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check
                          className={`w-4 h-4 mt-0.5 shrink-0 ${isDark ? 'text-[#D1B47E]' : 'text-[#B4925A]'}`}
                          strokeWidth={1.75}
                        />
                        <span className={isDark ? 'text-[#F8F5F0]/88' : 'text-[#1C1A18]'}>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onBookPackage(pkg.id)}
                  className={`w-full py-3.5 text-sm font-medium transition-colors cursor-pointer ${
                    isDark
                      ? 'bg-[#D1B47E] text-[#141312] hover:bg-[#F8F5F0]'
                      : 'bg-[#141312] text-[#F8F5F0] hover:bg-[#B4925A] hover:text-[#141312]'
                  }`}
                >
                  {pkg.isMembership ? 'Join Membership' : 'Book Package'}
                </button>
              </EditorialReveal>
            );
          })}
        </div>

        {/* Active Promo Codes strip */}
        <section className="mt-20 pt-14 border-t border-[#141312]/12">
          <h2 className="font-serif-display text-3xl text-[#141312] mb-6">Current Privileges</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {state.promoCodes
              .filter((p) => p.active)
              .map((promo) => (
                <div key={promo.code} className="bg-[#EFEAE1] p-6 space-y-2">
                  <p className="font-mono text-sm font-medium text-[#141312]">{promo.code}</p>
                  <p className="text-sm text-[#5F5A52]">{promo.label}</p>
                  <p className="text-xs text-[#9A7A45] tabular-nums">
                    Min. order {formatINR(promo.minOrder)} · Apply at checkout
                  </p>
                </div>
              ))}
          </div>
        </section>
      </div>
    </div>
  );
}
