import React, { useState } from 'react';
import { Check, Eye, Heart, ShoppingBag, Sparkles, Star } from 'lucide-react';
import type { Product } from '../types';
import { useRanum } from '../context/RanumStore';
import { formatIDR } from '../utils/format';
import { ModalDialog } from './ModalDialog';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
  featured?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  compact = false,
  featured = false,
}) => {
  const { navigate, wishlist, toggleWishlist, addToCart } = useRanum();
  const isWished = wishlist.includes(product.id);
  const initialVariant =
    product.variants.find((v) => v.active && v.stockAvailable > 0) ?? product.variants[0];

  const [selectedVariantId, setSelectedVariantId] = useState<string>(initialVariant.id);
  const [swapTick, setSwapTick] = useState<number>(0);
  const [heartAnim, setHeartAnim] = useState<boolean>(false);
  const [justAdded, setJustAdded] = useState<boolean>(false);
  const [quickViewOpen, setQuickViewOpen] = useState<boolean>(false);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? initialVariant;
  const hasSwatches = product.variants.some((v) => Boolean(v.swatchHex));
  const totalStock = product.variants.reduce((acc, v) => acc + v.stockAvailable, 0);
  const displayImage = activeVariant.image || product.images[0];

  const handleSelectVariant = (vid: string) => {
    if (vid === selectedVariantId) return;
    setSelectedVariantId(vid);
    setSwapTick((t) => t + 1);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product.id);
    setHeartAnim(true);
    window.setTimeout(() => setHeartAnim(false), 400);
  };

  const handleAdd = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    addToCart(product.id, activeVariant.id, 1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1250);
  };

  return (
    <>
      <article
        className={`ranum-hover-card group flex flex-col justify-between overflow-hidden rounded-[24px] border border-[#EADCD1] bg-[#FFFDFB] ${
          featured ? 'ring-1 ring-[#B86B78]/40' : ''
        }`}
      >
        <div>
          <div
            onClick={() => navigate(`/product/${product.slug}`)}
            className="ranum-packshot-stage relative cursor-pointer overflow-hidden bg-[#FBF7F2]"
          >
            {/* Subtle shade color aura behind packaging when a makeup swatch is active */}
            {activeVariant.swatchHex && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-10 left-1/2 h-24 w-36 -translate-x-1/2 rounded-full opacity-25 blur-2xl transition-colors duration-300"
                style={{ backgroundColor: activeVariant.swatchHex }}
              />
            )}

            <img
              key={`${product.id}-${swapTick}`}
              src={displayImage}
              alt={`${product.name} — ${activeVariant.label}`}
              loading="lazy"
              className={`ranum-variant-swap relative z-[1] w-full object-contain p-3 transition-transform duration-500 ease-out group-hover:scale-[1.055] ${
                featured ? 'h-72 sm:h-80' : compact ? 'h-48' : 'h-60'
              }`}
            />

            <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-1.5">
              <span className="rounded-full border border-[#EADCD1] bg-white/92 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#9E727F]">
                {product.storeLine === 'skincare' ? 'Skincare' : product.makeupGroup ?? 'Make Up'}
              </span>
              {product.isBestSeller && (
                <span className="rounded-full bg-[#B86B78] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                  Terlaris
                </span>
              )}
              {product.isNewArrival && (
                <span className="rounded-full bg-[#3A2623] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                  Baru
                </span>
              )}
            </div>

            {/* Wishlist Heart with Pop Burst + Quick View Reveal on Hover */}
            <div className="absolute right-3 top-3 z-10 flex flex-col gap-1.5">
              <button
                type="button"
                onClick={handleWishlist}
                aria-label={`Simpan ${product.name} ke wishlist`}
                className={`ranum-btn inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                  isWished
                    ? 'border-[#B86B78] bg-[#FCF3F5] text-[#B86B78]'
                    : 'border-[#EADCD1] bg-white/92 text-[#7A655E] hover:border-[#B86B78] hover:text-[#B86B78]'
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${heartAnim ? 'ranum-heart-pop' : ''}`}
                  fill={isWished ? 'currentColor' : 'none'}
                />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setQuickViewOpen(true);
                }}
                aria-label={`Lihat cepat ${product.name}`}
                title="Quick View Produk"
                className="ranum-btn inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#EADCD1] bg-white/92 text-[#3A2623] opacity-90 transition-all hover:border-[#B86B78] hover:bg-[#FCF3F5] hover:text-[#B86B78] lg:translate-y-1 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100"
              >
                <Eye className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="p-4">
            <div className="flex items-center justify-between gap-2 text-[11px] text-[#9E727F]">
              <span className="truncate font-semibold">{product.category}</span>
              <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#3A2623] tnum">
                <Star className="h-3.5 w-3.5 fill-[#D99B43] text-[#D99B43]" />
                {product.rating.toFixed(1)}
                <span className="font-normal text-[#7A655E]">({product.reviewCount})</span>
              </span>
            </div>

            <h3
              onClick={() => navigate(`/product/${product.slug}`)}
              className="mt-1 cursor-pointer font-sans text-[15px] font-semibold leading-snug text-[#3A2623] transition-colors group-hover:text-[#B86B78]"
            >
              {product.name}
            </h3>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#7A655E]">{product.shortDesc}</p>

            {/* Interactive Shade Swatches (Make Up) OR Interactive Formula/Size Pills (Skincare) */}
            {hasSwatches ? (
              <div className="mt-3 space-y-1.5">
                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="radiogroup"
                  aria-label={`Pilih shade ${product.name}`}
                >
                  {product.variants.map((v) => {
                    const selected = v.id === activeVariant.id;
                    const outOfStock = v.stockAvailable === 0;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        aria-label={`${v.label}${outOfStock ? ' (Habis)' : ''}`}
                        title={`${v.label} · ${v.sku} · Stok ${v.stockAvailable}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectVariant(v.id);
                        }}
                        className={`relative h-5 w-5 rounded-full border transition-all duration-200 ${
                          selected
                            ? 'scale-115 border-[#3A2623] ring-2 ring-[#B86B78] ring-offset-1'
                            : 'border-black/20 hover:scale-110'
                        } ${outOfStock ? 'opacity-40' : ''}`}
                        style={{ backgroundColor: v.swatchHex }}
                      />
                    );
                  })}
                </div>
                <div className="flex items-center justify-between gap-2 text-[10.5px]">
                  <span className="truncate font-semibold text-[#B86B78]">{activeVariant.label}</span>
                  {activeVariant.undertone && (
                    <span className="shrink-0 text-[#7A655E]">{activeVariant.undertone}</span>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-3 space-y-1.5">
                <div className="flex flex-wrap gap-1" role="radiogroup" aria-label={`Pilih varian ${product.name}`}>
                  {product.variants.slice(0, 3).map((v) => {
                    const selected = v.id === activeVariant.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectVariant(v.id);
                        }}
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                          selected
                            ? 'border-[#B86B78] bg-[#FCF3F5] text-[#B86B78]'
                            : 'border-[#EADCD1] bg-[#FBF7F2] text-[#7A655E] hover:border-[#B86B78]'
                        }`}
                      >
                        {v.label.split('(')[0].trim()}
                      </button>
                    );
                  })}
                  {product.variants.length > 3 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setQuickViewOpen(true);
                      }}
                      className="rounded-full bg-[#F5DCE0]/70 px-2 py-0.5 text-[10px] font-bold text-[#9B515F]"
                    >
                      +{product.variants.length - 3}
                    </button>
                  )}
                </div>
                <div className="truncate text-[10.5px] text-[#7A655E]">
                  Varian: <strong className="text-[#3A2623]">{activeVariant.label}</strong>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-[#F3E9E1] px-4 py-3">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="tnum text-[15px] font-bold text-[#3A2623]">{formatIDR(activeVariant.price)}</span>
              {activeVariant.compareAtPrice && (
                <span className="tnum text-[10.5px] text-[#9A857E] line-through">
                  {formatIDR(activeVariant.compareAtPrice)}
                </span>
              )}
            </div>
            <div className="text-[10.5px] text-[#7A655E]">
              {activeVariant.stockAvailable > 10 ? (
                <span className="text-[#1F6B43]">Stok {activeVariant.stockAvailable} pcs</span>
              ) : activeVariant.stockAvailable > 0 ? (
                <span className="text-[#9A5B13]">Sisa {activeVariant.stockAvailable} pcs</span>
              ) : totalStock > 0 ? (
                <span className="text-[#9A5B13]">Varian ini habis</span>
              ) : (
                <span className="text-[#A32A38]">Stok habis</span>
              )}
            </div>
          </div>
          <button
            type="button"
            disabled={activeVariant.stockAvailable === 0}
            onClick={handleAdd}
            className={`ranum-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45 ${
              justAdded ? 'bg-[#1F6B43]' : 'bg-[#B86B78] hover:bg-[#9B515F]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" /> Masuk Tas
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" /> + Tas
              </>
            )}
          </button>
        </div>
      </article>

      {/* Product Quick View Modal with smooth opening & closing animations (Section 3.1 & 3.3) */}
      <ModalDialog
        open={quickViewOpen}
        onClose={() => setQuickViewOpen(false)}
        title={product.name}
        subtitle={`${product.storeLine === 'skincare' ? 'Skincare' : `Make Up · ${product.makeupGroup}`} · ${product.category} · BPOM ${product.bpomCode}`}
        maxWidthClass="w-[min(94vw,760px)]"
      >
        <div className="grid gap-6 sm:grid-cols-12">
          <div className="ranum-packshot-stage relative overflow-hidden rounded-2xl border border-[#EADCD1] bg-[#FBF7F2] p-4 sm:col-span-5">
            {activeVariant.swatchHex && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-8 left-1/2 h-28 w-40 -translate-x-1/2 rounded-full opacity-30 blur-2xl"
                style={{ backgroundColor: activeVariant.swatchHex }}
              />
            )}
            <img
              key={`qv-${swapTick}`}
              src={displayImage}
              alt={product.name}
              className="ranum-variant-swap relative z-[1] mx-auto h-56 w-full object-contain"
            />
          </div>

          <div className="flex flex-col justify-between space-y-4 sm:col-span-7">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="tnum text-2xl font-bold text-[#3A2623]">{formatIDR(activeVariant.price)}</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FCF3F5] px-2.5 py-1 text-xs font-bold text-[#B86B78]">
                  <Star className="h-3.5 w-3.5 fill-[#D99B43] text-[#D99B43]" /> {product.rating.toFixed(1)}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#7A655E]">{product.description}</p>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#3A2623]">
                    Pilih {hasSwatches ? 'Shade' : 'Variasi Formula / Ukuran'}:
                  </span>
                  <span className="font-mono text-[10.5px] text-[#7A655E]">SKU: {activeVariant.sku}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => {
                    const selected = v.id === activeVariant.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => handleSelectVariant(v.id)}
                        className={`ranum-btn inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                          selected
                            ? 'border-[#B86B78] bg-[#FCF3F5] text-[#9B515F]'
                            : 'border-[#EADCD1] bg-white text-[#3A2623] hover:border-[#B86B78]'
                        }`}
                      >
                        {v.swatchHex && (
                          <span
                            className="h-4 w-4 rounded-full border border-black/15"
                            style={{ backgroundColor: v.swatchHex }}
                          />
                        )}
                        <span>{v.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 text-[10.5px]">
                {product.keyIngredients.slice(0, 4).map((ing) => (
                  <span
                    key={ing}
                    className="inline-flex items-center gap-1 rounded-full bg-[#FBF7F2] px-2.5 py-1 font-medium text-[#7A655E]"
                  >
                    <Sparkles className="h-3 w-3 text-[#B86B78]" /> {ing}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 border-t border-[#F3E9E1] pt-3">
              <button
                type="button"
                disabled={activeVariant.stockAvailable === 0}
                onClick={() => handleAdd()}
                className="ranum-btn inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#B86B78] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#9B515F] disabled:opacity-45"
              >
                <ShoppingBag className="h-4 w-4" />
                {justAdded ? 'Berhasil Masuk Tas ✓' : `Tambah ke Tas (${activeVariant.label})`}
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuickViewOpen(false);
                  navigate(`/product/${product.slug}`);
                }}
                className="ranum-btn rounded-full border border-[#EADCD1] bg-white px-4 py-2.5 text-xs font-semibold text-[#3A2623] hover:border-[#B86B78] hover:text-[#B86B78]"
              >
                Detail Lengkap &rarr;
              </button>
            </div>
          </div>
        </div>
      </ModalDialog>
    </>
  );
};
