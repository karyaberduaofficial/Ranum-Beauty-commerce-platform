import React, { useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, Filter, RotateCcw, ZoomIn } from 'lucide-react';
import { SWATCH_GALLERY_ITEMS } from '../data/seedData';
import { useRanum } from '../context/RanumStore';
import type { SwatchGalleryItem, SwatchProductType, SwatchSkinTone } from '../types';
import { ModalDialog } from './ModalDialog';
import { Reveal } from './MotionPrimitives';

const SKIN_TONE_OPTIONS: SwatchSkinTone[] = ['Fair', 'Light', 'Light Medium', 'Medium', 'Tan', 'Deep'];
const PRODUCT_TYPE_OPTIONS: SwatchProductType[] = [
  'Lipstick',
  'Lip Tint',
  'Lip Cream',
  'Lip Gloss',
  'Foundation',
  'Cushion',
  'Concealer',
  'Blush',
  'Eyeshadow',
  'Highlighter',
  'Contour',
];

const INITIAL_LIMIT = 6;

interface SwatchGallerySectionProps {
  compactHeading?: boolean;
  id?: string;
}

export const SwatchGallerySection: React.FC<SwatchGallerySectionProps> = ({
  compactHeading = false,
  id = 'swatch-gallery',
}) => {
  const { products, navigate } = useRanum();
  const [expanded, setExpanded] = useState(false);
  const [toneFilter, setToneFilter] = useState<'Semua' | SwatchSkinTone>('Semua');
  const [typeFilter, setTypeFilter] = useState<'Semua' | SwatchProductType>('Semua');
  const [zoomSwatch, setZoomSwatch] = useState<SwatchGalleryItem | null>(null);

  const filtered = useMemo(() => {
    return SWATCH_GALLERY_ITEMS.filter((item) => {
      if (toneFilter !== 'Semua' && item.skinToneGroup !== toneFilter) return false;
      if (typeFilter !== 'Semua' && item.productType !== typeFilter) return false;
      return true;
    });
  }, [toneFilter, typeFilter]);

  const hasActiveFilter = toneFilter !== 'Semua' || typeFilter !== 'Semua';
  const visibleItems = expanded || hasActiveFilter ? filtered : filtered.slice(0, INITIAL_LIMIT);
  const remainingCount = Math.max(0, filtered.length - INITIAL_LIMIT);

  return (
    <section id={id} className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#B86B78]">
            Fotografi Pulasan Tangan Asli &middot; 6 Skin Tone Indonesia
          </div>
          <h2
            className={`font-editorial font-semibold text-[#3A2623] ${
              compactHeading ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'
            }`}
          >
            Makeup Swatch Gallery ({SWATCH_GALLERY_ITEMS.length} Uji Kulit Nyata)
          </h2>
          <p className="max-w-2xl text-xs leading-relaxed text-[#7A655E]">
            Bandingkan hasil pulasan produk RANUM pada kulit Fair, Light, Light Medium, Medium, Tan, hingga Deep sebelum memilih shade. Klik foto untuk zoom detail tekstur.
          </p>
        </div>
        {hasActiveFilter && (
          <button
            type="button"
            onClick={() => {
              setToneFilter('Semua');
              setTypeFilter('Semua');
            }}
            className="ranum-btn inline-flex items-center gap-1 rounded-full border border-[#DFC8B2] bg-[#FFFDFB] px-3 py-1.5 text-xs font-semibold text-[#B86B78] hover:bg-[#FCF3F5]"
          >
            <RotateCcw className="h-3 w-3" /> Reset Filter
          </button>
        )}
      </div>

      {/* Compact Filter Bar: Skin Tone (Fair..Deep) + Product Category */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-3 text-xs">
        <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#9E727F]">
          <Filter className="h-3.5 w-3.5 text-[#B86B78]" /> Skin Tone:
        </span>
        <button
          type="button"
          onClick={() => setToneFilter('Semua')}
          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
            toneFilter === 'Semua'
              ? 'bg-[#B86B78] text-white'
              : 'border border-[#EADCD1] bg-[#FBF7F2] text-[#3A2623] hover:border-[#B86B78]'
          }`}
        >
          Semua ({SWATCH_GALLERY_ITEMS.length})
        </button>
        {SKIN_TONE_OPTIONS.map((tone) => {
          const active = toneFilter === tone;
          return (
            <button
              key={tone}
              type="button"
              onClick={() => setToneFilter(tone)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                active
                  ? 'bg-[#B86B78] text-white'
                  : 'border border-[#EADCD1] bg-[#FBF7F2] text-[#3A2623] hover:border-[#B86B78]'
              }`}
            >
              {tone}
            </button>
          );
        })}

        <span aria-hidden="true" className="mx-1 hidden h-4 w-px bg-[#EADCD1] md:inline-block" />

        <label htmlFor={`${id}-type`} className="text-[11px] font-bold uppercase tracking-wider text-[#9E727F]">
          Produk:
        </label>
        <select
          id={`${id}-type`}
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as 'Semua' | SwatchProductType)}
          className="rounded-full border border-[#EADCD1] bg-[#FBF7F2] px-3 py-1 text-[11px] font-semibold text-[#3A2623] outline-none focus:border-[#B86B78]"
        >
          <option value="Semua">Semua Kategori Make Up</option>
          {PRODUCT_TYPE_OPTIONS.map((pt) => (
            <option key={pt} value={pt}>
              {pt}
            </option>
          ))}
        </select>
      </div>

      {/* Swatch Cards Grid (Max 6 initially; expands cleanly on "Lihat Selengkapnya") */}
      {visibleItems.length === 0 ? (
        <div className="rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-8 text-center text-xs text-[#7A655E]">
          Belum ada swatch yang cocok dengan kombinasi filter ini. Klik Reset Filter untuk melihat seluruh {SWATCH_GALLERY_ITEMS.length} swatch.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((sw, idx) => {
            const linkedProduct = products.find((p) => p.id === sw.productId);
            return (
              <Reveal key={sw.id} variant="mask" delayMs={Math.min(idx, 5) * 45}>
                <article className="ranum-hover-card ranum-view-scroll flex h-full flex-col justify-between overflow-hidden rounded-[20px] border border-[#EADCD1] bg-[#FFFDFB]">
                  <div>
                    <button
                      type="button"
                      onClick={() => setZoomSwatch(sw)}
                      aria-label={`Perbesar swatch ${sw.productName} pada kulit ${sw.toneLabel}`}
                      className="group relative block w-full overflow-hidden bg-[#FBF7F2] text-left"
                    >
                      <img
                        src={sw.image}
                        alt={`Pulasan tangan asli ${sw.productName} — ${sw.toneLabel}`}
                        loading="lazy"
                        className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute left-2.5 top-2.5 rounded-full bg-[#3A2623]/82 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                        {sw.category}
                      </span>
                      <span className="absolute bottom-2.5 right-2.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/92 text-[#3A2623] shadow-xs">
                        <ZoomIn className="h-3.5 w-3.5" />
                      </span>
                    </button>

                    <div className="space-y-2 p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <strong className="text-xs text-[#3A2623]">{sw.toneLabel}</strong>
                        <span className="rounded-full bg-[#FCF3F5] px-2 py-0.5 text-[10px] font-semibold text-[#B86B78]">
                          {sw.undertone}
                        </span>
                      </div>
                      <h3 className="font-editorial text-lg font-semibold leading-snug text-[#3A2623]">
                        {sw.productName}
                      </h3>
                      <p className="text-[11.5px] leading-relaxed text-[#7A655E]">{sw.colorDesc}</p>

                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        {sw.swatchDots.map((dot) => (
                          <span
                            key={dot.name}
                            className="inline-flex items-center gap-1 rounded-full border border-[#EADCD1] bg-[#FBF7F2] px-2 py-0.5 text-[10px] font-medium text-[#3A2623]"
                          >
                            <span
                              className="h-2.5 w-2.5 rounded-full border border-black/15"
                              style={{ backgroundColor: dot.hex }}
                            />
                            {dot.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[#F3E9E1] px-3.5 py-2.5">
                    <span className="truncate text-[10.5px] text-[#7A655E]">
                      Skin Tone: <strong className="text-[#3A2623]">{sw.skinToneGroup}</strong>
                    </span>
                    {linkedProduct && (
                      <button
                        type="button"
                        onClick={() => navigate(`/product/${linkedProduct.slug}`)}
                        className="ranum-btn inline-flex shrink-0 items-center gap-1 rounded-full bg-[#B86B78] px-3 py-1 text-[10.5px] font-semibold text-white hover:bg-[#9B515F]"
                      >
                        Lihat Produk <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      )}

      {/* Mandatory "Lihat Selengkapnya" Toggle when > 6 items exist */}
      {!hasActiveFilter && remainingCount > 0 && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="ranum-btn ranum-btn-sheen inline-flex items-center gap-2 rounded-full border border-[#B86B78] bg-[#FFFDFB] px-6 py-2.5 text-xs font-bold text-[#B86B78] hover:bg-[#FCF3F5]"
          >
            {expanded ? (
              <>
                <ChevronUp className="h-4 w-4" /> Tampilkan Ringkas ({INITIAL_LIMIT} Swatch)
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4" /> Lihat Selengkapnya (+{remainingCount} Swatch Multi-Skin-Tone)
              </>
            )}
          </button>
        </div>
      )}

      {/* HD Zoom Swatch Lightbox */}
      <ModalDialog
        open={Boolean(zoomSwatch)}
        onClose={() => setZoomSwatch(null)}
        title={zoomSwatch ? `${zoomSwatch.productName} — ${zoomSwatch.toneLabel}` : 'Zoom Swatch'}
        subtitle={zoomSwatch ? `${zoomSwatch.category} · Undertone ${zoomSwatch.undertone}` : ''}
      >
        {zoomSwatch && (
          <div className="space-y-4">
            <img
              src={zoomSwatch.image}
              alt={zoomSwatch.productName}
              className="w-full rounded-2xl border border-[#EADCD1] object-cover"
            />
            <p className="text-xs leading-relaxed text-[#3A2623]">{zoomSwatch.colorDesc}</p>
            <div className="flex flex-wrap gap-2">
              {zoomSwatch.swatchDots.map((dot) => (
                <span
                  key={dot.name}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#EADCD1] bg-[#FBF7F2] px-2.5 py-1 text-xs font-medium text-[#3A2623]"
                >
                  <span className="h-3.5 w-3.5 rounded-full border border-black/15" style={{ backgroundColor: dot.hex }} />
                  {dot.name}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F3E9E1] pt-3">
              <span className="text-[11px] text-[#7A655E]">
                Fotografi pulasan tangan asli. Tampilan warna dapat berbeda tipis bergantung pencahayaan layar.
              </span>
              {(() => {
                const lp = products.find((p) => p.id === zoomSwatch.productId);
                return lp ? (
                  <button
                    type="button"
                    onClick={() => {
                      setZoomSwatch(null);
                      navigate(`/product/${lp.slug}`);
                    }}
                    className="ranum-btn rounded-full bg-[#B86B78] px-4 py-2 text-xs font-semibold text-white hover:bg-[#9B515F]"
                  >
                    Buka Detail Produk &rarr;
                  </button>
                ) : null;
              })()}
            </div>
          </div>
        )}
      </ModalDialog>
    </section>
  );
};
