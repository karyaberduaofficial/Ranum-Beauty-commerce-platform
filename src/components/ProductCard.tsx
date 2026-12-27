import React from 'react';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import type { Product } from '../types';
import { useRanum } from '../context/RanumStore';
import { formatIDR } from '../utils/format';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, compact = false }) => {
  const { navigate, wishlist, toggleWishlist, addToCart } = useRanum();
  const isWished = wishlist.includes(product.id);
  const defaultVariant = product.variants.find((v) => v.active && v.stockAvailable > 0) ?? product.variants[0];
  const totalStock = product.variants.reduce((acc, v) => acc + v.stockAvailable, 0);

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E5D9CC] bg-white transition-colors hover:border-[#B99A83]">
      <div>
        <div
          onClick={() => navigate(`/product/${product.slug}`)}
          className="relative cursor-pointer overflow-hidden bg-white"
        >
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className={`w-full object-contain p-5 transition-transform duration-300 group-hover:scale-[1.03] ${
              compact ? 'h-48' : 'h-60'
            }`}
          />
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-[#F8F4EE]/95 px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-[#765747]">
              {product.storeLine === 'skincare' ? 'Skincare' : 'Make Up'}
            </span>
            {product.isBestSeller && (
              <span className="rounded-full bg-[#743E49] px-2.5 py-0.5 text-[10.5px] font-semibold text-white">
                Terlaris
              </span>
            )}
            {product.isNewArrival && (
              <span className="rounded-full bg-[#302A28] px-2.5 py-0.5 text-[10.5px] font-semibold text-white">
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
            <span className="font-medium">{product.category}</span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#302A28] tnum">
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

          {/* Shade swatch preview for Make Up products */}
          {product.variants.some((v) => v.swatchHex) && (
            <div className="mt-2.5 flex items-center gap-1.5">
              {product.variants.slice(0, 6).map((v) => (
                <span
                  key={v.id}
                  title={`${v.label} (Stok: ${v.stockAvailable})`}
                  className="h-4 w-4 rounded-full border border-black/15"
                  style={{ backgroundColor: v.swatchHex }}
                />
              ))}
              <span className="text-[11px] text-[#6E635E]">{product.variants.length} shade</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[#F1EAE1] px-4 py-3">
        <div>
          <div className="tnum text-[15px] font-bold text-[#302A28]">{formatIDR(defaultVariant.price)}</div>
          <div className="text-[10.5px] text-[#6E635E]">
            {totalStock > 10 ? (
              <span className="text-[#1F6B43]">Tersedia ({totalStock})</span>
            ) : totalStock > 0 ? (
              <span className="text-[#9A5B13]">Stok terbatas ({totalStock})</span>
            ) : (
              <span className="text-[#A32A38]">Stok habis</span>
            )}
          </div>
        </div>
        <button
          type="button"
          disabled={totalStock === 0}
          onClick={() => addToCart(product.id, defaultVariant.id, 1)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#743E49] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#5C2E38] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          + Tas
        </button>
      </div>
    </article>
  );
};
