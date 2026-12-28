import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  Filter,
  Palette,
  RotateCcw,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  ZoomIn,
} from 'lucide-react';
import { MAKEUP_CATEGORY_MAP, SWATCH_GALLERY_ITEMS } from '../data/seedData';
import { useRanum } from '../context/RanumStore';
import type { MakeupFinish, MakeupGroup, MakeupLook, SkinTone, Undertone } from '../types';
import { ProductCard } from '../components/ProductCard';
import { BundleShowcaseCard } from '../components/BundleShowcaseCard';
import { ModalDialog } from '../components/ModalDialog';
import {
  AnimatedHeading,
  BotanicalDivider,
  CharacterReveal,
  ImageClipReveal,
  LuxuryBackdropOrnament,
  Reveal,
  SlideDrawer,
  SlidingTabs,
} from '../components/MotionPrimitives';
import { formatIDR } from '../utils/format';

const SKIN_TONES: { id: SkinTone; hex: string }[] = [
  { id: 'Fair', hex: '#F5E1D3' },
  { id: 'Light', hex: '#EAD0B8' },
  { id: 'Medium', hex: '#D8AC86' },
  { id: 'Tan', hex: '#BA855C' },
  { id: 'Deep', hex: '#7D4F37' },
];

const GROUP_META: { id: MakeupGroup; label: string; desc: string }[] = [
  { id: 'Face', label: 'Face Makeup', desc: 'Primer, Foundation, Cushion, Concealer, Powder, Blush, Contour...' },
  { id: 'Eyes', label: 'Eye Makeup', desc: 'Eyeshadow, Eyeliner, Mascara, Brow Pencil, Gel, Lashes...' },
  { id: 'Lips', label: 'Lip Makeup', desc: 'Lipstick, Lip Tint, Lip Gloss, Lip Cream, Lip Liner, Lip Balm' },
];

const SHADE_FAMILIES: { id: string; label: string; dot: string; keywords: string[] }[] = [
  { id: 'nude', label: 'Nude & Beige', dot: '#D9B18E', keywords: ['nude', 'beige', 'ivory', 'sand', 'vanilla', 'honey', 'caramel', 'porcelain', 'buff', 'taupe', 'champagne'] },
  { id: 'rose', label: 'Rose & Pink', dot: '#C97B84', keywords: ['rose', 'pink', 'petal', 'mauve', 'blush', 'peony', 'berry', 'plum', 'fig', 'dusty'] },
  { id: 'coral', label: 'Peach & Coral', dot: '#DC8D78', keywords: ['peach', 'coral', 'apricot', 'nectar', 'terracotta', 'amber', 'bronze', 'sun'] },
  { id: 'red', label: 'Red & Wine', dot: '#983546', keywords: ['red', 'crimson', 'ruby', 'garnet', 'cherry', 'velvet'] },
  { id: 'dark', label: 'Brown & Espresso', dot: '#4A362C', keywords: ['brown', 'espresso', 'cocoa', 'choco', 'ash', 'ebony', 'black', 'noir', 'charcoal'] },
];

export const MakeupStorePage: React.FC = () => {
  const { products, skincareSets, makeupLooks, addToCart, navigate, pushToast } = useRanum();

  const makeupBundles = useMemo(
    () =>
      skincareSets.filter(
        (b) =>
          b.active &&
          (b.bundleCategory === 'Makeup Essentials' ||
            b.bundleCategory === 'Daily Beauty' ||
            b.bundleCategory === 'Special Edition')
      ),
    [skincareSets]
  );

  // Strict Multi-Select Checkbox Category Filters (Section 7)
  const [selectedGroups, setSelectedGroups] = useState<MakeupGroup[]>([]);
  const [selectedSubCats, setSelectedSubCats] = useState<string[]>([]);
  const [selectedUndertones, setSelectedUndertones] = useState<Undertone[]>([]);
  const [selectedShadeFamilies, setSelectedShadeFamilies] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(300000);
  const [minRating, setMinRating] = useState<number>(0);
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'popular' | 'newest' | 'price_asc' | 'price_desc' | 'rating'>('popular');
  const [mobileFilterOpen, setMobileFilterOpen] = useState<boolean>(false);

  // Virtual Shade Finder State
  const [finderTone, setFinderTone] = useState<SkinTone>('Medium');
  const [finderUndertone, setFinderUndertone] = useState<Undertone>('Warm');
  const [finderFinish, setFinderFinish] = useState<MakeupFinish>('Natural');
  const [previousShadeNote, setPreviousShadeNote] = useState<string>('');

  // Swatch Zoom Modal State
  const [zoomSwatch, setZoomSwatch] = useState<(typeof SWATCH_GALLERY_ITEMS)[number] | null>(null);

  // Makeup Look Filter & Shop-This-Look Drawer State
  const [lookFilter, setLookFilter] = useState<string>('Semua');
  const [activeLookDetail, setActiveLookDetail] = useState<MakeupLook | null>(null);

  const makeupProducts = useMemo(
    () => products.filter((p) => p.published && p.storeLine === 'makeup'),
    [products]
  );

  // Group counts straight from real catalog data
  const groupCounts = useMemo(
    () => ({
      Face: makeupProducts.filter((p) => p.makeupGroup === 'Face').length,
      Eyes: makeupProducts.filter((p) => p.makeupGroup === 'Eyes').length,
      Lips: makeupProducts.filter((p) => p.makeupGroup === 'Lips').length,
    }),
    [makeupProducts]
  );

  const toggleGroup = (grp: MakeupGroup) => {
    setSelectedGroups((prev) => {
      const next = prev.includes(grp) ? prev.filter((x) => x !== grp) : [...prev, grp];
      // Prune subcategories that no longer belong to the selected primary groups
      if (next.length > 0) {
        const allowedSubs = new Set<string>(next.flatMap((g) => [...MAKEUP_CATEGORY_MAP[g]]));
        setSelectedSubCats((subs) => subs.filter((s) => allowedSubs.has(s)));
      }
      return next;
    });
  };

  const toggleSubCat = (cat: string) => {
    setSelectedSubCats((prev) => (prev.includes(cat) ? prev.filter((x) => x !== cat) : [...prev, cat]));
  };

  const toggleUndertone = (u: Undertone) => {
    setSelectedUndertones((prev) => (prev.includes(u) ? prev.filter((x) => x !== u) : [...prev, u]));
  };

  const toggleShadeFamily = (id: string) => {
    setSelectedShadeFamilies((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const resetAllFilters = () => {
    setSelectedGroups([]);
    setSelectedSubCats([]);
    setSelectedUndertones([]);
    setSelectedShadeFamilies([]);
    setMaxPrice(300000);
    setMinRating(0);
    setOnlyAvailable(false);
  };

  const activeFilterCount =
    selectedGroups.length +
    selectedSubCats.length +
    selectedUndertones.length +
    selectedShadeFamilies.length +
    (maxPrice < 300000 ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (onlyAvailable ? 1 : 0);

  // Strict category-isolated filtering (NEVER mixes unchosen Face/Eye/Lip categories!)
  const filteredCatalog = useMemo(() => {
    let list = makeupProducts.filter((p) => {
      // 1. Primary Category Checkbox Isolation (Face / Eyes / Lips)
      if (selectedGroups.length > 0) {
        if (!p.makeupGroup || !selectedGroups.includes(p.makeupGroup)) return false;
      }
      // 2. Subcategory Checkboxes
      if (selectedSubCats.length > 0 && !selectedSubCats.includes(p.category)) {
        return false;
      }
      // 3. Undertone Filter
      if (
        selectedUndertones.length > 0 &&
        !p.variants.some((v) => v.undertone && selectedUndertones.includes(v.undertone))
      ) {
        return false;
      }
      // 4. Shade Family Filter
      if (selectedShadeFamilies.length > 0) {
        const wantedKeywords = SHADE_FAMILIES.filter((f) => selectedShadeFamilies.includes(f.id)).flatMap(
          (f) => f.keywords
        );
        const matchesShade = p.variants.some((v) =>
          wantedKeywords.some((kw) => v.label.toLowerCase().includes(kw))
        );
        if (!matchesShade) return false;
      }
      // 5. Price, Rating & Stock
      const minVarPrice = Math.min(...p.variants.map((v) => v.price));
      if (minVarPrice > maxPrice) return false;
      if (p.rating < minRating) return false;
      if (onlyAvailable && p.variants.reduce((acc, v) => acc + v.stockAvailable, 0) === 0) return false;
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
    makeupProducts,
    selectedGroups,
    selectedSubCats,
    selectedUndertones,
    selectedShadeFamilies,
    maxPrice,
    minRating,
    onlyAvailable,
    sortBy,
  ]);

  const visibleSubcategoryGroups: MakeupGroup[] =
    selectedGroups.length > 0 ? selectedGroups : ['Face', 'Eyes', 'Lips'];

  const shadeMatches = useMemo(() => {
    const cushion = makeupProducts.find((p) => p.id === 'mk-cushion');
    const lip = makeupProducts.find((p) => p.id === 'mk-lipcream');
    const matchedCushion =
      cushion?.variants.find(
        (v) => v.skinTones?.includes(finderTone) && v.undertone === finderUndertone
      ) ??
      cushion?.variants.find((v) => v.skinTones?.includes(finderTone)) ??
      cushion?.variants[2];

    const matchedLip =
      lip?.variants.find((v) => v.undertone === finderUndertone) ?? lip?.variants[0];

    return { cushion, matchedCushion, lip, matchedLip };
  }, [makeupProducts, finderTone, finderUndertone]);

  const visibleLooks = useMemo(
    () => (lookFilter === 'Semua' ? makeupLooks : makeupLooks.filter((l) => l.category === lookFilter)),
    [makeupLooks, lookFilter]
  );

  const shopFullLook = (productIds: string[], lookTitle: string) => {
    productIds.forEach((pid) => {
      const p = products.find((x) => x.id === pid);
      const v = p?.variants.find((vr) => vr.active && vr.stockAvailable > 0) ?? p?.variants[0];
      if (p && v) addToCart(p.id, v.id, 1);
    });
    pushToast('success', `Seluruh produk pada look "${lookTitle}" ditambahkan ke tas.`);
  };

  // Modern Accessible Checkbox Filter Panel (shared between Desktop Sidebar & Mobile Drawer)
  const checkboxFilterContent = (
    <div className="space-y-5 text-xs">
      <div className="flex items-center justify-between border-b border-[#F3E9E1] pb-3">
        <span className="inline-flex items-center gap-1.5 font-bold text-[#3A2623]">
          <CheckSquare className="h-4 w-4 text-[#B86B78]" /> Filter Kategori Make Up
        </span>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={resetAllFilters}
            className="inline-flex items-center gap-1 font-semibold text-[#B86B78] hover:underline"
          >
            <RotateCcw className="h-3 w-3" /> Reset ({activeFilterCount})
          </button>
        )}
      </div>

      {/* PRIMARY CATEGORY CHECKBOXES: Face Makeup, Eye Makeup, Lip Makeup */}
      <fieldset className="space-y-1.5">
        <legend className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#9E727F]">
          Kategori Utama
        </legend>
        {GROUP_META.map((grp) => {
          const checked = selectedGroups.includes(grp.id);
          return (
            <label
              key={grp.id}
              className={`flex min-h-[44px] cursor-pointer items-center justify-between gap-2.5 rounded-xl border px-3 py-2 transition-colors ${
                checked
                  ? 'border-[#B86B78] bg-[#FCF3F5]/70 text-[#9B515F]'
                  : 'border-[#F3E9E1] bg-[#FBF7F2] text-[#3A2623] hover:border-[#C78A93]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleGroup(grp.id)}
                  className="ranum-checkbox"
                />
                <span className="font-semibold">{grp.label}</span>
              </span>
              <span
                className={`tnum rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                  checked ? 'bg-[#B86B78] text-white' : 'bg-white text-[#9E727F]'
                }`}
              >
                {groupCounts[grp.id]}
              </span>
            </label>
          );
        })}
      </fieldset>

      {/* SUBCATEGORY CHECKBOXES (dynamically scoped to selected Face / Eye / Lip groups) */}
      <div className="space-y-3 border-t border-[#F3E9E1] pt-4">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#9E727F]">
          Subkategori Produk ({selectedGroups.length > 0 ? selectedGroups.join(' + ') : '26 Kategori'})
        </div>
        <div className="max-h-60 space-y-3 overflow-y-auto pr-1">
          {visibleSubcategoryGroups.map((grp) => (
            <div key={grp}>
              <div className="mb-1 text-[10.5px] font-bold text-[#B86B78]">
                {grp === 'Face' ? 'Face Makeup (12)' : grp === 'Eyes' ? 'Eye Makeup (8)' : 'Lip Makeup (6)'}
              </div>
              <div className="space-y-0.5">
                {MAKEUP_CATEGORY_MAP[grp].map((subCat) => {
                  const checked = selectedSubCats.includes(subCat);
                  return (
                    <label
                      key={subCat}
                      className="flex min-h-[32px] cursor-pointer items-center gap-2.5 text-[#7A655E] hover:text-[#3A2623]"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSubCat(subCat)}
                        className="ranum-checkbox"
                      />
                      <span className={checked ? 'font-semibold text-[#B86B78]' : ''}>{subCat}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SHADE COLOR FAMILY FILTER */}
      <div className="space-y-2 border-t border-[#F3E9E1] pt-4">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#9E727F]">Nuansa Shade</div>
        <div className="space-y-0.5">
          {SHADE_FAMILIES.map((fam) => {
            const checked = selectedShadeFamilies.includes(fam.id);
            return (
              <label key={fam.id} className="flex min-h-[34px] cursor-pointer items-center gap-2.5 text-[#7A655E]">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleShadeFamily(fam.id)}
                  className="ranum-checkbox"
                />
                <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/20" style={{ backgroundColor: fam.dot }} />
                <span className={checked ? 'font-semibold text-[#B86B78]' : ''}>{fam.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* UNDERTONE CHECKBOXES */}
      <div className="space-y-2 border-t border-[#F3E9E1] pt-4">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#9E727F]">Undertone</div>
        <div className="flex flex-wrap gap-2">
          {(['Cool', 'Warm', 'Neutral'] as Undertone[]).map((u) => {
            const checked = selectedUndertones.includes(u);
            return (
              <label
                key={u}
                className={`inline-flex min-h-[36px] cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1 ${
                  checked ? 'border-[#B86B78] bg-[#FCF3F5] font-semibold text-[#B86B78]' : 'border-[#EADCD1] bg-white text-[#7A655E]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleUndertone(u)}
                  className="ranum-checkbox"
                />
                {u}
              </label>
            );
          })}
        </div>
      </div>

      {/* PRICE SLIDER */}
      <div className="border-t border-[#F3E9E1] pt-4">
        <div className="mb-1.5 flex items-center justify-between font-bold text-[#3A2623]">
          <span>Harga Maksimal</span>
          <span className="tnum text-[#B86B78]">{formatIDR(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={70000}
          max={300000}
          step={10000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#B86B78]"
        />
      </div>

      {/* RATING & STOCK */}
      <div className="space-y-3 border-t border-[#F3E9E1] pt-4">
        <div>
          <div className="mb-1.5 font-bold text-[#3A2623]">Rating Minimal</div>
          <div className="flex gap-2">
            {[0, 4.7, 4.8].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setMinRating(r)}
                className={`rounded-lg border px-2.5 py-1.5 font-semibold ${
                  minRating === r ? 'border-[#B86B78] bg-[#FCF3F5] text-[#B86B78]' : 'border-[#EADCD1] bg-white text-[#7A655E]'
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
    </div>
  );

  return (
    <div className="ranum-container space-y-10 py-8">
      {/* Split-Screen Organic Editorial Make Up Header Banner (Bottom-to-Top Gradient, ZERO Spinning Seal) */}
      <section className="ranum-grad-blush-up relative grid items-center gap-7 overflow-hidden rounded-[34px] border border-[#E5C5CC] p-6 sm:p-10 lg:grid-cols-12">
        <LuxuryBackdropOrnament variant="right" />
        <div className="relative z-[1] space-y-4 lg:col-span-7">
          <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B86B78]">
            <CharacterReveal text="TOKO KHUSUS MAKE UP · 26 KATEGORI (12 FACE · 8 EYE · 6 LIP)" />
          </div>
          <AnimatedHeading
            as="h1"
            text="Eksplorasi Warna & Shade Khusus Kulit Indonesia"
            className="font-editorial text-4xl font-semibold leading-tight text-[#3A2623] sm:text-5xl"
          />
          <p className="max-w-2xl text-xs leading-relaxed text-[#7A655E] sm:text-sm">
            Pilih kategori Face Makeup, Eye Makeup, atau Lip Makeup dengan filter checkbox interaktif, bandingkan foto pulasan swatch pada kulit tangan asli, dan temukan inspirasi riasan dari model asli.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <a
              href="#shade-finder"
              className="ranum-btn ranum-btn-sheen inline-flex items-center gap-1.5 rounded-full bg-[#B86B78] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#9B515F]"
            >
              <Palette className="h-3.5 w-3.5" /> Virtual Shade Finder
            </a>
            <a
              href="#swatch-gallery"
              className="ranum-btn rounded-full border border-[#DFC8B2] bg-[#FFFDFB] px-5 py-2.5 text-xs font-semibold text-[#3A2623] hover:border-[#B86B78] hover:text-[#B86B78]"
            >
              Swatch Tangan Asli
            </a>
            <button
              type="button"
              onClick={() => navigate('/skincare')}
              className="ranum-btn rounded-full border border-[#DFC8B2] bg-white px-5 py-2.5 text-xs font-semibold text-[#3A2623] hover:border-[#B86B78]"
            >
              &larr; Pindah ke Toko Skincare
            </button>
          </div>
        </div>
        <div className="relative z-[1] flex justify-center lg:col-span-5 lg:justify-end">
          <div className="relative w-full max-w-[390px]">
            <ImageClipReveal className="overflow-hidden rounded-t-[160px] rounded-b-[26px] border-2 border-white bg-[#FBF7F2] shadow-md">
              <img src="/images/banner-makeup.webp" alt="Koleksi Make Up RANUM HD" className="aspect-[16/10] w-full object-cover" />
            </ImageClipReveal>
          </div>
        </div>
      </section>

      {/* MAIN CHECKBOX FILTER + MAKE UP CATALOG SECTION (Section 7) */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Desktop Checkbox Filter Sidebar */}
        <aside
          aria-label="Filter katalog make up"
          className="hidden rounded-[24px] border border-[#EADCD1] bg-white p-5 lg:sticky lg:top-24 lg:col-span-3 lg:block lg:self-start"
        >
          {checkboxFilterContent}
        </aside>

        {/* Right Catalog Grid & Live Filter Header */}
        <div className="space-y-5 lg:col-span-9">
          {/* Quick Top Bar with inline Category Checkbox toggles + Live Count + Sort */}
          <div className="rounded-[22px] border border-[#EADCD1] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#B86B78] bg-[#FCF3F5] px-3.5 py-2 text-xs font-semibold text-[#B86B78] lg:hidden"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" /> Filter ({activeFilterCount})
                </button>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7A655E]">
                  <Filter className="hidden h-3.5 w-3.5 text-[#B86B78] sm:inline" />
                  <span>
                    Menampilkan <strong className="tnum text-[#3A2623]">{filteredCatalog.length}</strong> dari{' '}
                    <span className="tnum">{makeupProducts.length}</span> produk make up
                  </span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="inline-flex items-center gap-1 rounded-full border border-[#DFC8B2] bg-[#FBF7F2] px-3 py-1.5 text-[11px] font-semibold text-[#B86B78] hover:bg-[#FCF3F5]"
                  >
                    <RotateCcw className="h-3 w-3" /> Reset Filter
                  </button>
                )}
                <label htmlFor="makeup-sort" className="text-[#7A655E]">
                  Urutkan:
                </label>
                <select
                  id="makeup-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="rounded-xl border border-[#EADCD1] bg-[#FBF7F2] px-3 py-1.5 font-semibold text-[#3A2623] outline-none"
                >
                  <option value="popular">Terlaris</option>
                  <option value="newest">Terbaru</option>
                  <option value="price_asc">Harga Terendah</option>
                  <option value="price_desc">Harga Tertinggi</option>
                  <option value="rating">Rating Tertinggi</option>
                </select>
              </div>
            </div>

            {/* Inline Quick Checkboxes (Synced 1:1 with Sidebar for instant visibility on desktop & mobile) */}
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#F3E9E1] pt-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#9E727F]">Centang Kategori:</span>
              {GROUP_META.map((grp) => {
                const checked = selectedGroups.includes(grp.id);
                return (
                  <label
                    key={grp.id}
                    className={`inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors ${
                      checked
                        ? 'border-[#B86B78] bg-[#FCF3F5] text-[#B86B78]'
                        : 'border-[#EADCD1] bg-[#FBF7F2] text-[#3A2623] hover:border-[#B99A83]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleGroup(grp.id)}
                      className="ranum-checkbox"
                    />
                    <span>{grp.label}</span>
                    <span className="tnum text-[10.5px] opacity-75">({groupCounts[grp.id]})</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Product Grid */}
          {filteredCatalog.length === 0 ? (
            <div className="rounded-2xl border border-[#EADCD1] bg-white p-10 text-center">
              <p className="font-editorial text-2xl font-semibold text-[#3A2623]">
                Tidak ada produk Make Up yang cocok dengan filter ini.
              </p>
              <p className="mt-1 text-xs text-[#7A655E]">
                Klik Reset Filter untuk menampilkan kembali seluruh 26 kategori Make Up RANUM.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-4 rounded-full bg-[#B86B78] px-5 py-2.5 text-xs font-semibold text-white"
              >
                Reset Semua Filter
              </button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredCatalog.map((prod, idx) => (
                <Reveal key={prod.id} delayMs={Math.min(idx, 5) * 45}>
                  <ProductCard product={prod} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <BotanicalDivider label="Temukan Shade & Swatch Kulit Indonesia" />

      {/* VIRTUAL SHADE FINDER */}
      <Reveal variant="fade">
        <section id="shade-finder" className="grid gap-6 rounded-[28px] border border-[#EADCD1] bg-white p-6 sm:p-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#B86B78]">
                <Palette className="h-3.5 w-3.5" /> Virtual Shade Finder
              </div>
              <h2 className="font-editorial text-3xl font-semibold text-[#3A2623]">
                Temukan Shade Terbaik untuk Undertone-mu
              </h2>
            </div>

            <div>
              <div className="mb-2 text-xs font-bold text-[#3A2623]">1. Pilih Rona Kulit (Skin Tone)</div>
              <div className="flex flex-wrap gap-3">
                {SKIN_TONES.map((st) => {
                  const active = finderTone === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setFinderTone(st.id)}
                      className={`flex flex-col items-center gap-1.5 rounded-xl border px-3 py-2 transition-colors ${
                        active ? 'border-[#B86B78] bg-[#FCF3F5]' : 'border-[#F3E9E1] bg-[#FBF7F2]'
                      }`}
                    >
                      <span
                        className="h-8 w-8 rounded-full border border-black/15"
                        style={{ backgroundColor: st.hex }}
                      />
                      <span className="text-[11px] font-semibold text-[#3A2623]">{st.id}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-2 text-xs font-bold text-[#3A2623]">2. Undertone</div>
                <div className="flex gap-2">
                  {(['Cool', 'Warm', 'Neutral'] as Undertone[]).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setFinderUndertone(u)}
                      className={`flex-1 rounded-lg border py-2 text-xs font-semibold ${
                        finderUndertone === u
                          ? 'border-[#B86B78] bg-[#B86B78] text-white'
                          : 'border-[#EADCD1] bg-white text-[#3A2623]'
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-2 text-xs font-bold text-[#3A2623]">3. Preferensi Hasil Akhir</div>
                <div className="flex gap-2">
                  {(['Matte', 'Natural', 'Dewy'] as MakeupFinish[]).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFinderFinish(f)}
                      className={`flex-1 rounded-lg border py-2 text-xs font-semibold ${
                        finderFinish === f
                          ? 'border-[#3A2623] bg-[#3A2623] text-white'
                          : 'border-[#EADCD1] bg-white text-[#3A2623]'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="prev-shade" className="mb-1 block text-xs font-semibold text-[#7A655E]">
                Shade produk yang pernah digunakan (Opsional)
              </label>
              <input
                id="prev-shade"
                type="text"
                value={previousShadeNote}
                onChange={(e) => setPreviousShadeNote(e.target.value)}
                placeholder="Contoh: Natural Beige / Warm Sand / 220"
                className="w-full rounded-xl border border-[#EADCD1] bg-[#FBF7F2] px-3.5 py-2 text-xs outline-none focus:border-[#B86B78]"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#EADCD1] bg-[#FBF7F2] p-5 lg:col-span-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-editorial text-2xl font-semibold text-[#3A2623]">
                  Rekomendasi Shade Untukmu
                </span>
                <span className="rounded-full bg-[#EBF5EF] px-3 py-1 text-[11px] font-semibold text-[#1F6B43]">
                  {finderTone} &middot; {finderUndertone} &middot; {finderFinish}
                </span>
              </div>

              {shadeMatches.cushion && shadeMatches.matchedCushion && (
                <div className="flex flex-col gap-4 rounded-xl border border-[#EADCD1] bg-white p-4 sm:flex-row sm:items-center">
                  <img
                    src={shadeMatches.cushion.images[0]}
                    alt={shadeMatches.cushion.name}
                    className="h-24 w-24 shrink-0 rounded-xl bg-[#FBF7F2] object-contain p-1.5"
                  />
                  <div className="flex-1 space-y-1">
                    <div className="text-[11px] font-bold uppercase text-[#9E727F]">Complexion Utama</div>
                    <div className="text-sm font-bold text-[#3A2623]">{shadeMatches.cushion.name}</div>
                    <div className="flex items-center gap-2 text-xs">
                      <span
                        className="h-4 w-4 rounded-full border border-black/15"
                        style={{ backgroundColor: shadeMatches.matchedCushion.swatchHex }}
                      />
                      <strong>{shadeMatches.matchedCushion.label}</strong>
                      <span className="font-mono text-[11px] text-[#7A655E]">
                        ({shadeMatches.matchedCushion.sku})
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-1.5">
                      <span className="tnum text-sm font-bold text-[#B86B78]">
                        {formatIDR(shadeMatches.matchedCushion.price)}
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/product/${shadeMatches.cushion!.slug}`)}
                          className="rounded-lg border border-[#EADCD1] px-3 py-1.5 text-xs font-semibold"
                        >
                          Detail
                        </button>
                        <button
                          type="button"
                          onClick={() => addToCart(shadeMatches.cushion!.id, shadeMatches.matchedCushion!.id, 1)}
                          className="rounded-lg bg-[#B86B78] px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          + Tas
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {shadeMatches.lip && shadeMatches.matchedLip && (
                <div className="flex items-center gap-4 rounded-xl border border-[#EADCD1] bg-white p-3.5">
                  <img
                    src={shadeMatches.lip.images[0]}
                    alt={shadeMatches.lip.name}
                    className="h-16 w-16 shrink-0 rounded-lg bg-[#FBF7F2] object-contain p-1"
                  />
                  <div className="flex-1">
                    <div className="text-xs font-bold text-[#3A2623]">
                      Pasangan Bibir: {shadeMatches.lip.name} — {shadeMatches.matchedLip.label}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[#7A655E]">
                      <span
                        className="h-3.5 w-3.5 rounded-full"
                        style={{ backgroundColor: shadeMatches.matchedLip.swatchHex }}
                      />
                      SKU: {shadeMatches.matchedLip.sku} &middot; Stok {shadeMatches.matchedLip.stockAvailable} pcs
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => addToCart(shadeMatches.lip!.id, shadeMatches.matchedLip!.id, 1)}
                    className="rounded-lg border border-[#B86B78] px-3 py-1.5 text-xs font-semibold text-[#B86B78] hover:bg-[#FCF3F5]"
                  >
                    + Tas
                  </button>
                </div>
              )}
            </div>

            <p className="mt-4 rounded-lg border border-[#EADCD1] bg-white/80 px-3 py-2 text-[11px] text-[#7A655E]">
              <strong>Catatan Akurasi Warna:</strong> Tampilan warna dapat berbeda karena pencahayaan ruangan, kalibrasi layar perangkat, dan kondisi kulit masing-masing.
            </p>
          </div>
        </section>
      </Reveal>

      {/* MAKEUP SWATCH GALLERY — STRICTLY REAL HUMAN HAND / ARM SKIN SWATCHES */}
      <section id="swatch-gallery" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B86B78]">
              Fotografi Pulasan Langsung di Kulit Tangan &amp; Lengan
            </div>
            <h2 className="font-editorial text-3xl font-semibold text-[#3A2623] sm:text-4xl">
              Makeup Swatch Gallery ({SWATCH_GALLERY_ITEMS.length} Uji Kulit Nyata)
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#7A655E]">
              Amati hasil pulasan warna dan tekstur asli Lipstick, Lip Cream, Lip Tint, Blush On, Eyeshadow, hingga Foundation pada variasi warna kulit terang, medium, sawo matang, hingga deep.
            </p>
          </div>
          <span className="text-xs text-[#7A655E]">Klik foto untuk zoom detail tekstur pulasan</span>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {SWATCH_GALLERY_ITEMS.map((sw, idx) => {
            const linkedProduct = products.find((p) => p.id === sw.productId);
            return (
              <Reveal key={sw.id} variant="mask" delayMs={idx * 65}>
                <article className="ranum-hover-card flex h-full flex-col justify-between overflow-hidden rounded-[26px] border border-[#EADCD1] bg-[#FFFDFB]">
                  <div>
                    <button
                      type="button"
                      onClick={() => setZoomSwatch(sw)}
                      aria-label={`Perbesar swatch ${sw.productName}`}
                      className="group relative block w-full overflow-hidden bg-[#FBF7F2] text-left"
                    >
                      <img
                        src={sw.image}
                        alt={`Pulasan tangan asli ${sw.productName} — ${sw.toneLabel}`}
                        loading="lazy"
                        className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-[#3A2623]/80 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-xs">
                        {sw.category}
                      </span>
                      <span className="absolute bottom-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/92 text-[#3A2623] shadow-sm">
                        <ZoomIn className="h-4 w-4" />
                      </span>
                    </button>

                    <div className="space-y-2.5 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <strong className="text-sm text-[#3A2623]">{sw.toneLabel}</strong>
                        <span className="rounded-full bg-[#FCF3F5] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#B86B78]">
                          {sw.undertone}
                        </span>
                      </div>
                      <div className="font-editorial text-xl font-semibold text-[#3A2623]">{sw.productName}</div>
                      <p className="text-xs leading-relaxed text-[#7A655E]">{sw.colorDesc}</p>

                      {/* Reference Color Swatch Dots */}
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {sw.swatchDots.map((dot) => (
                          <span
                            key={dot.name}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#EADCD1] bg-[#FBF7F2] px-2 py-0.5 text-[10.5px] font-medium text-[#3A2623]"
                          >
                            <span
                              className="h-3 w-3 rounded-full border border-black/15"
                              style={{ backgroundColor: dot.hex }}
                            />
                            {dot.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[#F3E9E1] px-4 py-3">
                    <span className="truncate text-[11px] text-[#7A655E]">{sw.shades.split('·')[0].trim()}...</span>
                    {linkedProduct && (
                      <button
                        type="button"
                        onClick={() => navigate(`/product/${linkedProduct.slug}`)}
                        className="ranum-btn inline-flex shrink-0 items-center gap-1 rounded-full bg-[#B86B78] px-3.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#9B515F]"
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
      </section>

      {/* MAKEUP & SPECIAL EDITION CURATED BUNDLES */}
      <Reveal variant="fade">
        <section className="ranum-grad-peach-up space-y-5 rounded-[34px] border border-[#E5C5CC] p-6 sm:p-9">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B86B78]">
                Makeup &amp; Special Edition Gift Sets
              </div>
              <h2 className="font-editorial text-3xl font-semibold text-[#3A2623] sm:text-4xl">
                Paket Bundle Make Up &amp; Edisi Spesial
              </h2>
            </div>
            <span className="text-xs text-[#7A655E]">
              Komposisi foto HD 100% sesuai produk asli dalam paket
            </span>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {makeupBundles.map((bundle, idx) => (
              <BundleShowcaseCard
                key={bundle.id}
                bundle={bundle}
                variant={idx === 0 ? 'arch' : idx === 1 ? 'pill' : 'editorial'}
              />
            ))}
          </div>
        </section>
      </Reveal>

      {/* MAKEUP LOOK INSPIRATION — STRICTLY REAL FEMALE MODEL FACE PORTRAITS + SHOP THIS LOOK */}
      <Reveal variant="fade">
        <section className="ranum-grad-blush-up relative overflow-hidden space-y-6 rounded-[34px] border border-[#EADCD1] p-6 sm:p-9">
          <LuxuryBackdropOrnament variant="left" />
          <div className="relative z-[1] flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#B86B78]">
                <Sparkles className="h-3.5 w-3.5" /> {makeupLooks.length} Inspirasi Wajah Model Perempuan Asli
              </div>
              <h2 className="font-editorial text-3xl font-semibold text-[#3A2623] sm:text-4xl">
                Makeup Look Inspiration &amp; Shop This Look
              </h2>
              <p className="mt-1 max-w-2xl text-xs text-[#7A655E]">
                Klik kartu model untuk melihat detail produk RANUM yang digunakan, nama shade, urutan pemakaian, dan tips mendapatkan hasil serupa.
              </p>
            </div>
            <SlidingTabs
              items={[
                { id: 'Semua', label: 'Semua' },
                { id: 'Natural Makeup', label: 'Natural' },
                { id: 'Korean Makeup', label: 'Korean' },
                { id: 'Soft Glam', label: 'Soft Glam' },
                { id: 'Daily Makeup', label: 'Daily' },
                { id: 'Office Makeup', label: 'Office' },
                { id: 'Bold Makeup', label: 'Bold' },
                { id: 'Party Makeup', label: 'Party' },
                { id: 'Romantic Makeup', label: 'Romantic' },
              ]}
              value={lookFilter}
              onChange={setLookFilter}
            />
          </div>

          <div className="relative z-[1] grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {visibleLooks.map((look, idx) => (
              <article
                key={look.id}
                className={`ranum-hover-card group flex flex-col justify-between overflow-hidden border border-[#EADCD1] bg-[#FFFDFB] ${
                  idx % 2 === 0 ? 'rounded-t-[90px] rounded-b-[22px]' : 'rounded-[24px]'
                }`}
              >
                <div>
                  <button
                    type="button"
                    onClick={() => setActiveLookDetail(look)}
                    className="relative block w-full overflow-hidden text-left"
                  >
                    <img
                      src={look.image}
                      alt={`Model wajah mengenakan ${look.title} (${look.category})`}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute bottom-2.5 left-3 rounded-full bg-[#3A2623]/82 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                      {look.category}
                    </span>
                  </button>
                  <div className="p-4">
                    <h3
                      onClick={() => setActiveLookDetail(look)}
                      className="cursor-pointer font-editorial text-2xl font-semibold text-[#3A2623] group-hover:text-[#B86B78]"
                    >
                      {look.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#7A655E]">{look.description}</p>
                    <div className="mt-2.5 text-[10.5px] font-medium text-[#9E727F]">
                      {look.skinToneNote}
                    </div>
                  </div>
                </div>
                <div className="space-y-2 p-4 pt-0">
                  <button
                    type="button"
                    onClick={() => setActiveLookDetail(look)}
                    className="ranum-btn w-full rounded-full border border-[#DFC8B2] bg-[#FBF7F2] py-2 text-xs font-semibold text-[#3A2623] hover:border-[#B86B78] hover:text-[#B86B78]"
                  >
                    Detail Produk, Shade &amp; Tips ({look.shadesUsed.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => shopFullLook(look.productIds, look.title)}
                    className="ranum-btn ranum-btn-sheen inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#B86B78] py-2.5 text-xs font-semibold text-white hover:bg-[#9B515F]"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" /> Shop This Look
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </Reveal>

      {/* Mobile Slide-Over Filter Drawer */}
      <SlideDrawer
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title="Filter Katalog Make Up"
        subtitle="Centang Face Makeup, Eye Makeup, Lip Makeup, dan nuansa shade"
      >
        {checkboxFilterContent}
        <button
          type="button"
          onClick={() => setMobileFilterOpen(false)}
          className="ranum-btn ranum-btn-sheen mt-6 w-full rounded-full bg-[#B86B78] py-3 text-xs font-semibold text-white"
        >
          Tampilkan {filteredCatalog.length} Produk Make Up
        </button>
      </SlideDrawer>

      {/* Shop This Look Detail SlideDrawer (Products, Exact Shades, Application Steps, Tips) */}
      <SlideDrawer
        open={Boolean(activeLookDetail)}
        onClose={() => setActiveLookDetail(null)}
        title={activeLookDetail ? activeLookDetail.title : 'Detail Makeup Look'}
        subtitle={activeLookDetail ? `${activeLookDetail.category} · ${activeLookDetail.skinToneNote}` : ''}
      >
        {activeLookDetail && (
          <div className="space-y-5">
            <div className="overflow-hidden rounded-2xl border border-[#EADCD1]">
              <img
                src={activeLookDetail.image}
                alt={activeLookDetail.title}
                className="aspect-[4/3] w-full object-cover object-top"
              />
            </div>

            <p className="text-xs leading-relaxed text-[#7A655E]">{activeLookDetail.description}</p>

            <div className="space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#B86B78]">
                Produk RANUM, Shade &amp; Urutan Pemakaian
              </div>
              {activeLookDetail.shadesUsed.map((item) => {
                const prod = products.find((p) => p.id === item.productId);
                if (!prod) return null;
                return (
                  <div
                    key={`${item.productId}-${item.step}`}
                    className="flex items-center gap-3 rounded-2xl border border-[#EADCD1] bg-[#FBF7F2] p-3"
                  >
                    <img
                      src={prod.images[0]}
                      alt={prod.name}
                      className="ranum-packshot-stage h-14 w-14 shrink-0 rounded-xl bg-white object-contain p-1"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-bold uppercase text-[#9E727F]">{item.step}</div>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveLookDetail(null);
                          navigate(`/product/${prod.slug}`);
                        }}
                        className="truncate text-left text-xs font-bold text-[#3A2623] hover:text-[#B86B78]"
                      >
                        {prod.name}
                      </button>
                      <div className="text-[11px] font-medium text-[#B86B78]">Shade: {item.shadeLabel}</div>
                      <div className="tnum text-[11px] font-semibold text-[#7A655E]">{formatIDR(prod.variants[0].price)}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCart(prod.id, prod.variants[0].id, 1)}
                      className="ranum-btn shrink-0 rounded-full bg-[#B86B78] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#9B515F]"
                    >
                      + Tas
                    </button>
                  </div>
                );
              })}
            </div>

            {activeLookDetail.tips.length > 0 && (
              <div className="rounded-2xl border border-[#E5C5CC] bg-[#FCF3F5]/65 p-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#B86B78]">
                  Tips Mendapatkan Hasil Makeup Serupa
                </div>
                <ul className="mt-2 space-y-1.5 text-xs text-[#3A2623]">
                  {activeLookDetail.tips.map((t) => (
                    <li key={t} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B86B78]" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                shopFullLook(activeLookDetail.productIds, activeLookDetail.title);
                setActiveLookDetail(null);
              }}
              className="ranum-btn ranum-btn-sheen inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#B86B78] py-3 text-xs font-semibold text-white hover:bg-[#9B515F]"
            >
              <ShoppingBag className="h-4 w-4" /> Shop This Look ({activeLookDetail.productIds.length} Produk)
            </button>
          </div>
        )}
      </SlideDrawer>

      {/* Zoom Swatch Lightbox Dialog */}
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
    </div>
  );
};
