import React, { useState } from 'react';
import { Check, Eye, Gift, ShoppingBag, Sparkles } from 'lucide-react';
import type { SkincareSet } from '../types';
import { useRanum } from '../context/RanumStore';
import { formatIDR } from '../utils/format';
import { SlideDrawer } from './MotionPrimitives';

interface BundleShowcaseCardProps {
  bundle: SkincareSet;
  variant?: 'arch' | 'editorial' | 'pill' | 'compact';
}

export const BundleShowcaseCard: React.FC<BundleShowcaseCardProps> = ({
  bundle,
}) => {
  const { products, addBundleToCart, navigate } = useRanum();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const includedProducts = bundle.productIds
    .map((pid) => products.find((p) => p.id === pid))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const handleAddBundle = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const ok = addBundleToCart(bundle.id);
    if (ok) {
      setJustAdded(true);
      window.setTimeout(() => setJustAdded(false), 1400);
    }
  };

  const isSpecial = bundle.bundleCategory === 'Special Edition';

  return (
    <>
      {/* Proportional Non-Clipping Editorial Card (Section 4 & 5: Zero Oval Clipping of Badges/Text!) */}
      <article
        className={`ranum-hover-card ranum-view-scroll group flex h-full flex-col justify-between rounded-[22px] border p-3.5 transition-all ${
          isSpecial
            ? 'border-[#B86B78]/60 bg-gradient-to-br from-[#FFFDFB] via-[#FCF0F3] to-[#F4E3E7]'
            : 'border-[#EADCD1] bg-[#FFFDFB]'
        }`}
      >
        <div className="space-y-3">
          {/* Clean Proportional 4:3 Studio Frame — Badges sit safely inside rounded-[16px], ZERO cutoffs */}
          <div
            onClick={() => setDrawerOpen(true)}
            className="relative cursor-pointer overflow-hidden rounded-[16px] bg-[#FBF7F2]"
          >
            <img
              src={bundle.image}
              alt={`${bundle.name} — ${bundle.subtitle}`}
              loading="lazy"
              className="aspect-[4/3] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
            />

            <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
              <span className="rounded-full bg-[#B86B78] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                Hemat {bundle.savePercent}%
              </span>
              <span className="rounded-full border border-[#EADCD1] bg-white/95 px-2.5 py-0.5 text-[10px] font-semibold text-[#3A2623]">
                {bundle.bundleLine === 'makeup' ? 'Makeup Bundle' : 'Skincare Bundle'}
              </span>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setDrawerOpen(true);
              }}
              aria-label={`Lihat isi paket ${bundle.name}`}
              className="ranum-btn absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full border border-[#EADCD1] bg-white/95 px-2.5 py-1 text-[10.5px] font-semibold text-[#3A2623] shadow-xs hover:border-[#B86B78] hover:text-[#B86B78]"
            >
              <Eye className="h-3 w-3 text-[#B86B78]" />
              Detail ({includedProducts.length})
            </button>
          </div>

          <div className="space-y-1 px-0.5">
            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#9E727F]">
              {isSpecial ? (
                <Gift className="h-3 w-3 shrink-0 text-[#B86B78]" />
              ) : (
                <Sparkles className="h-3 w-3 shrink-0 text-[#B86B78]" />
              )}
              <span>{bundle.targetNeed ?? bundle.editionBadge ?? 'Kurasi RANUM'}</span>
            </div>
            <h3
              onClick={() => setDrawerOpen(true)}
              className="cursor-pointer font-editorial text-xl font-semibold leading-snug text-[#3A2623] transition-colors group-hover:text-[#B86B78]"
            >
              {bundle.name}
            </h3>
            <p className="text-[11px] font-medium leading-snug text-[#B86B78]">{bundle.subtitle}</p>
            <p className="text-xs leading-relaxed text-[#7A655E]">{bundle.description}</p>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#F3E9E1] px-0.5 pt-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-1.5">
              <span className="tnum text-[15px] font-bold text-[#3A2623]">{formatIDR(bundle.bundlePrice)}</span>
              <span className="tnum text-[11px] text-[#9A857E] line-through">{formatIDR(bundle.normalPrice)}</span>
            </div>
            <div className="text-[10.5px] text-[#1F6B43]">
              Hemat {formatIDR(bundle.normalPrice - bundle.bundlePrice)} &middot; Stok {bundle.stock} set
            </div>
          </div>

          <button
            type="button"
            disabled={bundle.stock <= 0}
            onClick={handleAddBundle}
            className={`ranum-btn ranum-btn-sheen inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-45 ${
              justAdded ? 'bg-[#1F6B43]' : isSpecial ? 'bg-[#3A2623] hover:bg-[#B86B78]' : 'bg-[#B86B78] hover:bg-[#9B515F]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" /> Masuk Tas
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" /> + Paket
              </>
            )}
          </button>
        </div>
      </article>

      {/* Slide-Over Bundle Detail Drawer showing EXACT products inside this bundle */}
      <SlideDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={bundle.name}
        subtitle={`${bundle.bundleLine === 'makeup' ? 'Makeup Bundle' : 'Skincare Bundle'} · ${includedProducts.length} Produk Resmi · Alokasi Stok FEFO`}
      >
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-[#EADCD1] bg-[#FBF7F2]">
            <img src={bundle.image} alt={bundle.name} className="aspect-[4/3] w-full object-cover" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E5C5CC] bg-[#FCF3F5] p-4">
            <div>
              <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#9B515F]">
                Target: {bundle.targetNeed ?? bundle.bundleCategory}
              </div>
              <div className="mt-0.5 flex items-baseline gap-2">
                <span className="tnum text-2xl font-bold text-[#3A2623]">{formatIDR(bundle.bundlePrice)}</span>
                <span className="tnum text-xs text-[#7A655E] line-through">{formatIDR(bundle.normalPrice)}</span>
              </div>
            </div>
            <span className="rounded-full bg-[#B86B78] px-3 py-1 text-xs font-bold text-white">
              Hemat {bundle.savePercent}%
            </span>
          </div>

          <p className="text-xs leading-relaxed text-[#7A655E]">{bundle.description}</p>

          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#9E727F]">
              Produk Asli di Dalam Paket ({includedProducts.length} Item · Stok Tervalidasi FEFO)
            </div>
            {includedProducts.map((prod) => (
              <div
                key={prod.id}
                onClick={() => {
                  setDrawerOpen(false);
                  navigate(`/product/${prod.slug}`);
                }}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#EADCD1] bg-[#FBF7F2] p-2.5 transition-colors hover:border-[#B86B78]"
              >
                <img
                  src={prod.images[0]}
                  alt={prod.name}
                  className="ranum-packshot-stage h-12 w-12 shrink-0 rounded-lg bg-white object-contain p-1"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-bold text-[#3A2623]">{prod.name}</div>
                  <div className="text-[10.5px] text-[#7A655E]">
                    {prod.category} &middot; Stok FEFO {prod.variants[0]?.stockAvailable ?? 0} pcs
                  </div>
                </div>
                <div className="tnum shrink-0 text-xs font-bold text-[#B86B78]">
                  {formatIDR(prod.variants[0].price)}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[#EADCD1] bg-[#FBF7F2] p-3.5 text-xs">
            <div className="font-bold text-[#3A2623]">Urutan Pemakaian Rekomendasi</div>
            <p className="mt-1 leading-relaxed text-[#7A655E]">{bundle.usageGuide}</p>
          </div>

          <button
            type="button"
            disabled={bundle.stock <= 0}
            onClick={() => {
              handleAddBundle();
              setDrawerOpen(false);
            }}
            className="ranum-btn ranum-btn-sheen inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#B86B78] py-3 text-xs font-bold text-white hover:bg-[#9B515F] disabled:opacity-45"
          >
            <ShoppingBag className="h-4 w-4" />
            Tambahkan Seluruh {includedProducts.length} Produk ({formatIDR(bundle.bundlePrice)})
          </button>
        </div>
      </SlideDrawer>
    </>
  );
};
