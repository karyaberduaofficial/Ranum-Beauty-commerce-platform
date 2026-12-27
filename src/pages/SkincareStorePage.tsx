import React, { useMemo, useState } from 'react';
import { Filter, RotateCcw, ShoppingBag, SlidersHorizontal, Sparkles } from 'lucide-react';
import { SKINCARE_CATEGORIES, SKIN_CONCERNS } from '../data/seedData';
import { useRanum } from '../context/RanumStore';
import type { SkinConcern, SkinType } from '../types';
import { ProductCard } from '../components/ProductCard';
import { ModalDialog } from '../components/ModalDialog';
import { BotanicalDivider, Reveal } from '../components/MotionPrimitives';
import { formatIDR } from '../utils/format';

const SKIN_TYPES: SkinType[] = ['Oily', 'Dry', 'Combination', 'Normal', 'Sensitive'];
const KEY_INGREDIENTS = ['Ceramide', 'Niacinamide', 'Centella Asiatica', 'Hyaluronic Acid', 'Colloidal Oat', 'PHA', 'Salicylic Acid', 'Peptide'];

export const SkincareStorePage: React.FC = () => {
  const { products, skincareSets, addToCart, navigate, pushToast } = useRanum();

  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [selectedConcerns, setSelectedConcerns] = useState<SkinConcern[]>([]);
  const [selectedSkinTypes, setSelectedSkinTypes] = useState<SkinType[]>([]);
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(350000);
  const [minRating, setMinRating] = useState<number>(0);
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'popular' | 'newest' | 'price_asc' | 'price_desc' | 'rating'>('popular');
  const [mobileFilterOpen, setMobileFilterOpen] = useState<boolean>(false);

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

  const addSetToCart = (productIds: string[], setName: string) => {
    productIds.forEach((pid) => {
      const prod = products.find((p) => p.id === pid);
      if (prod && prod.variants[0]) {
        addToCart(prod.id, prod.variants[0].id, 1);
      }
    });
    pushToast('success', `Seluruh isi paket ${setName} ditambahkan ke tas belanja.`);
  };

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
      {/* Split-Screen Editorial Skincare Header Banner */}
      <section className="ranum-ambient-gradient grid items-center gap-6 overflow-hidden rounded-[28px] border border-[#EADCD1] bg-gradient-to-br from-[#FBF8F3] via-[#F4ECE3] to-[#ECE0D1] p-6 sm:p-9 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9E727F]">
            Toko Khusus Skincare &middot; 10 Kategori Wajib RANUM
          </div>
          <h1 className="font-editorial text-4xl font-semibold leading-tight text-[#3A2623] sm:text-5xl">
            Perawatan Kulit Lembut dengan Komposisi Transparan
          </h1>
          <p className="max-w-2xl text-xs leading-relaxed text-[#7A655E] sm:text-sm">
            Seluruh 10 kategori skincare hadir dalam kemasan resmi RANUM—lengkap dengan daftar INCI, manfaat bahan aktif, kecocokan jenis kulit, cara penggunaan, dan nomor BPOM.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => navigate('/beauty-guide')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#B86B78] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#9B515F]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Skin Type Quiz &amp; Routine Builder
            </button>
            <button
              type="button"
              onClick={() => navigate('/makeup')}
              className="rounded-full border border-[#DFC8B2] bg-white px-5 py-2.5 text-xs font-semibold text-[#3A2623] hover:border-[#B86B78]"
            >
              Pindah ke Toko Make Up &rarr;
            </button>
          </div>
        </div>
        <div className="hidden justify-end lg:col-span-4 lg:flex">
          <div className="overflow-hidden rounded-t-[130px] rounded-b-2xl border-2 border-white bg-[#FBF7F2] shadow-sm">
            <img
              src="/images/banner-skincare.webp"
              alt="Koleksi Skincare RANUM"
              className="h-56 w-72 object-cover"
            />
          </div>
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
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((prod, idx) => (
                <Reveal key={prod.id} delayMs={Math.min(idx, 5) * 55}>
                  <ProductCard product={prod} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </div>

      <BotanicalDivider label="Bundel Hemat Terkurasi" />

      {/* Skincare Sets Section */}
      <Reveal variant="fade">
        <section className="rounded-[28px] border border-[#EADCD1] bg-gradient-to-br from-[#F4ECE3] to-[#E8DCCE]/70 p-6 sm:p-8">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9E727F]">Bundel Terkurasi</div>
              <h2 className="font-editorial text-3xl font-semibold text-[#3A2623]">Skincare Sets &mdash; Paket Hemat</h2>
            </div>
            <span className="text-xs text-[#7A655E]">Harga, isi, dan panduan pemakaian terverifikasi RANUM</span>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            {skincareSets.map((set) => (
              <div key={set.id} className="ranum-hover-card flex flex-col justify-between rounded-2xl border border-[#EADCD1] bg-white p-4">
                <div>
                  <div className="relative overflow-hidden rounded-t-[60px] rounded-b-xl bg-[#FBF7F2]">
                    <img src={set.image} alt={set.name} loading="lazy" className="h-32 w-full object-cover" />
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-[#B86B78] px-2.5 py-0.5 text-[10px] font-bold text-white">
                      Hemat {set.savePercent}%
                    </span>
                  </div>
                  <h3 className="mt-3 font-sans text-sm font-bold text-[#3A2623]">{set.name}</h3>
                  <p className="mt-0.5 text-[11px] font-medium text-[#B86B78]">{set.subtitle}</p>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#7A655E]">{set.description}</p>
                </div>
                <div className="mt-4 border-t border-[#F3E9E1] pt-3">
                  <div className="flex items-baseline gap-2">
                    <span className="tnum text-sm font-bold text-[#3A2623]">{formatIDR(set.bundlePrice)}</span>
                    <span className="tnum text-[11px] text-[#8E827B] line-through">{formatIDR(set.normalPrice)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => addSetToCart(set.productIds, set.name)}
                    className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#B86B78] px-3 py-2 text-xs font-semibold text-white hover:bg-[#9B515F]"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" /> Tambah Paket
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {/* Mobile Filter Dialog */}
      <ModalDialog
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title="Filter Toko Skincare"
        subtitle="Kombinasikan jenis kulit, bahan aktif, dan rentang harga"
      >
        {filterPanelBody}
        <button
          type="button"
          onClick={() => setMobileFilterOpen(false)}
          className="mt-5 w-full rounded-xl bg-[#B86B78] py-2.5 text-xs font-semibold text-white"
        >
          Terapkan ({filtered.length} Produk)
        </button>
      </ModalDialog>
    </div>
  );
};
