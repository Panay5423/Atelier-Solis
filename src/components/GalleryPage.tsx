import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSalon } from '../context/SalonContext';
import type { GalleryCategory } from '../types/salon';
import { MediaImage } from './MediaImage';
import { EDITORIAL_EASE } from './MotionPrimitives';

const CATEGORIES: GalleryCategory[] = [
  'All',
  'Salon Interior',
  'Hair Transformations',
  'Hair Coloring',
  'Makeup Looks',
  'Skin Treatments',
  'Nail Art',
  'Customer Transformations',
];

export function GalleryPage() {
  const { state } = useSalon();
  const [category, setCategory] = useState<GalleryCategory>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const items =
    category === 'All'
      ? state.gallery
      : state.gallery.filter((item) => item.category === category);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % items.length));
      if (e.key === 'ArrowLeft')
        setLightboxIdx((prev) => (prev === null ? null : (prev - 1 + items.length) % items.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, items.length]);

  const activeItem = lightboxIdx !== null ? items[lightboxIdx] : null;

  return (
    <div className="bg-[#F8F5F0] pt-28 pb-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-3xl mb-12">
          <p className="text-sm text-[#9A7A45] mb-3">Visual Portfolio</p>
          <h1 className="font-serif-display text-5xl sm:text-6xl text-[#141312] leading-[1.05]">
            Editorial craft &amp; sanctuary spaces
          </h1>
          <p className="mt-5 text-base text-[#5F5A52] leading-relaxed">
            Explore transformations, color studies, bridal finishes, and architectural moments captured inside Atelier Solis.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2 pb-8 border-b border-[#141312]/12 mb-12" role="tablist" aria-label="Gallery categories">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setCategory(cat);
                  setLightboxIdx(null);
                }}
                className={`px-4 py-2 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#141312] text-[#F8F5F0]'
                    : 'text-[#5F5A52] hover:bg-[#EFEAE1] hover:text-[#141312]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {items.length === 0 ? (
          <div className="py-20 text-center bg-[#FDFBF7] hairline-all">
            <p className="font-serif-display text-2xl text-[#141312]">No items in this category yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="group text-left cursor-pointer"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#EFEAE1] mb-3.5">
                  <MediaImage
                    src={item.image}
                    alt={item.title}
                    objectPosition={item.imagePosition}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
                <p className="text-xs text-[#5F5A52] mb-1">
                  {item.category} · {item.stylistName}
                </p>
                <h2 className="font-serif-display text-2xl text-[#141312]">{item.title}</h2>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Viewer */}
      <AnimatePresence>
        {activeItem && lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#141312]/95 text-[#F8F5F0] flex items-center justify-center p-5 sm:p-10"
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
            onClick={() => setLightboxIdx(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close lightbox"
              className="absolute top-6 right-6 p-2 text-[#F8F5F0]/80 hover:text-[#D1B47E] cursor-pointer"
            >
              <X className="w-7 h-7" strokeWidth={1.5} />
            </button>

            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((lightboxIdx - 1 + items.length) % items.length);
                  }}
                  aria-label="Previous photo"
                  className="hidden sm:flex absolute left-6 top-1/2 -translate-y-1/2 p-3 text-[#F8F5F0]/75 hover:text-[#D1B47E] cursor-pointer"
                >
                  <ChevronLeft className="w-8 h-8" strokeWidth={1.25} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((lightboxIdx + 1) % items.length);
                  }}
                  aria-label="Next photo"
                  className="hidden sm:flex absolute right-6 top-1/2 -translate-y-1/2 p-3 text-[#F8F5F0]/75 hover:text-[#D1B47E] cursor-pointer"
                >
                  <ChevronRight className="w-8 h-8" strokeWidth={1.25} />
                </button>
              </>
            )}

            <motion.div
              key={activeItem.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
              className="max-w-4xl w-full space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="aspect-[16/10] bg-[#1C1A18] overflow-hidden">
                <MediaImage
                  src={activeItem.image}
                  alt={activeItem.title}
                  objectPosition={activeItem.imagePosition}
                />
              </div>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="text-xs text-[#D1B47E] mb-1">
                    {activeItem.category} · {activeItem.stylistName}
                  </p>
                  <h3 className="font-serif-display text-3xl text-[#F8F5F0]">{activeItem.title}</h3>
                  <p className="text-sm text-[#F8F5F0]/72 mt-1 max-w-xl">{activeItem.caption}</p>
                </div>
                <span className="font-mono text-xs text-[#F8F5F0]/55 tabular-nums shrink-0">
                  {lightboxIdx + 1} / {items.length}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
