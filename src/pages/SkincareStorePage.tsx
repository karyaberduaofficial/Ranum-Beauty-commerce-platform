import React, { useMemo, useState } from 'react';
import { Filter, RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react';
import { SKINCARE_CATEGORIES, SKIN_CONCERNS } from '../data/seedData';
import { useRanum } from '../context/RanumStore';
import type { SkinConcern, SkinType } from '../types';
import { ProductCard } from '../components/ProductCard';
import { BundleShowcaseCard } from '../components/BundleShowcaseCard';
import {
  AnimatedHeading,
  BotanicalDivider,
  CharacterReveal,
  ImageClipReveal,
  Reveal,
  SlideDrawer,
} from '../components/MotionPrimitives';
import { formatIDR } from '../utils/format';

const SKIN_TYPES: SkinType[] = ['Oily', 'Dry', 'Combination', 'Normal', 'Sensitive'];
const KEY_INGREDIENTS = ['Ceramide', 'Niacinamide', 'Centella Asiatica', 'Hyaluronic Acid', 'Colloidal Oat', 'PHA', 'Salicylic Acid', 'Peptide'];

export const SkincareStorePage: React.FC = () => {
  const { products, skincareSets, navigate } = useRanum();

  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [selectedConcerns, setSelectedConcerns] = useState<SkinConcern[]>([]);
  const [selectedSkinTypes, setSelectedSkinTypes] = useState<SkinType[]>([]);
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(350000);
  const [minRating, setMinRating] = useState<number>(0);
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'popular' | 'newest' | 'price_asc' | 'price_desc' | 'rating'>('popular');
  const [mobileFilterOpen, setMobileFilterOpen] = useState<boolean>(false);
  const [showAllBundles, setShowAllBundles] = useState<boolean>(false);

  const skincareProducts = useMemo(
    () => products.filter((p) => p.published && p.storeLine === 'skincare'),
    [products]
  );

  const toggleItem = <T,>(arr: T[], val: T, setter: React.Dispatch<React.SetStateAction<T[]>>) => {
    setter(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]);
  };

  const resetFilters = () => {
    setSelectedCategory('Semua');
    setSelectedConcerns([]);
    setSelectedSkinTypes([]);
    setSelectedIngredients([]);
    setMaxPrice(350000);
    setMinRating(0);
    setOnlyAvailable(false);
  };

  const filtered = useMemo(() => {
    let list = skincareProducts.filter((p) => {
      if (selectedCategory !== 'Semua' && p.category !== selectedCategory) return false;
      if (selectedConcerns.length > 0 && !selectedConcerns.some((c) => p.skinConcerns.includes(c))) return false;
      if (selectedSkinTypes.length > 0 && !selectedSkinTypes.some((s) => p.skinTypes.includes(s))) return false;
      if (
        selectedIngredients.length > 0 &&
        !selectedIngredients.some((ing) =>
          p.keyIngredients.some((k) => k.toLowerCase().includes(ing.toLowerCase()))
        )
      ) {
        return false;
      }
      if (p.variants[0].price > maxPrice) return false;
      if (p.rating < minRating) return false;
      if (onlyAvailable && p.variants.reduce((a, v) => a + v.stockAvailable, 0) === 0) return false;
      return true;
    });

    list = [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return a.variants[0].price - b.variants[0].price;
      if (sortBy === 'price_desc') return b.variants[0].price - a.variants[0].price;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'newest') return Number(Boolean(b.isNewArrival)) - Number(Boolean(a.isNewArrival));
      return b.reviewCount - a.reviewCount;
    });
    return list;
  }, [
    skincareProducts,
    selectedCategory,
    selectedConcerns,
    selectedSkinTypes,
    selectedIngredients,
    maxPrice,
    minRating,
    onlyAvailable,
    sortBy,
  ]);

  const skincareBundles = useMemo(
    () => skincareSets.filter((b) => b.active && b.bundleLine === 'skincare'),
    [skincareSets]
  );
  const visibleSkincareBundles = showAllBundles ? skincareBundles : skincareBundles.slice(0, 6);

  const featuredSkincare = filtered[0];
  const restSkincare = selectedCategory === 'Semua' && filtered.length > 3 ? filtered.slice(1) : filtered;

  const filterPanelBody = (
    <div className="space-y-5 text-xs">
      <div className="flex items-center justify-between border-b border-[#F3E9E1] pb-3">
        <span className="inline-flex items-center gap-1.5 font-bold text-[#3A2623]">
          <Filter className="h-3.5 w-3.5 text-[#B86B78]" /> Filter Skincare
        </span>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 font-semibold text-[#B86B78] hover:underline"
        >
          <RotateCcw className="h-3 w-3" /> Reset Filter
        </button>
      </div>

      <div>
        <div className="mb-2 font-bold text-[#3A2623]">Jenis Kulit (Skin Type)</div>
        <div className="space-y-0.5">
          {SKIN_TYPES.map((st) => (
            <label key={st} className="flex min-h-[36px] cursor-pointer items-center gap-2.5 text-[#7A655E] hover:text-[#3A2623]">
              <input
                type="checkbox"
                checked={selectedSkinTypes.includes(st)}
                onChange={() => toggleItem(selectedSkinTypes, st, setSelectedSkinTypes)}
                className="ranum-checkbox"
              />
              <span>{st}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2 font-bold text-[#3A2623]">Key Ingredients</div>
        <div className="space-y-0.5">
          {KEY_INGREDIENTS.map((ing) => (
            <label key={ing} className="flex min-h-[34px] cursor-pointer items-center gap-2.5 text-[#7A655E] hover:text-[#3A2623]">
              <input
                type="checkbox"
                checked={selectedIngredients.includes(ing)}
                onChange={() => toggleItem(selectedIngredients, ing, setSelectedIngredients)}
                className="ranum-checkbox"
              />
              <span>{ing}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between font-bold text-[#3A2623]">
          <span>Harga Maksimal</span>
          <span className="tnum text-[#B86B78]">{formatIDR(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={95000}
          max={350000}
          step={10000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#B86B78]"
        />
      </div>

      <div>
        <div className="mb-2 font-bold text-[#3A2623]">Rating Minimal</div>
        <div className="flex gap-2">
          {[0, 4.5, 4.8].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setMinRating(r)}
              className={`rounded-lg border px-2.5 py-1.5 font-semibold transition-colors ${
                minRating === r
                  ? 'border-[#B86B78] bg-[#FCF3F5] text-[#B86B78]'
                  : 'border-[#EADCD1] bg-white text-[#7A655E]'
              }`}
            >
              {r === 0 ? 'Semua' : `★ ${r}+`}
            </button>
          ))}
        </div>
      </div>

      <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border border-[#F3E9E1] bg-[#FBF7F2] px-3 py-2">
        <span className="font-semibold text-[#3A2623]">Hanya Stok Tersedia</span>
        <input
          type="checkbox"
          checked={onlyAvailable}
          onChange={(e) => setOnlyAvailable(e.target.checked)}
          className="ranum-checkbox"
        />
      </label>
    </div>
  );

  return (
    <div className="ranum-container space-y-9 py-8">
      {/* Split-Screen Organic Editorial Skincare Header Banner */}
      <section className="ranum-ambient-gradient relative grid items-center gap-7 overflow-hidden rounded-[34px] border border-[#EADCD1] bg-gradient-to-br from-[#FFFDFB] via-[#FBF1F3] to-[#EFE1D4] p-6 sm:p-10 lg:grid-cols-12">
        <div
          aria-hidden="true"
          className="ranum-organic-blob pointer-events-none absolute -right-16 -top-16 h-64 w-64 bg-[#F5DCE0]/45 blur-2xl"
        />
        <div className="relative z-[1] space-y-4 lg:col-span-7">
          <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9E727F]">
            <CharacterReveal text="TOKO KHUSUS SKINCARE · 10 KATEGORI · 31 VARIASI" />
          </div>
          <AnimatedHeading
            as="h1"
            text="Perawatan Kulit Lembut dengan Komposisi Transparan"
            className="font-editorial text-4xl font-semibold leading-tight text-[#3A2623] sm:text-5xl"
          />
          <p className="max-w-2xl text-xs leading-relaxed text-[#7A655E] sm:text-sm">
            Seluruh 10 kategori skincare hadir dalam kemasan resmi RANUM—lengkap dengan pilihan formula/ukuran, daftar INCI terbuka, manfaat bahan aktif, cara penggunaan, dan nomor BPOM.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => navigate('/beauty-guide')}
              className="ranum-btn ranum-btn-sheen inline-flex items-center gap-1.5 rounded-full bg-[#B86B78] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#9B515F]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Skin Type Quiz &amp; Routine Builder
            </button>
            <button
              type="button"
              onClick={() => navigate('/makeup')}
              className="ranum-btn rounded-full border border-[#DFC8B2] bg-white px-5 py-2.5 text-xs font-semibold text-[#3A2623] hover:border-[#B86B78]"
            >
              Pindah ke Toko Make Up &rarr;
            </button>
          </div>
        </div>
        <div className="relative z-[1] flex justify-center lg:col-span-5 lg:justify-end">
          <ImageClipReveal className="w-full max-w-[380px] overflow-hidden rounded-[22px] border-2 border-white bg-[#FBF7F2] shadow-md">
            <img
              src="/images/banner-skincare.webp"
              alt="Koleksi Skincare RANUM HD"
              className="aspect-[16/10] w-full object-cover"
            />
          </ImageClipReveal>
        </div>
      </section>

      {/* 10 Mandatory Skincare Category Pills */}
      <div className="flex flex-wrap gap-2">
        {['Semua', ...SKINCARE_CATEGORIES].map((cat) => {
          const active = selectedCategory === cat;
          const cnt = cat === 'Semua' ? skincareProducts.length : skincareProducts.filter((p) => p.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'border-[#3A2623] bg-[#3A2623] text-[#FBF7F2]'
                  : 'border-[#EADCD1] bg-white text-[#7A655E] hover:border-[#B86B78]'
              }`}
            >
              <span>{cat}</span>
              <span className={`tnum text-[10px] ${active ? 'text-[#DFC8B2]' : 'text-[#8E827B]'}`}>({cnt})</span>
            </button>
          );
        })}
      </div>

      {/* Skin Concern Finder Strip */}
      <Reveal variant="fade">
        <section className="rounded-[24px] border border-[#EADCD1] bg-gradient-to-r from-[#FCF3F5]/60 to-[#EFE5D8]/75 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#3A2623]">
                Skin Concern Finder &mdash; Saring Berdasarkan Kebutuhan Kulit
              </h2>
              <p className="text-xs text-[#7A655E]">
                Pilih satu atau beberapa kebutuhan kulit untuk menemukan formula pendukung yang sesuai (edukasi kosmetik, bukan diagnosis medis).
              </p>
            </div>
            {selectedConcerns.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedConcerns([])}
                className="text-xs font-semibold text-[#B86B78] underline"
              >
                Hapus Pilihan ({selectedConcerns.length})
              </button>
            )}
          </div>
          <div className="mt-3.5 flex flex-wrap gap-2">
            {SKIN_CONCERNS.map((concern) => {
              const active = selectedConcerns.includes(concern);
              return (
                <button
                  key={concern}
                  type="button"
                  onClick={() => toggleItem(selectedConcerns, concern, setSelectedConcerns)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#B86B78] bg-[#B86B78] text-white'
                      : 'border-[#DFC8B2] bg-white text-[#3A2623] hover:border-[#B86B78]'
                  }`}
                >
                  {active ? '✓ ' : ''}
                  {concern}
                </button>
              );
            })}
          </div>
          {selectedConcerns.length > 0 && (
            <div className="mt-3 rounded-xl border border-[#DFC8B2] bg-white/90 px-4 py-2.5 text-xs text-[#7A655E]">
              <strong>Alasan Rekomendasi:</strong> Menampilkan produk dengan atribut kecocokan untuk{' '}
              <strong className="text-[#B86B78]">{selectedConcerns.join(', ')}</strong> berdasarkan data key ingredients dan petunjuk pemakaian resmi RANUM.
            </div>
          )}
        </section>
      </Reveal>

      {/* Main Split: Desktop Sidebar Filter + Catalog Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <aside className="hidden rounded-[24px] border border-[#EADCD1] bg-white p-5 lg:sticky lg:top-24 lg:col-span-3 lg:block lg:self-start">
          {filterPanelBody}
        </aside>

        <div className="space-y-5 lg:col-span-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFC8B2] bg-white px-3.5 py-2 text-xs font-semibold text-[#3A2623] lg:hidden"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#B86B78]" /> Filter
              </button>
              <span className="text-xs font-medium text-[#7A655E]">
                Menampilkan <strong className="text-[#3A2623]">{filtered.length}</strong> dari {skincareProducts.length} produk skincare
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <label htmlFor="skincare-sort" className="text-[#7A655E]">
                Urutkan:
              </label>
              <select
                id="skincare-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="rounded-xl border border-[#EADCD1] bg-white px-3 py-1.5 font-semibold text-[#3A2623] outline-none"
              >
                <option value="popular">Terlaris</option>
                <option value="newest">Terbaru</option>
                <option value="price_asc">Harga Terendah</option>
                <option value="price_desc">Harga Tertinggi</option>
                <option value="rating">Rating Tertinggi</option>
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-[#EADCD1] bg-white p-10 text-center">
              <p className="font-editorial text-2xl font-semibold text-[#3A2623]">
                Tidak ada produk yang cocok dengan kombinasi filter ini.
              </p>
              <p className="mt-1 text-xs text-[#7A655E]">Coba longgarkan filter atau reset semua pilihan.</p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-full bg-[#B86B78] px-5 py-2.5 text-xs font-semibold text-white"
              >
                Reset Semua Filter
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Editorial Wide Spotlight for First Product on Full Catalog View (breaks grid monotony!) */}
              {selectedCategory === 'Semua' && filtered.length > 3 && featuredSkincare && (
                <Reveal variant="mask">
                  <div className="grid items-center gap-6 rounded-[30px] border border-[#E5C5CC] bg-gradient-to-r from-[#FFFDFB] via-[#FCF3F5]/75 to-[#F6ECE3] p-5 sm:grid-cols-12 sm:p-6">
                    <div
                      onClick={() => navigate(`/product/${featuredSkincare.slug}`)}
                      className="ranum-packshot-stage mx-auto aspect-square w-full max-w-[280px] cursor-pointer overflow-hidden rounded-2xl border border-[#F3E9E1] sm:col-span-5"
                    >
                      <img
                        src={featuredSkincare.images[0]}
                        alt={featuredSkincare.name}
                        className="h-full w-full object-contain transition-transform duration-500 hover:scale-105"
                      />
                    </div>
                    <div className="space-y-2.5 sm:col-span-7">
                      <span className="inline-block rounded-full bg-[#B86B78] px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                        Editor&apos;s Skincare Spotlight &middot; {featuredSkincare.variants.length} Variasi
                      </span>
                      <h3
                        onClick={() => navigate(`/product/${featuredSkincare.slug}`)}
                        className="cursor-pointer font-editorial text-3xl font-semibold text-[#3A2623] hover:text-[#B86B78]"
                      >
                        {featuredSkincare.name}
                      </h3>
                      <p className="text-xs leading-relaxed text-[#7A655E]">{featuredSkincare.description}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {featuredSkincare.variants.map((v) => (
                          <span
                            key={v.id}
                            className="rounded-full border border-[#EADCD1] bg-white px-2.5 py-0.5 text-[10.5px] font-semibold text-[#9B515F]"
                          >
                            {v.label}
                          </span>
                        ))}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                        <span className="tnum text-xl font-bold text-[#3A2623]">
                          Mulai {formatIDR(featuredSkincare.variants[0].price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => navigate(`/product/${featuredSkincare.slug}`)}
                          className="ranum-btn ranum-btn-sheen rounded-full bg-[#3A2623] px-5 py-2 text-xs font-semibold text-white hover:bg-[#B86B78]"
                        >
                          Pilih Formula &amp; Ukuran &rarr;
                        </button>
                      </div>
                    </div>
                  </div>
                </Reveal>
              )}

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {restSkincare.map((prod, idx) => (
                  <Reveal key={prod.id} delayMs={Math.min(idx, 5) * 55}>
                    <ProductCard product={prod} />
                  </Reveal>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <BotanicalDivider label={`${skincareBundles.length} Paket Bundle Skincare Berdasarkan Kebutuhan Kulit`} />

      {/* Skincare Curated Bundle Boutique (10 Purposeful Bundles) */}
      <Reveal variant="fade">
        <section className="rounded-[28px] border border-[#EADCD1] bg-gradient-to-t from-[#F7E5EA]/70 via-[#FCF5F7]/85 to-[#FFFDFB] p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B86B78]">
                10 Curated Skincare Bundles &middot; Stok Otomatis FEFO
              </div>
              <h2 className="font-editorial text-3xl font-semibold text-[#3A2623] sm:text-4xl">
                Paket Bundle Skincare Sesuai Kebutuhan Kulit
              </h2>
            </div>
            <span className="text-xs text-[#7A655E]">
              Acne Care, Oily, Dry Hydration, Sensitive, Brightening, Morning &amp; Night hingga Complete Routine
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visibleSkincareBundles.map((bundle) => (
              <BundleShowcaseCard key={bundle.id} bundle={bundle} />
            ))}
          </div>

          {skincareBundles.length > 6 && (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAllBundles((s) => !s)}
                className="ranum-btn rounded-full border border-[#B86B78] bg-white px-6 py-2.5 text-xs font-semibold text-[#B86B78] hover:bg-[#B86B78] hover:text-white"
              >
                {showAllBundles
                  ? 'Tampilkan Lebih Ringkas (6 Paket)'
                  : `Lihat Selengkapnya (${skincareBundles.length} Paket Skincare)`}
              </button>
            </div>
          )}
        </section>
      </Reveal>

      {/* Mobile Slide-Over Filter Drawer (Section 4.A Opening/Closing Animation) */}
      <SlideDrawer
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title="Filter Toko Skincare"
        subtitle="Kombinasikan jenis kulit, bahan aktif, dan rentang harga"
      >
        {filterPanelBody}
        <button
          type="button"
          onClick={() => setMobileFilterOpen(false)}
          className="ranum-btn ranum-btn-sheen mt-6 w-full rounded-full bg-[#B86B78] py-3 text-xs font-semibold text-white"
        >
          Terapkan ({filtered.length} Produk)
        </button>
      </SlideDrawer>
    </div>
  );
};
