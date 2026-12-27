import React, { useState } from 'react';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import type { Product } from '../types';
import { useRanum } from '../context/RanumStore';
import { formatIDR } from '../utils/format';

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

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? initialVariant;
  const hasSwatches = product.variants.some((v) => Boolean(v.swatchHex));
  const totalStock = product.variants.reduce((acc, v) => acc + v.stockAvailable, 0);

  return (
    <article
      className={`ranum-hover-card group flex flex-col justify-between overflow-hidden rounded-[22px] border border-[#E5D9CC] bg-white ${
        featured ? 'ring-1 ring-[#C78A93]/35' : ''
      }`}
    >
      <div>
        <div
          onClick={() => navigate(`/product/${product.slug}`)}
          className="relative cursor-pointer overflow-hidden bg-[#FAF6F0]"
        >
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className={`w-full object-contain p-3 transition-transform duration-500 ease-out group-hover:scale-[1.045] ${
              featured ? 'h-72 sm:h-80' : compact ? 'h-48' : 'h-60'
            }`}
          />
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            <span className="rounded-full border border-[#E5D9CC]/80 bg-white/92 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#765747]">
              {product.storeLine === 'skincare' ? 'Skincare' : product.makeupGroup ?? 'Make Up'}
            </span>
            {product.isBestSeller && (
              <span className="rounded-full bg-[#743E49] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                Terlaris
              </span>
            )}
            {product.isNewArrival && (
              <span className="rounded-full bg-[#302A28] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                Baru
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            aria-label={`Simpan ${product.name} ke wishlist`}
            className={`absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
              isWished
                ? 'border-[#743E49] bg-[#F4EAEC] text-[#743E49]'
                : 'border-[#E5D9CC] bg-white/90 text-[#6E635E] hover:text-[#743E49]'
            }`}
          >
            <Heart className="h-4 w-4" fill={isWished ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="p-4">
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#765747]">
            <span className="truncate font-semibold">{product.category}</span>
            <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#302A28] tnum">
              <Star className="h-3.5 w-3.5 fill-[#D99B43] text-[#D99B43]" />
              {product.rating.toFixed(1)}
              <span className="font-normal text-[#6E635E]">({product.reviewCount})</span>
            </span>
          </div>

          <h3
            onClick={() => navigate(`/product/${product.slug}`)}
            className="mt-1 cursor-pointer font-sans text-[15px] font-semibold leading-snug text-[#302A28] transition-colors group-hover:text-[#743E49]"
          >
            {product.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#6E635E]">{product.shortDesc}</p>

          {/* Interactive Clickable Shade Swatches for Make Up products */}
          {hasSwatches ? (
            <div className="mt-3 space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5" role="radiogroup" aria-label={`Pilih shade ${product.name}`}>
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
                        setSelectedVariantId(v.id);
                      }}
                      className={`relative h-5 w-5 rounded-full border transition-transform ${
                        selected
                          ? 'scale-110 border-[#302A28] ring-2 ring-[#743E49] ring-offset-1'
                          : 'border-black/20 hover:scale-105'
                      } ${outOfStock ? 'opacity-40' : ''}`}
                      style={{ backgroundColor: v.swatchHex }}
                    />
                  );
                })}
              </div>
              <div className="flex items-center justify-between gap-2 text-[10.5px]">
                <span className="truncate font-semibold text-[#743E49]">{activeVariant.label}</span>
                {activeVariant.undertone && (
                  <span className="shrink-0 text-[#6E635E]">{activeVariant.undertone}</span>
                )}
              </div>
            </div>
          ) : (
            <div className="mt-2.5 flex flex-wrap gap-1 text-[10.5px] text-[#765747]">
              <span className="rounded-md bg-[#FAF6F0] px-2 py-0.5 font-medium">{product.sizeLabel}</span>
              {product.keyIngredients[0] && (
                <span className="truncate rounded-md bg-[#F2E2E4]/55 px-2 py-0.5 font-medium text-[#743E49]">
                  {product.keyIngredients[0]}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[#F1EAE1] px-4 py-3">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="tnum text-[15px] font-bold text-[#302A28]">{formatIDR(activeVariant.price)}</span>
            {activeVariant.compareAtPrice && (
              <span className="tnum text-[10.5px] text-[#8E827B] line-through">
                {formatIDR(activeVariant.compareAtPrice)}
              </span>
            )}
          </div>
          <div className="text-[10.5px] text-[#6E635E]">
            {activeVariant.stockAvailable > 10 ? (
              <span className="text-[#1F6B43]">Stok {activeVariant.stockAvailable} pcs</span>
            ) : activeVariant.stockAvailable > 0 ? (
              <span className="text-[#9A5B13]">Sisa {activeVariant.stockAvailable} pcs</span>
            ) : totalStock > 0 ? (
              <span className="text-[#9A5B13]">Shade ini habis</span>
            ) : (
              <span className="text-[#A32A38]">Stok habis</span>
            )}
          </div>
        </div>
        <button
          type="button"
          disabled={activeVariant.stockAvailable === 0}
          onClick={() => addToCart(product.id, activeVariant.id, 1)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#743E49] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#5C2E38] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          + Tas
        </button>
      </div>
    </article>
  );
};
