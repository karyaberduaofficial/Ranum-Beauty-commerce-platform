import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Gift,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
} from 'lucide-react';
import { useRanum } from '../context/RanumStore';
import { ProductCard } from '../components/ProductCard';
import { BundleShowcaseCard } from '../components/BundleShowcaseCard';
import { ConsultantAvatar } from '../components/ConsultantAvatar';
import { BrandLogo } from '../components/BrandLogo';
import {
  AnimatedHeading,
  BotanicalDivider,
  CharacterReveal,
  CountUpNumber,
  EditorialSeal,
  GradientShimmerText,
  ImageClipReveal,
  Reveal,
  RotatingAccent,
  SlidingTabs,
  SoftParallax,
  TiltFrame,
} from '../components/MotionPrimitives';
import { formatIDR } from '../utils/format';

type BundleFilter = 'Semua' | 'Skincare Routine' | 'Daily Beauty' | 'Makeup Essentials' | 'Special Edition';

export const HomePage: React.FC = () => {
  const { navigate, products, banners, consultants, articles, skincareSets, overloadConfig, addToCart } = useRanum();

  const activeBanner = banners.find((b) => b.status === 'published') ?? banners[0];
  const published = useMemo(() => products.filter((p) => p.published), [products]);
  const totalVariants = useMemo(
    () => published.reduce((acc, p) => acc + p.variants.length, 0),
    [published]
  );
  const bestSellers = useMemo(() => published.filter((p) => p.isBestSeller), [published]);
  const spotlightProduct = bestSellers.find((p) => p.id === 'mk-cushion') ?? bestSellers[0] ?? published[0];
  const secondaryBestSellers = bestSellers.filter((p) => p.id !== spotlightProduct?.id).slice(0, 4);

  const carouselProducts = useMemo(() => {
    const picks = published.filter((p) => p.isNewArrival || p.isBestSeller);
    return picks.slice(0, 8);
  }, [published]);

  const activeBundles = useMemo(() => skincareSets.filter((b) => b.active), [skincareSets]);
  const [bundleFilter, setBundleFilter] = useState<BundleFilter>('Semua');
  const visibleBundles = useMemo(
    () =>
      bundleFilter === 'Semua'
        ? activeBundles
        : activeBundles.filter((b) => b.bundleCategory === bundleFilter),
    [activeBundles, bundleFilter]
  );

  const publishedArticles = articles.filter((a) => a.status === 'published').slice(0, 3);
  const onlineConsultantsCount = consultants.filter((c) => c.status === 'online').length;

  const [spotlightVariantId, setSpotlightVariantId] = useState<string>(
    spotlightProduct?.variants[2]?.id ?? spotlightProduct?.variants[0]?.id ?? ''
  );
  const [spotlightSwap, setSpotlightSwap] = useState(0);
  const activeSpotlightVar =
    spotlightProduct?.variants.find((v) => v.id === spotlightVariantId) ?? spotlightProduct?.variants[0];

  const carouselRef = useRef<HTMLDivElement>(null);
  const [activeSlideIdx, setActiveSlideIdx] = useState<number>(0);

  const scrollCarousel = (dir: -1 | 1) => {
    const el = carouselRef.current;
    if (!el) return;
    const nextIdx = (activeSlideIdx + dir + carouselProducts.length) % carouselProducts.length;
    setActiveSlideIdx(nextIdx);
    const cardW = el.firstElementChild ? (el.firstElementChild as HTMLElement).offsetWidth + 20 : 320;
    el.scrollTo({ left: nextIdx * cardW, behavior: 'smooth' });
  };

  const jumpToSlide = (idx: number) => {
    const el = carouselRef.current;
    if (!el) return;
    setActiveSlideIdx(idx);
    const cardW = el.firstElementChild ? (el.firstElementChild as HTMLElement).offsetWidth + 20 : 320;
    el.scrollTo({ left: idx * cardW, behavior: 'smooth' });
  };

  const bundleTabItems: { id: BundleFilter; label: string; count: number }[] = [
    { id: 'Semua', label: 'Semua Paket', count: activeBundles.length },
    {
      id: 'Skincare Routine',
      label: 'Skincare Routine',
      count: activeBundles.filter((b) => b.bundleCategory === 'Skincare Routine').length,
    },
    {
      id: 'Daily Beauty',
      label: 'Daily Beauty',
      count: activeBundles.filter((b) => b.bundleCategory === 'Daily Beauty').length,
    },
    {
      id: 'Makeup Essentials',
      label: 'Makeup Essentials',
      count: activeBundles.filter((b) => b.bundleCategory === 'Makeup Essentials').length,
    },
    {
      id: 'Special Edition',
      label: 'Special Edition',
      count: activeBundles.filter((b) => b.bundleCategory === 'Special Edition').length,
    },
  ];

  return (
    <div className="space-y-18 overflow-x-clip pb-16">
      {/* Live Shipping Overload Notice */}
      {overloadConfig.active && (
        <div className="border-b border-[#EBC687] bg-[#FEF5E6]">
          <div className="ranum-container flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs text-[#74420A]">
            <span>
              <strong>Info Pengiriman ({overloadConfig.startDate} s/d {overloadConfig.endDate}):</strong>{' '}
              {overloadConfig.bannerMessage}
            </span>
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="font-semibold text-[#B86B78] underline"
            >
              Cek Estimasi Kurir
            </button>
          </div>
        </div>
      )}

      {/* 1. LAYERED EDITORIAL SPLIT-SCREEN HERO WITH ORGANIC SHAPE, CHARACTER REVEAL & ROTATING SEAL */}
      <section className="ranum-container pt-5 lg:pt-8">
        <div className="ranum-ambient-gradient relative overflow-hidden rounded-[38px] border border-[#EADCD1] bg-gradient-to-br from-[#FFFDFB] via-[#FCF0F3] to-[#F4E6DA] p-6 sm:p-10 lg:p-14">
          {/* Decorative Organic Morphing Blush Aura */}
          <div
            aria-hidden="true"
            className="ranum-organic-blob pointer-events-none absolute -right-24 -top-24 h-80 w-80 bg-[#F5DCE0]/55 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="ranum-organic-blob pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 bg-[#DFC8B2]/35 blur-2xl"
          />

          <div className="relative z-[1] grid items-center gap-10 lg:grid-cols-12">
            <div className="animate-editorial-enter min-w-0 space-y-6 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#E5C5CC] bg-white/92 px-3.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#9E727F]">
                  <Sparkles className="h-3.5 w-3.5 text-[#B86B78]" />
                  <CharacterReveal text="INDONESIAN SOFT-LUXURY BEAUTY HOUSE" />
                </span>
                <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#B86B78]">
                  Untuk{' '}
                  <RotatingAccent
                    words={['Kulit Sehat', 'Rona Alami', 'Pesona Lembut', 'Kilau Elegan']}
                    className="underline decoration-[#DFC8B2] decoration-2 underline-offset-4"
                  />
                </span>
              </div>

              <AnimatedHeading
                as="h1"
                text={activeBanner.title}
                className="font-editorial text-4xl font-semibold leading-[1.03] tracking-tight text-[#3A2623] sm:text-5xl xl:text-[66px]"
              />

              <p className="max-w-2xl text-sm leading-relaxed text-[#7A655E] sm:text-base">
                {activeBanner.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/skincare')}
                  className="ranum-btn ranum-btn-sheen inline-flex items-center gap-2 rounded-full bg-[#B86B78] px-7 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#9B515F]"
                >
                  {activeBanner.ctaPrimary}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/makeup')}
                  className="ranum-btn inline-flex items-center gap-2 rounded-full border border-[#DFC8B2] bg-[#FFFDFB] px-7 py-3.5 text-sm font-semibold text-[#3A2623] hover:border-[#B86B78] hover:text-[#B86B78]"
                >
                  {activeBanner.ctaSecondary}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/beauty-guide')}
                  className="inline-flex items-center gap-1.5 px-3 py-3 text-xs font-semibold text-[#B86B78] hover:underline"
                >
                  Ikuti Skin Type Quiz &rarr;
                </button>
              </div>

              {/* Open Editorial Typographic Metrics Strip (No Boxy Squares!) */}
              <div className="flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-[#EADCD1] pt-6">
                <div>
                  <div className="font-editorial text-3xl font-bold text-[#3A2623]">
                    <CountUpNumber value={published.length} suffix=" Produk" />
                  </div>
                  <div className="text-[11px] uppercase tracking-wider text-[#9E727F]">Kemasan Resmi RANUM</div>
                </div>
                <span aria-hidden="true" className="hidden h-8 w-px bg-[#DFC8B2] sm:block" />
                <div>
                  <div className="font-editorial text-3xl font-bold text-[#B86B78]">
                    <CountUpNumber value={totalVariants} suffix="+" />
                  </div>
                  <div className="text-[11px] uppercase tracking-wider text-[#9E727F]">Variasi Formula &amp; Shade</div>
                </div>
                <span aria-hidden="true" className="hidden h-8 w-px bg-[#DFC8B2] sm:block" />
                <div>
                  <div className="font-editorial text-3xl font-bold text-[#3A2623]">
                    <CountUpNumber value={activeBundles.length} suffix=" Bundle" />
                  </div>
                  <div className="text-[11px] uppercase tracking-wider text-[#9E727F]">Paket Kurasi Eksklusif</div>
                </div>
              </div>
            </div>

            {/* Curved Arch Editorial Portrait + Rotating Seal + Overlapping 3D-Tilt Bestseller Card */}
            <div className="animate-hero-reveal relative flex min-w-0 justify-center lg:col-span-5 lg:justify-end">
              <SoftParallax strength={10} className="relative w-full max-w-[445px]">
                <EditorialSeal className="absolute -right-4 -top-5 z-20 hidden sm:block" />

                <div className="overflow-hidden rounded-t-[230px] rounded-b-[32px] border-[3px] border-white bg-[#F5DCE0]/45 shadow-lg">
                  <img
                    src="/images/hero-editorial.webp"
                    alt="RANUM Beauty Editorial Campaign"
                    fetchPriority="high"
                    width={445}
                    height={450}
                    className="aspect-[960/968] w-full object-cover"
                  />
                </div>

                <TiltFrame maxDeg={3} className="mt-3 sm:-ml-12 sm:-mt-16 sm:relative sm:z-10 sm:max-w-[345px]">
                  <div
                    onClick={() => navigate('/product/silk-matte-cushion-spf-35')}
                    className="flex cursor-pointer items-center gap-3.5 rounded-[24px] border border-[#EADCD1] bg-[#FFFDFB]/96 p-3.5 shadow-md"
                  >
                    <img
                      src="/images/products/mk-cushion.webp"
                      alt="RANUM Silk Matte Cushion"
                      className="h-14 w-14 shrink-0 rounded-2xl bg-[#FBF7F2] object-contain p-1"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#B86B78]">
                        Signature Bestseller
                      </div>
                      <div className="truncate text-xs font-bold text-[#3A2623]">
                        Silk Matte Cushion SPF 45
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[#7A655E]">
                        <span className="inline-flex items-center gap-0.5 font-bold text-[#3A2623]">
                          <Star className="h-3 w-3 fill-[#D99B43] text-[#D99B43]" /> 4.9
                        </span>
                        <span>&middot; 6 Shade Kulit Indonesia</span>
                      </div>
                    </div>
                  </div>
                </TiltFrame>
              </SoftParallax>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ASYMMETRIC CURVED EDITORIAL SPLIT: TOKO SKINCARE vs TOKO MAKE UP (WITH HD 1200x750 BANNERS) */}
      <section className="ranum-container space-y-6">
        <BotanicalDivider label="Dua Ruang Belanja Terpisah" />

        <div className="grid gap-7 lg:grid-cols-12">
          <Reveal variant="slide-left" className="lg:col-span-7">
            <div
              onClick={() => navigate('/skincare')}
              className="ranum-hover-card group relative grid h-full cursor-pointer items-center gap-6 overflow-hidden rounded-[34px] border border-[#EADCD1] bg-gradient-to-br from-[#FFFDFB] via-[#FAF3EA] to-[#F0E1D2] p-6 sm:grid-cols-12 sm:p-9"
            >
              <div className="space-y-3.5 sm:col-span-6">
                <span className="inline-block rounded-full bg-[#FCF3F5] px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-[#B86B78]">
                  10 Kategori &middot; 31 Variasi Formula
                </span>
                <h2 className="font-editorial text-4xl font-semibold leading-tight text-[#3A2623]">
                  Toko Skincare RANUM
                </h2>
                <p className="text-xs leading-relaxed text-[#7A655E]">
                  Gentle, Acne Care, Brightening, Ceramide, Niacinamide, Vitamin C, Hyaluronic Acid, hingga SPF 50+ dalam kemasan eksklusif RANUM.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1 text-[10.5px] text-[#9E727F]">
                  {['Cleanser', 'Serum', 'Moisturizer', 'Sunscreen', '+6 kategori'].map((tag) => (
                    <span key={tag} className="rounded-full border border-[#EADCD1] bg-white px-2.5 py-0.5 font-medium">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="pt-2 text-xs font-bold text-[#B86B78] group-hover:underline">
                  Jelajahi Toko Skincare &rarr;
                </div>
              </div>
              <div className="sm:col-span-6">
                <ImageClipReveal className="overflow-hidden rounded-t-[130px] rounded-b-[24px] border-2 border-white bg-[#FBF7F2] shadow-sm">
                  <img
                    src="/images/banner-skincare.webp"
                    alt="Koleksi Skincare RANUM HD"
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </ImageClipReveal>
              </div>
            </div>
          </Reveal>

          <Reveal variant="slide-right" delayMs={100} className="lg:col-span-5">
            <div
              onClick={() => navigate('/makeup')}
              className="ranum-hover-card group flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-[34px] border border-[#E5C5CC] bg-gradient-to-br from-[#FCF0F3] via-[#F6DDE3]/80 to-[#EFE0D4] p-6 sm:p-9"
            >
              <div className="space-y-3">
                <span className="inline-block rounded-full bg-[#B86B78] px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-white">
                  26 Kategori &middot; Face &middot; Eye &middot; Lip
                </span>
                <h2 className="font-editorial text-4xl font-semibold leading-tight text-[#3A2623]">
                  Toko Make Up RANUM
                </h2>
                <p className="text-xs leading-relaxed text-[#7A655E]">
                  Filter checkbox modern Face (12), Eye (8), &amp; Lip Makeup (6), shade swatches interaktif langsung di kartu, Shade Finder, dan 7 Lookbook HD.
                </p>
              </div>
              <div className="mt-5 space-y-3">
                <ImageClipReveal className="overflow-hidden rounded-[24px] border-2 border-white bg-white/80 shadow-sm">
                  <img
                    src="/images/banner-makeup.webp"
                    alt="Koleksi Make Up RANUM HD"
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </ImageClipReveal>
                <div className="text-xs font-bold text-[#9B515F] group-hover:underline">
                  Buka Katalog Make Up &rarr;
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. CURATED EDITORIAL BUNDLE BOUTIQUE (ALL 8 DISTINCT HD BUNDLES + SLIDING TABS + DRAWER) */}
      <section className="ranum-container space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#B86B78]">
              <Gift className="h-3.5 w-3.5" />
              <CharacterReveal text="PREMIUM CURATED GIFT & ROUTINE SETS" />
            </div>
            <h2 className="font-editorial text-3xl font-semibold text-[#3A2623] sm:text-5xl">
              Koleksi Paket Bundle <GradientShimmerText>Eksklusif RANUM</GradientShimmerText>
            </h2>
            <p className="max-w-2xl text-xs leading-relaxed text-[#7A655E] sm:text-sm">
              Setiap paket bundle memiliki komposisi foto dan kemasan resmi yang mencerminkan seluruh produk asli di dalamnya. Klik <strong>Isi Paket</strong> untuk meninjau daftar lengkap produk &amp; cara pakai.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/promo')}
            className="ranum-btn rounded-full border border-[#DFC8B2] bg-[#FFFDFB] px-5 py-2.5 text-xs font-semibold text-[#3A2623] hover:border-[#B86B78] hover:text-[#B86B78]"
          >
            Semua Promo &amp; Voucher &rarr;
          </button>
        </div>

        <SlidingTabs items={bundleTabItems} value={bundleFilter} onChange={setBundleFilter} />

        {/* Horizontal Scroll Boutique Strip on Desktop & Touch Swipe on Mobile */}
        <div className="ranum-carousel flex gap-6 overflow-x-auto pb-3">
          {visibleBundles.map((bundle, idx) => (
            <div
              key={bundle.id}
              className="w-[310px] shrink-0 snap-start sm:w-[365px]"
            >
              <BundleShowcaseCard
                bundle={bundle}
                variant={idx % 3 === 0 ? 'arch' : idx % 3 === 1 ? 'editorial' : 'pill'}
              />
            </div>
          ))}
        </div>
      </section>

      {/* 4. MAGAZINE-STYLE FEATURED PRODUCT SHOWCASE (ASYMMETRIC HERO + STAGGERED PICKS) */}
      {spotlightProduct && activeSpotlightVar && (
        <section className="ranum-container space-y-6">
          <BotanicalDivider label="Sorotan Editorial & Best Seller" />

          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9E727F]">
                Magazine Product Spotlight
              </div>
              <h2 className="font-editorial text-3xl font-semibold text-[#3A2623] sm:text-4xl">
                Pilihan Utama &amp; Best Seller RANUM
              </h2>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => navigate('/skincare')}
                className="ranum-btn rounded-full border border-[#DFC8B2] bg-[#FFFDFB] px-4 py-2 text-xs font-semibold text-[#3A2623] hover:border-[#B86B78] hover:text-[#B86B78]"
              >
                Semua Skincare (10)
              </button>
              <button
                type="button"
                onClick={() => navigate('/makeup')}
                className="ranum-btn rounded-full border border-[#DFC8B2] bg-[#FFFDFB] px-4 py-2 text-xs font-semibold text-[#3A2623] hover:border-[#B86B78] hover:text-[#B86B78]"
              >
                Semua Make Up (26)
              </button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <Reveal variant="zoom" className="lg:col-span-5">
              <TiltFrame maxDeg={2.4} className="h-full">
                <div className="flex h-full flex-col justify-between overflow-hidden rounded-[34px] border border-[#EADCD1] bg-[#FFFDFB] p-6 sm:p-7">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-[#B86B78] px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-white">
                        Hero Feature &middot; Make Up
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#3A2623]">
                        <Star className="h-3.5 w-3.5 fill-[#D99B43] text-[#D99B43]" />
                        {spotlightProduct.rating.toFixed(1)} ({spotlightProduct.reviewCount})
                      </span>
                    </div>

                    <div
                      onClick={() => navigate(`/product/${spotlightProduct.slug}`)}
                      className="relative my-5 cursor-pointer overflow-hidden rounded-t-[130px] rounded-b-[24px] bg-[#FBF7F2] p-4"
                    >
                      {activeSpotlightVar.swatchHex && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -bottom-10 left-1/2 h-28 w-44 -translate-x-1/2 rounded-full opacity-32 blur-2xl transition-colors duration-300"
                          style={{ backgroundColor: activeSpotlightVar.swatchHex }}
                        />
                      )}
                      <img
                        key={spotlightSwap}
                        src={spotlightProduct.images[0]}
                        alt={spotlightProduct.name}
                        className="ranum-variant-swap relative z-[1] mx-auto h-64 w-full object-contain transition-transform duration-500 hover:scale-105"
                      />
                    </div>

                    <h3
                      onClick={() => navigate(`/product/${spotlightProduct.slug}`)}
                      className="cursor-pointer font-editorial text-3xl font-semibold text-[#3A2623] hover:text-[#B86B78]"
                    >
                      {spotlightProduct.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#7A655E]">
                      {spotlightProduct.description}
                    </p>

                    <div className="mt-4 space-y-2 rounded-2xl border border-[#F3E9E1] bg-[#FBF7F2] p-3.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-[#3A2623]">Pilih Shade Aktif:</span>
                        <span className="font-semibold text-[#B86B78]">{activeSpotlightVar.label}</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {spotlightProduct.variants.map((v) => (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => {
                              setSpotlightVariantId(v.id);
                              setSpotlightSwap((s) => s + 1);
                            }}
                            aria-label={v.label}
                            title={`${v.label} (${v.undertone})`}
                            className={`h-7 w-7 rounded-full border transition-all duration-200 ${
                              v.id === activeSpotlightVar.id
                                ? 'scale-115 border-[#3A2623] ring-2 ring-[#B86B78] ring-offset-1'
                                : 'border-black/20 hover:scale-105'
                            }`}
                            style={{ backgroundColor: v.swatchHex }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#F3E9E1] pt-4">
                    <div>
                      <div className="tnum text-xl font-bold text-[#3A2623]">{formatIDR(activeSpotlightVar.price)}</div>
                      <div className="text-[11px] text-[#1F6B43]">Stok {activeSpotlightVar.stockAvailable} pcs &middot; BPOM {spotlightProduct.bpomCode}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCart(spotlightProduct.id, activeSpotlightVar.id, 1)}
                      className="ranum-btn ranum-btn-sheen inline-flex items-center gap-2 rounded-full bg-[#B86B78] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#9B515F]"
                    >
                      <ShoppingBag className="h-4 w-4" /> + Tas
                    </button>
                  </div>
                </div>
              </TiltFrame>
            </Reveal>

            <div className="grid min-w-0 gap-5 sm:grid-cols-2 lg:col-span-7">
              {secondaryBestSellers.map((prod, idx) => (
                <Reveal key={prod.id} delayMs={idx * 70}>
                  <ProductCard product={prod} compact />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. FULL-WIDTH VISUAL CAMPAIGN STRIP — SPECIAL EDITION ROYAL GIFT BOX */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#522D36] via-[#8E4C5B] to-[#B86B78] py-12 text-[#FFFDFB]">
        <div
          aria-hidden="true"
          className="ranum-organic-blob pointer-events-none absolute -left-20 top-0 h-72 w-72 bg-[#F5DCE0]/14 blur-2xl"
        />
        <div className="ranum-container relative z-[1] grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="flex items-center gap-3">
              <BrandLogo variant="secondary-light" className="h-7 w-auto object-contain" />
              <span className="rounded-full border border-[#F5DCE0]/40 bg-white/15 px-3 py-0.5 text-[10.5px] font-semibold uppercase tracking-widest text-[#FCF3F5]">
                Special Edition Royal Gift Box
              </span>
            </div>
            <h2 className="font-editorial text-4xl font-semibold leading-tight sm:text-5xl">
              Kemasan Hadiah Eksklusif &amp; Multiplier Poin Hingga 1,5&times;
            </h2>
            <p className="max-w-xl text-xs leading-relaxed text-[#F5DCE0] sm:text-sm">
              Hadir dalam rigid magnetic gift box berlapis satin champagne berisi 5 produk unggulan Skincare &amp; Make Up RANUM. Hemat hingga 21% sekaligus mengumpulkan poin loyalty resmi.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigate('/promo')}
                className="ranum-btn ranum-btn-sheen rounded-full bg-[#FFFDFB] px-6 py-3 text-xs font-bold text-[#3A2623] hover:bg-white"
              >
                Eksplor 8 Paket Bundle &rarr;
              </button>
              <button
                type="button"
                onClick={() => navigate('/account')}
                className="ranum-btn rounded-full border border-[#F5DCE0]/65 px-6 py-3 text-xs font-semibold text-[#FFFDFB] hover:bg-white/15"
              >
                Cek Tier Membership
              </button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <TiltFrame maxDeg={2.8}>
              <ImageClipReveal className="overflow-hidden rounded-[28px] border border-[#F5DCE0]/35 shadow-2xl">
                <img
                  src="/images/bundles/bundle-royal-special.webp"
                  alt="RANUM Royal Special Edition 5 Pcs Gift Box"
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </ImageClipReveal>
            </TiltFrame>
          </div>
        </div>
      </section>

      {/* 6. SMOOTH HORIZONTAL PRODUCT CAROUSEL */}
      <section
        aria-roledescription="carousel"
        aria-label="Koleksi terbaru dan kurasi produk RANUM"
        className="ranum-container space-y-5"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9E727F]">
              Curated Collection Carousel
            </div>
            <h2 className="font-editorial text-3xl font-semibold text-[#3A2623] sm:text-4xl">
              Koleksi Terbaru Skincare &amp; Make Up
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollCarousel(-1)}
              aria-label="Produk sebelumnya"
              className="ranum-btn inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DFC8B2] bg-[#FFFDFB] text-[#3A2623] hover:border-[#B86B78] hover:text-[#B86B78]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel(1)}
              aria-label="Produk berikutnya"
              className="ranum-btn inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DFC8B2] bg-[#FFFDFB] text-[#3A2623] hover:border-[#B86B78] hover:text-[#B86B78]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={carouselRef}
          tabIndex={0}
          role="group"
          aria-label="Daftar produk unggulan"
          className="ranum-carousel flex gap-5 overflow-x-auto pb-2"
        >
          {carouselProducts.map((prod, idx) => (
            <div
              key={prod.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${idx + 1} dari ${carouselProducts.length}`}
              className="w-[290px] shrink-0 snap-start sm:w-[315px]"
            >
              <ProductCard product={prod} compact />
            </div>
          ))}
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          Menampilkan slide {activeSlideIdx + 1} dari {carouselProducts.length}
        </p>

        <nav aria-label="Pilih slide koleksi" className="flex items-center justify-center gap-2 pt-1">
          {carouselProducts.map((prod, idx) => {
            const active = idx === activeSlideIdx;
            return (
              <button
                key={prod.id}
                type="button"
                aria-label={`Lihat slide ${idx + 1}: ${prod.name}`}
                aria-current={active ? 'true' : undefined}
                onClick={() => jumpToSlide(idx)}
                className="flex h-6 items-center justify-center px-1"
              >
                <span
                  className={`block rounded-full transition-all ${
                    active ? 'h-2 w-7 bg-[#B86B78]' : 'h-2 w-2 bg-[#DFC8B2] hover:bg-[#B86B78]'
                  }`}
                />
              </button>
            );
          })}
        </nav>
      </section>

      {/* 7. 10 REALISTIC DIVERSE BEAUTY CONSULTANTS & BRAND STORYTELLING (ORGANIC EDITORIAL SPLIT) */}
      <section className="ranum-container space-y-6">
        <BotanicalDivider label="10 Beauty Consultant Indonesia & Jurnal Kecantikan" />

        <div className="grid gap-7 lg:grid-cols-12">
          <Reveal variant="slide-left" className="lg:col-span-8">
            <div className="flex h-full flex-col justify-between gap-6 rounded-[34px] border border-[#EADCD1] bg-[#FFFDFB] p-6 sm:p-9">
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF5EF] px-3 py-1 text-[11px] font-semibold text-[#1F6B43]">
                  <span className="h-2 w-2 rounded-full bg-[#1F6B43]" />
                  {onlineConsultantsCount} dari {consultants.length} Beauty Consultant Online Sekarang
                </div>
                <h2 className="font-editorial text-3xl font-semibold text-[#3A2623] sm:text-4xl">
                  10 Beauty Consultant Perempuan dengan Keahlian Beragam
                </h2>
                <p className="max-w-xl text-xs leading-relaxed text-[#7A655E]">
                  Temukan konsultan yang sesuai kebutuhan kulit dan gayamu—mulai dari skin barrier, acne-prone, glass-skin, hingga pencocokan shade kulit Indonesia langsung di ruang live chat.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-5">
                {consultants.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => navigate('/consultant')}
                    className="group cursor-pointer rounded-t-[48px] rounded-b-[20px] border border-[#F3E9E1] bg-[#FBF7F2] p-2.5 text-center transition-all hover:-translate-y-1 hover:border-[#B86B78] hover:bg-[#FCF3F5]"
                  >
                    <div className="mx-auto w-fit overflow-hidden rounded-full border-2 border-[#DFC8B2] transition-transform duration-300 group-hover:scale-105">
                      <ConsultantAvatar avatarKey={c.avatarKey} size={64} />
                    </div>
                    <div className="mt-2 truncate text-[11.5px] font-bold text-[#3A2623]">
                      {c.name.split(' ')[0]}
                    </div>
                    <div className="truncate text-[9.5px] text-[#B86B78]">{c.topicTags[0]}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F3E9E1] pt-4">
                <span className="text-[11px] text-[#7A655E]">
                  Edukasi kosmetik ramah &amp; personal &middot; Non-medis &middot; Privasi Beauty Profile terjaga
                </span>
                <button
                  type="button"
                  onClick={() => navigate('/consultant')}
                  className="ranum-btn ranum-btn-sheen inline-flex items-center gap-2 rounded-full bg-[#B86B78] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#9B515F]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Lihat Semua 10 Konsultan
                </button>
              </div>
            </div>
          </Reveal>

          <Reveal variant="slide-right" delayMs={100} className="lg:col-span-4">
            <div className="flex h-full flex-col justify-between rounded-t-[130px] rounded-b-[34px] border border-[#E5C5CC] bg-gradient-to-b from-[#FCF3F5] via-[#F7E6EA] to-[#EFE0D4] p-7 text-center sm:p-8">
              <div className="space-y-3 pt-4">
                <BrandLogo variant="symbol" className="mx-auto h-11 w-11 object-contain" />
                <div className="inline-flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#9E727F]">
                  <ShieldCheck className="h-4 w-4 text-[#B86B78]" /> Filosofi RANUM
                </div>
                <h3 className="font-editorial text-3xl font-semibold leading-tight text-[#3A2623]">
                  Transparan, Lembut, &amp; Terkurasi untuk Kulit Tropis
                </h3>
                <p className="text-xs leading-relaxed text-[#7A655E]">
                  Setiap formula RANUM dilengkapi komposisi INCI terbuka, notifikasi BPOM, PAO, serta kontrol stok FEFO dari gudang hingga tiba di tanganmu.
                </p>
              </div>
              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate('/beauty-guide')}
                  className="ranum-btn rounded-full bg-[#3A2623] px-5 py-2.5 text-xs font-semibold text-[#FFFDFB] hover:bg-[#B86B78]"
                >
                  Susun Rutinitas Kulit
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/makeup')}
                  className="ranum-btn rounded-full border border-[#DFC8B2] bg-[#FFFDFB] px-5 py-2.5 text-xs font-semibold text-[#3A2623] hover:border-[#B86B78]"
                >
                  Coba Virtual Shade Finder
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 8. EDITORIAL MAGAZINE BEAUTY JOURNAL (ASYMMETRIC SPREAD) */}
      <section className="ranum-container space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9E727F]">
              Editorial Beauty Journal
            </div>
            <h2 className="font-editorial text-3xl font-semibold text-[#3A2623]">
              Panduan Kulit &amp; Rona Alami
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/beauty-guide')}
            className="text-xs font-bold text-[#B86B78] hover:underline"
          >
            Buka Beauty Guide &rarr;
          </button>
        </div>

        <div className="grid gap-5 md:grid-cols-12">
          {publishedArticles[0] && (
            <Reveal className="md:col-span-6">
              <article
                onClick={() => navigate('/beauty-guide')}
                className="ranum-hover-card flex h-full cursor-pointer flex-col justify-between rounded-[30px] border border-[#EADCD1] bg-[#FFFDFB] p-7"
              >
                <div>
                  <span className="rounded-full bg-[#FCF3F5] px-3 py-1 text-[10.5px] font-bold text-[#B86B78]">
                    {publishedArticles[0].category} &middot; {publishedArticles[0].readMinutes} mnt baca
                  </span>
                  <h3 className="mt-3 font-editorial text-3xl font-semibold leading-snug text-[#3A2623]">
                    {publishedArticles[0].title}
                  </h3>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#7A655E]">
                    {publishedArticles[0].excerpt}
                  </p>
                </div>
                <div className="mt-5 text-xs font-bold text-[#B86B78]">Baca Artikel Utama &rarr;</div>
              </article>
            </Reveal>
          )}

          <div className="grid gap-5 sm:grid-cols-2 md:col-span-6">
            {publishedArticles.slice(1, 3).map((art, idx) => (
              <Reveal key={art.id} delayMs={idx * 90}>
                <article
                  onClick={() => navigate('/beauty-guide')}
                  className="ranum-hover-card flex h-full cursor-pointer flex-col justify-between rounded-[26px] border border-[#EADCD1] bg-[#FCF3F5]/65 p-6"
                >
                  <div>
                    <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[#9E727F]">
                      {art.category} &middot; {art.readMinutes} mnt
                    </div>
                    <h3 className="mt-2 font-editorial text-2xl font-semibold leading-snug text-[#3A2623]">
                      {art.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#7A655E]">{art.excerpt}</p>
                  </div>
                  <div className="mt-4 text-[11.5px] font-bold text-[#B86B78]">Baca Selengkapnya &rarr;</div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
