import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Gift,
  MessageCircle,
  Palette,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
} from 'lucide-react';
import { useRanum } from '../context/RanumStore';
import type { MakeupLook } from '../types';
import { ProductCard } from '../components/ProductCard';
import { BundleShowcaseCard } from '../components/BundleShowcaseCard';
import { SwatchGallerySection } from '../components/SwatchGallerySection';
import { ConsultantAvatar } from '../components/ConsultantAvatar';
import { BrandLogo } from '../components/BrandLogo';
import {
  AnimatedHeading,
  BotanicalDivider,
  CharacterReveal,
  CountUpNumber,
  GradientShimmerText,
  ImageClipReveal,
  LuxuryBackdropOrnament,
  Reveal,
  RotatingAccent,
  SlideDrawer,
  SlidingTabs,
  SoftParallax,
  TiltFrame,
} from '../components/MotionPrimitives';
import { formatIDR } from '../utils/format';

type BundleTab = 'Semua' | 'skincare' | 'makeup';

export const HomePage: React.FC = () => {
  const {
    navigate,
    products,
    banners,
    consultants,
    articles,
    skincareSets,
    makeupLooks,
    overloadConfig,
    addToCart,
    pushToast,
  } = useRanum();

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
  const [bundleTab, setBundleTab] = useState<BundleTab>('Semua');
  const [showAllBundles, setShowAllBundles] = useState(false);

  const filteredBundles = useMemo(
    () =>
      bundleTab === 'Semua'
        ? activeBundles
        : activeBundles.filter((b) => b.bundleLine === bundleTab),
    [activeBundles, bundleTab]
  );
  const visibleBundles = showAllBundles ? filteredBundles : filteredBundles.slice(0, 6);

  const publishedArticles = useMemo(
    () => articles.filter((a) => a.status === 'published'),
    [articles]
  );
  const onlineConsultantsCount = consultants.filter((c) => c.status === 'online').length;

  const [selectedLook, setSelectedLook] = useState<MakeupLook | null>(null);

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
    const cardW = el.firstElementChild ? (el.firstElementChild as HTMLElement).offsetWidth + 16 : 290;
    el.scrollTo({ left: nextIdx * cardW, behavior: 'smooth' });
  };

  const jumpToSlide = (idx: number) => {
    const el = carouselRef.current;
    if (!el) return;
    setActiveSlideIdx(idx);
    const cardW = el.firstElementChild ? (el.firstElementChild as HTMLElement).offsetWidth + 16 : 290;
    el.scrollTo({ left: idx * cardW, behavior: 'smooth' });
  };

  const shopFullLook = (look: MakeupLook) => {
    look.productIds.forEach((pid) => {
      const p = products.find((x) => x.id === pid);
      const v = p?.variants.find((vr) => vr.active && vr.stockAvailable > 0) ?? p?.variants[0];
      if (p && v) addToCart(p.id, v.id, 1);
    });
    pushToast('success', `Seluruh produk pada "${look.title}" ditambahkan ke tas belanja.`);
  };

  const selectedLookTotal = useMemo(() => {
    if (!selectedLook) return 0;
    return selectedLook.shadesUsed.reduce((sum, item) => {
      const prod = products.find((p) => p.id === item.productId);
      return sum + (prod?.variants[0]?.price ?? 0);
    }, 0);
  }, [selectedLook, products]);

  const bundleTabItems: { id: BundleTab; label: string; count: number }[] = [
    { id: 'Semua', label: 'Semua Bundle', count: activeBundles.length },
    {
      id: 'skincare',
      label: 'Skincare Bundle',
      count: activeBundles.filter((b) => b.bundleLine === 'skincare').length,
    },
    {
      id: 'makeup',
      label: 'Makeup Bundle',
      count: activeBundles.filter((b) => b.bundleLine === 'makeup').length,
    },
  ];

  return (
    <div className="overflow-x-clip pb-0">
      {/* Live Shipping Overload Notice */}
      {overloadConfig.active && (
        <div className="border-b border-[#EBC687] bg-[#FEF5E6]">
          <div className="ranum-container flex flex-wrap items-center justify-between gap-2 py-2 text-xs text-[#74420A]">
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

      <div className="space-y-12 lg:space-y-14">
        {/* A. PROPORTIONAL EDITORIAL HERO SECTION (Balanced Typography & Compact Height) */}
        <section className="ranum-container pt-4 lg:pt-6">
          <div className="ranum-grad-hero relative overflow-hidden rounded-[28px] border border-[#E5C5CC] p-5 sm:p-8 lg:p-10">
            <LuxuryBackdropOrnament variant="both" />

            <div className="relative z-[1] grid items-center gap-8 lg:grid-cols-12">
              <div className="animate-editorial-enter min-w-0 space-y-4 lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C5CC] bg-[#FFFDFB]/92 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#9E727F]">
                    <Sparkles className="h-3 w-3 text-[#B86B78]" />
                    <CharacterReveal text="INDONESIAN SOFT-LUXURY BEAUTY HOUSE" />
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B86B78]">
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
                  className="font-editorial text-3xl font-semibold leading-[1.06] tracking-tight text-[#3A2623] sm:text-4xl xl:text-[52px]"
                />

                <p className="max-w-xl text-xs leading-relaxed text-[#7A655E] sm:text-sm">
                  {activeBanner.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => navigate('/skincare')}
                    className="ranum-btn ranum-btn-sheen inline-flex items-center gap-2 rounded-full bg-[#B86B78] px-6 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-[#9B515F] sm:text-sm"
                  >
                    {activeBanner.ctaPrimary}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/makeup')}
                    className="ranum-btn inline-flex items-center gap-2 rounded-full border border-[#DFC8B2] bg-[#FFFDFB] px-6 py-2.5 text-xs font-semibold text-[#3A2623] hover:border-[#B86B78] hover:text-[#B86B78] sm:text-sm"
                  >
                    {activeBanner.ctaSecondary}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/beauty-guide')}
                    className="inline-flex items-center gap-1 px-2 py-2 text-xs font-semibold text-[#B86B78] hover:underline"
                  >
                    Skin Type Quiz &rarr;
                  </button>
                </div>

                {/* Proportional Metrics Strip */}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#EADCD1] pt-4">
                  <div>
                    <div className="font-editorial text-2xl font-bold text-[#3A2623]">
                      <CountUpNumber value={published.length} suffix=" Produk" />
                    </div>
                    <div className="text-[10.5px] uppercase tracking-wider text-[#9E727F]">Kemasan Resmi RANUM</div>
                  </div>
                  <span aria-hidden="true" className="hidden h-7 w-px bg-[#DFC8B2] sm:block" />
                  <div>
                    <div className="font-editorial text-2xl font-bold text-[#B86B78]">
                      <CountUpNumber value={totalVariants} suffix="+" />
                    </div>
                    <div className="text-[10.5px] uppercase tracking-wider text-[#9E727F]">Variasi Formula &amp; Shade</div>
                  </div>
                  <span aria-hidden="true" className="hidden h-7 w-px bg-[#DFC8B2] sm:block" />
                  <div>
                    <div className="font-editorial text-2xl font-bold text-[#3A2623]">
                      <CountUpNumber value={activeBundles.length} suffix=" Bundle" />
                    </div>
                    <div className="text-[10.5px] uppercase tracking-wider text-[#9E727F]">10 Skincare &middot; 10 Make Up</div>
                  </div>
                </div>
              </div>

              {/* Clean Proportional Editorial Portrait (Never overshadows copy or clips badge!) */}
              <div className="animate-hero-reveal relative flex min-w-0 justify-center lg:col-span-5 lg:justify-end">
                <SoftParallax strength={8} className="relative w-full max-w-[360px]">
                  <div className="overflow-hidden rounded-[24px] border-2 border-white bg-[#F5DCE0]/40 shadow-md">
                    <img
                      src="/images/hero-editorial.webp"
                      alt="RANUM Beauty Editorial Campaign"
                      fetchPriority="high"
                      width={360}
                      height={363}
                      className="aspect-square w-full object-cover"
                    />
                  </div>

                  <TiltFrame maxDeg={2.5} className="mt-3 sm:-ml-8 sm:-mt-12 sm:relative sm:z-10 sm:max-w-[310px]">
                    <div
                      onClick={() => navigate('/product/silk-matte-cushion-spf-35')}
                      className="flex cursor-pointer items-center gap-3 rounded-[18px] border border-[#EADCD1] bg-[#FFFDFB]/96 p-3 shadow-md"
                    >
                      <img
                        src="/images/products/mk-cushion.webp"
                        alt="RANUM Silk Matte Cushion"
                        className="ranum-packshot-stage h-12 w-12 shrink-0 rounded-xl bg-[#FBF7F2] object-contain p-1"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[9.5px] font-bold uppercase tracking-wider text-[#B86B78]">
                          Signature Bestseller
                        </div>
                        <div className="truncate text-xs font-bold text-[#3A2623]">
                          Silk Matte Cushion SPF 45
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-[#7A655E]">
                          <span className="inline-flex items-center gap-0.5 font-bold text-[#3A2623]">
                            <Star className="h-3 w-3 fill-[#D99B43] text-[#D99B43]" /> 4.9
                          </span>
                          <span>&middot; 6 Shade Indonesia</span>
                        </div>
                      </div>
                    </div>
                  </TiltFrame>
                </SoftParallax>
              </div>
            </div>
          </div>
        </section>

        {/* B. BRAND INTRODUCTION — CLEAN 3-PILLAR EDITORIAL BAND */}
        <section className="ranum-container">
          <Reveal variant="fade">
            <div className="grid items-center gap-6 border-y border-[#EADCD1] py-7 lg:grid-cols-12">
              <div className="space-y-2 lg:col-span-5">
                <div className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#B86B78]">
                  <ShieldCheck className="h-3.5 w-3.5" /> Filosofi Rumah Kecantikan RANUM
                </div>
                <h2 className="font-editorial text-2xl font-semibold leading-snug text-[#3A2623] sm:text-3xl">
                  Diracik untuk Iklim Tropis &amp; Keberagaman Rona Kulit Indonesia.
                </h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
                {[
                  {
                    num: '01',
                    title: 'Transparan & Teruji BPOM',
                    desc: 'Komposisi INCI terbuka, notifikasi BPOM, PAO, dan kesegaran batch terjaga.',
                  },
                  {
                    num: '02',
                    title: 'Kalibrasi 6 Skin Tone',
                    desc: 'Swatch kulit tangan asli Fair hingga Deep agar pilihan shade akurat.',
                  },
                  {
                    num: '03',
                    title: '10 Beauty Consultant',
                    desc: 'Pendampingan personal gratis via Live Chat & Routine Builder.',
                  },
                ].map((item) => (
                  <div key={item.num} className="space-y-1 border-l border-[#DFC8B2] pl-3.5">
                    <div className="font-editorial text-xl font-bold text-[#B86B78]">{item.num}</div>
                    <h3 className="text-xs font-bold text-[#3A2623]">{item.title}</h3>
                    <p className="text-[11.5px] leading-relaxed text-[#7A655E]">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </section>

        {/* C. FEATURED PRODUCTS (PROPORTIONAL, NON-CLIPPING MAGAZINE SHOWCASE) */}
        {spotlightProduct && activeSpotlightVar && (
          <section className="ranum-container space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#9E727F]">
                  Featured Products
                </div>
                <h2 className="font-editorial text-2xl font-semibold text-[#3A2623] sm:text-3xl">
                  Pilihan Utama &amp; Best Seller RANUM
                </h2>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/skincare')}
                  className="ranum-btn rounded-full border border-[#DFC8B2] bg-[#FFFDFB] px-4 py-1.5 text-xs font-semibold text-[#3A2623] hover:border-[#B86B78] hover:text-[#B86B78]"
                >
                  Skincare (10)
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/makeup')}
                  className="ranum-btn rounded-full border border-[#DFC8B2] bg-[#FFFDFB] px-4 py-1.5 text-xs font-semibold text-[#3A2623] hover:border-[#B86B78] hover:text-[#B86B78]"
                >
                  Make Up (26)
                </button>
              </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-12">
              <Reveal variant="zoom" className="lg:col-span-5">
                <TiltFrame maxDeg={2} className="h-full">
                  <div className="ranum-grad-blush-up flex h-full flex-col justify-between rounded-[24px] border border-[#E5C5CC] p-5">
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-[#B86B78] px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                          Spotlight &middot; Make Up
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#3A2623]">
                          <Star className="h-3.5 w-3.5 fill-[#D99B43] text-[#D99B43]" />
                          {spotlightProduct.rating.toFixed(1)} ({spotlightProduct.reviewCount})
                        </span>
                      </div>

                      <div
                        onClick={() => navigate(`/product/${spotlightProduct.slug}`)}
                        className="ranum-packshot-stage relative cursor-pointer overflow-hidden rounded-[18px] bg-[#FFFDFB] p-4"
                      >
                        {activeSpotlightVar.swatchHex && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -bottom-8 left-1/2 h-24 w-40 -translate-x-1/2 rounded-full opacity-30 blur-2xl transition-colors duration-300"
                            style={{ backgroundColor: activeSpotlightVar.swatchHex }}
                          />
                        )}
                        <img
                          key={spotlightSwap}
                          src={spotlightProduct.images[0]}
                          alt={spotlightProduct.name}
                          className="ranum-variant-swap relative z-[1] mx-auto h-52 w-full object-contain transition-transform duration-500 hover:scale-105"
                        />
                      </div>

                      <div>
                        <h3
                          onClick={() => navigate(`/product/${spotlightProduct.slug}`)}
                          className="cursor-pointer font-editorial text-2xl font-semibold text-[#3A2623] hover:text-[#B86B78]"
                        >
                          {spotlightProduct.name}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#7A655E]">
                          {spotlightProduct.description}
                        </p>
                      </div>

                      <div className="space-y-2 rounded-xl border border-[#EADCD1] bg-[#FFFDFB]/92 p-3">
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
                              className={`h-6 w-6 rounded-full border transition-all duration-200 ${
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

                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#EADCD1] pt-3.5">
                      <div>
                        <div className="tnum text-lg font-bold text-[#3A2623]">{formatIDR(activeSpotlightVar.price)}</div>
                        <div className="text-[10.5px] text-[#1F6B43]">Stok {activeSpotlightVar.stockAvailable} pcs &middot; BPOM {spotlightProduct.bpomCode}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => addToCart(spotlightProduct.id, activeSpotlightVar.id, 1)}
                        className="ranum-btn ranum-btn-sheen inline-flex items-center gap-1.5 rounded-full bg-[#B86B78] px-4 py-2 text-xs font-semibold text-white hover:bg-[#9B515F]"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" /> + Tas
                      </button>
                    </div>
                  </div>
                </TiltFrame>
              </Reveal>

              <div className="grid min-w-0 gap-4 sm:grid-cols-2 lg:col-span-7">
                {secondaryBestSellers.map((prod, idx) => (
                  <Reveal key={prod.id} delayMs={idx * 60}>
                    <ProductCard product={prod} compact />
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* D. SKINCARE & MAKE UP CATEGORY SHOWCASE (BALANCED, NON-CLIPPING SPLIT) */}
        <section className="ranum-container space-y-5">
          <BotanicalDivider label="Dua Ruang Belanja Utama" />

          <div className="grid gap-5 lg:grid-cols-12">
            <Reveal variant="slide-left" className="lg:col-span-6">
              <div
                onClick={() => navigate('/skincare')}
                className="ranum-grad-peach-up ranum-hover-card group grid h-full cursor-pointer items-center gap-5 overflow-hidden rounded-[24px] border border-[#EADCD1] p-5 sm:grid-cols-12 sm:p-6"
              >
                <div className="space-y-2.5 sm:col-span-6">
                  <span className="inline-block rounded-full bg-[#FFFDFB] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#B86B78]">
                    10 Kategori Skincare
                  </span>
                  <h2 className="font-editorial text-2xl font-semibold leading-tight text-[#3A2623] sm:text-3xl">
                    Toko Skincare RANUM
                  </h2>
                  <p className="text-xs leading-relaxed text-[#7A655E]">
                    Cleanser, Toner, Ceramide Serum, Moisturizer, Sunscreen SPF 50+, hingga Acne Care dengan variasi formula lengkap.
                  </p>
                  <div className="pt-1 text-xs font-bold text-[#B86B78] group-hover:underline">
                    Jelajahi Skincare &rarr;
                  </div>
                </div>
                <div className="sm:col-span-6">
                  <ImageClipReveal className="overflow-hidden rounded-[18px] border-2 border-white bg-[#FBF7F2] shadow-xs">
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

            <Reveal variant="slide-right" delayMs={80} className="lg:col-span-6">
              <div
                onClick={() => navigate('/makeup')}
                className="ranum-grad-blush-up ranum-hover-card group grid h-full cursor-pointer items-center gap-5 overflow-hidden rounded-[24px] border border-[#E5C5CC] p-5 sm:grid-cols-12 sm:p-6"
              >
                <div className="space-y-2.5 sm:col-span-6">
                  <span className="inline-block rounded-full bg-[#B86B78] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    26 Kategori Make Up
                  </span>
                  <h2 className="font-editorial text-2xl font-semibold leading-tight text-[#3A2623] sm:text-3xl">
                    Toko Make Up RANUM
                  </h2>
                  <p className="text-xs leading-relaxed text-[#7A655E]">
                    Face (12), Eye (8), &amp; Lip Makeup (6) dengan filter checkbox akurat, 18 swatch kulit asli, &amp; Virtual Shade Finder.
                  </p>
                  <div className="pt-1 text-xs font-bold text-[#9B515F] group-hover:underline">
                    Buka Katalog Make Up &rarr;
                  </div>
                </div>
                <div className="sm:col-span-6">
                  <ImageClipReveal className="overflow-hidden rounded-[18px] border-2 border-white bg-white/80 shadow-xs">
                    <img
                      src="/images/banner-makeup.webp"
                      alt="Koleksi Make Up RANUM HD"
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </ImageClipReveal>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* E. 20 CURATED SKINCARE & MAKEUP BUNDLES (10 SKINCARE + 10 MAKEUP) */}
        <section className="ranum-container space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-[#B86B78]">
                <Gift className="h-3.5 w-3.5" /> 10 Skincare Bundle &middot; 10 Makeup Bundle
              </div>
              <h2 className="font-editorial text-2xl font-semibold text-[#3A2623] sm:text-4xl">
                20 Paket Bundle <GradientShimmerText>Terkurasi RANUM</GradientShimmerText>
              </h2>
              <p className="max-w-2xl text-xs leading-relaxed text-[#7A655E]">
                Dirancang khusus sesuai kebutuhan kulit dan gaya riasan — setiap paket tampil dengan foto produk asli di dalamnya, harga terhitung otomatis dari katalog, dan alokasi stok FEFO.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/promo')}
              className="ranum-btn rounded-full border border-[#DFC8B2] bg-[#FFFDFB] px-4 py-2 text-xs font-semibold text-[#3A2623] hover:border-[#B86B78] hover:text-[#B86B78]"
            >
              Semua Promo &amp; 20 Bundle &rarr;
            </button>
          </div>

          <SlidingTabs
            items={bundleTabItems}
            value={bundleTab}
            onChange={(next) => {
              setBundleTab(next);
              setShowAllBundles(false);
            }}
          />

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleBundles.map((bundle, idx) => (
              <Reveal key={bundle.id} delayMs={Math.min(idx, 5) * 45}>
                <BundleShowcaseCard bundle={bundle} />
              </Reveal>
            ))}
          </div>

          {filteredBundles.length > 6 && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setShowAllBundles((s) => !s)}
                className="ranum-btn rounded-full border border-[#B86B78] bg-[#FFFDFB] px-6 py-2.5 text-xs font-bold text-[#B86B78] hover:bg-[#FCF3F5]"
              >
                {showAllBundles
                  ? 'Tampilkan Ringkas (6 Paket)'
                  : `Lihat Semua ${filteredBundles.length} Paket Bundle →`}
              </button>
            </div>
          )}
        </section>

        {/* F. MAKEUP LOOK INSPIRATION & SHOP THIS LOOK (NON-CLIPPING REAL MODEL FACES!) */}
        <section className="ranum-container space-y-5">
          <BotanicalDivider label="Makeup Look Inspiration · Model Asli" />

          <div className="ranum-grad-blush-up relative overflow-hidden rounded-[28px] border border-[#E5C5CC] p-5 sm:p-8">
            <LuxuryBackdropOrnament variant="left" />

            <div className="relative z-[1] space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-[#B86B78]">
                    <Palette className="h-3.5 w-3.5" /> Beauty Portrait Lookbook
                  </div>
                  <h2 className="mt-0.5 font-editorial text-2xl font-semibold text-[#3A2623] sm:text-3xl">
                    Inspirasi Riasan &amp; Shop This Look
                  </h2>
                  <p className="mt-1 max-w-2xl text-xs text-[#7A655E]">
                    Klik tampilan model di bawah untuk melihat produk RANUM yang digunakan, kode shade, harga satuan &amp; total, serta urutan aplikasi.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/makeup')}
                  className="ranum-btn rounded-full bg-[#B86B78] px-4 py-2 text-xs font-semibold text-white hover:bg-[#9B515F]"
                >
                  Lihat Semua 8 Look &rarr;
                </button>
              </div>

              {/* Clean Non-Clipping Cards (No aggressive oval cutoffs!) */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {makeupLooks.slice(0, 4).map((look, idx) => (
                  <Reveal key={look.id} delayMs={idx * 65}>
                    <button
                      type="button"
                      onClick={() => setSelectedLook(look)}
                      className="ranum-hover-card ranum-view-scroll group flex h-full w-full flex-col overflow-hidden rounded-[20px] border border-[#EADCD1] bg-[#FFFDFB] text-left"
                    >
                      <div className="relative overflow-hidden">
                        <img
                          src={look.image}
                          alt={`${look.title} — ${look.category}`}
                          loading="lazy"
                          className="aspect-[4/3] w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                        />
                        <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#3A2623]/82 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                          {look.category}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <h3 className="font-editorial text-xl font-semibold text-[#3A2623] group-hover:text-[#B86B78]">
                            {look.title}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-[#7A655E]">
                            {look.description}
                          </p>
                        </div>
                        <div className="mt-3 flex items-center justify-between border-t border-[#F3E9E1] pt-2.5 text-[11px] font-bold text-[#B86B78]">
                          <span>{look.shadesUsed.length} Produk</span>
                          <span>Shop This Look &rarr;</span>
                        </div>
                      </div>
                    </button>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* G. MAKEUP SWATCH GALLERY ON LANDING PAGE (INITIAL MAX 6 + "LIHAT SELENGKAPNYA" TO ALL 18!) */}
        <section className="ranum-container">
          <SwatchGallerySection compactHeading id="home-swatch-gallery" />
        </section>

        {/* H. CURATED PRODUCT CAROUSEL */}
        <section
          aria-roledescription="carousel"
          aria-label="Koleksi terbaru dan kurasi produk RANUM"
          className="ranum-container space-y-4"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#9E727F]">
                Curated Collection Carousel
              </div>
              <h2 className="font-editorial text-2xl font-semibold text-[#3A2623] sm:text-3xl">
                Koleksi Terbaru Skincare &amp; Make Up
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollCarousel(-1)}
                aria-label="Produk sebelumnya"
                className="ranum-btn inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DFC8B2] bg-[#FFFDFB] text-[#3A2623] hover:border-[#B86B78] hover:text-[#B86B78]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel(1)}
                aria-label="Produk berikutnya"
                className="ranum-btn inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DFC8B2] bg-[#FFFDFB] text-[#3A2623] hover:border-[#B86B78] hover:text-[#B86B78]"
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
            className="ranum-carousel flex gap-4 overflow-x-auto pb-2"
          >
            {carouselProducts.map((prod, idx) => (
              <div
                key={prod.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${idx + 1} dari ${carouselProducts.length}`}
                className="w-[270px] shrink-0 snap-start sm:w-[290px]"
              >
                <ProductCard product={prod} compact />
              </div>
            ))}
          </div>

          <p className="sr-only" role="status" aria-live="polite">
            Menampilkan slide {activeSlideIdx + 1} dari {carouselProducts.length}
          </p>

          <nav aria-label="Pilih slide koleksi" className="flex items-center justify-center gap-1.5">
            {carouselProducts.map((prod, idx) => {
              const active = idx === activeSlideIdx;
              return (
                <button
                  key={prod.id}
                  type="button"
                  aria-label={`Lihat slide ${idx + 1}: ${prod.name}`}
                  aria-current={active ? 'true' : undefined}
                  onClick={() => jumpToSlide(idx)}
                  className="flex h-5 items-center justify-center px-1"
                >
                  <span
                    className={`block rounded-full transition-all ${
                      active ? 'h-1.5 w-6 bg-[#B86B78]' : 'h-1.5 w-1.5 bg-[#DFC8B2] hover:bg-[#B86B78]'
                    }`}
                  />
                </button>
              );
            })}
          </nav>
        </section>

        {/* I. 10 DIVERSE NATURAL INDONESIAN BEAUTY CONSULTANTS */}
        <section className="ranum-container space-y-5">
          <BotanicalDivider label="10 Beauty Consultant Indonesia" />

          <div className="grid gap-5 lg:grid-cols-12">
            <Reveal variant="slide-left" className="lg:col-span-8">
              <div className="flex h-full flex-col justify-between gap-5 rounded-[26px] border border-[#EADCD1] bg-[#FFFDFB] p-5 sm:p-7">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF5EF] px-3 py-0.5 text-[10.5px] font-semibold text-[#1F6B43]">
                    <span className="h-2 w-2 rounded-full bg-[#1F6B43]" />
                    {onlineConsultantsCount} dari {consultants.length} Beauty Consultant Online
                  </div>
                  <h2 className="font-editorial text-2xl font-semibold text-[#3A2623] sm:text-3xl">
                    10 Beauty Consultant Perempuan Indonesia
                  </h2>
                  <p className="max-w-xl text-xs leading-relaxed text-[#7A655E]">
                    Tim konsultan dari beragam latar belakang Nusantara siap mendampingi pemilihan skincare, rutinitas harian, hingga pencocokan shade make up.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {consultants.map((c) => (
                    <div
                      key={c.id}
                      onClick={() => navigate('/consultant')}
                      className="group cursor-pointer rounded-[18px] border border-[#F3E9E1] bg-[#FBF7F2] p-2.5 text-center transition-all hover:-translate-y-1 hover:border-[#B86B78] hover:bg-[#FCF3F5]"
                    >
                      <div className="mx-auto w-fit overflow-hidden rounded-full border-2 border-[#DFC8B2] transition-transform duration-300 group-hover:scale-105">
                        <ConsultantAvatar avatarKey={c.avatarKey} size={58} />
                      </div>
                      <div className="mt-2 truncate text-[11px] font-bold text-[#3A2623]">
                        {c.name.split(' ')[0]}
                      </div>
                      <div className="truncate text-[9.5px] text-[#B86B78]">{c.topicTags[0]}</div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F3E9E1] pt-3.5">
                  <span className="text-[11px] text-[#7A655E]">
                    Edukasi kosmetik ramah &middot; Non-medis &middot; Privasi Beauty Profile terjaga
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate('/consultant')}
                    className="ranum-btn ranum-btn-sheen inline-flex items-center gap-2 rounded-full bg-[#B86B78] px-4 py-2 text-xs font-semibold text-white hover:bg-[#9B515F]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Lihat Semua 10 Konsultan
                  </button>
                </div>
              </div>
            </Reveal>

            <Reveal variant="slide-right" delayMs={80} className="lg:col-span-4">
              <div className="ranum-grad-peach-up flex h-full flex-col justify-between rounded-[26px] border border-[#E5C5CC] p-6 text-center">
                <div className="space-y-2.5 pt-2">
                  <BrandLogo variant="symbol" className="mx-auto h-10 w-10 object-contain" />
                  <div className="inline-flex items-center justify-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#9E727F]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#B86B78]" /> Layanan Personal
                  </div>
                  <h3 className="font-editorial text-2xl font-semibold leading-tight text-[#3A2623]">
                    Konsultasi Kulit &amp; Shade Tanpa Bingung
                  </h3>
                  <p className="text-xs leading-relaxed text-[#7A655E]">
                    Bagikan Beauty Profile secara opsional agar konsultan mengirim rekomendasi produk &amp; shade langsung di ruang chat.
                  </p>
                </div>
                <div className="mt-5 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('/beauty-guide')}
                    className="ranum-btn rounded-full bg-[#3A2623] px-4 py-2 text-xs font-semibold text-[#FFFDFB] hover:bg-[#B86B78]"
                  >
                    Susun Rutinitas Kulit
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/makeup')}
                    className="ranum-btn rounded-full border border-[#DFC8B2] bg-[#FFFDFB] px-4 py-2 text-xs font-semibold text-[#3A2623] hover:border-[#B86B78]"
                  >
                    Virtual Shade Finder
                  </button>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* J. EDITORIAL BEAUTY ARTICLES (10 COMPREHENSIVE ARTICLES OPENING /article/:slug) */}
        <section className="ranum-container space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-[#B86B78]">
                <BookOpen className="h-3.5 w-3.5" /> {publishedArticles.length} Artikel Kecantikan
              </div>
              <h2 className="font-editorial text-2xl font-semibold text-[#3A2623] sm:text-3xl">
                Jurnal Edukasi Kulit &amp; Rona Alami
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/beauty-guide')}
              className="text-xs font-bold text-[#B86B78] hover:underline"
            >
              Semua {publishedArticles.length} Artikel &rarr;
            </button>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            {publishedArticles[0] && (
              <Reveal className="lg:col-span-6">
                <article
                  onClick={() => navigate(`/article/${publishedArticles[0].slug}`)}
                  className="ranum-hover-card group flex h-full cursor-pointer flex-col overflow-hidden rounded-[24px] border border-[#EADCD1] bg-[#FFFDFB]"
                >
                  <div className="overflow-hidden">
                    <img
                      src={publishedArticles[0].coverImage}
                      alt={publishedArticles[0].title}
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center gap-2 text-[10.5px] font-semibold text-[#B86B78]">
                        <span className="rounded-full bg-[#FCF3F5] px-2.5 py-0.5">{publishedArticles[0].category}</span>
                        <span className="inline-flex items-center gap-1 text-[#7A655E]">
                          <Clock className="h-3 w-3" /> {publishedArticles[0].readMinutes} mnt
                        </span>
                      </div>
                      <h3 className="mt-2 font-editorial text-2xl font-semibold leading-snug text-[#3A2623] group-hover:text-[#B86B78]">
                        {publishedArticles[0].title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#7A655E]">
                        {publishedArticles[0].excerpt}
                      </p>
                    </div>
                    <div className="mt-3 text-xs font-bold text-[#B86B78]">Baca Artikel Lengkap &rarr;</div>
                  </div>
                </article>
              </Reveal>
            )}

            <div className="flex flex-col justify-between gap-3.5 lg:col-span-6">
              {publishedArticles.slice(1, 4).map((art, idx) => (
                <Reveal key={art.id} delayMs={idx * 65}>
                  <article
                    onClick={() => navigate(`/article/${art.slug}`)}
                    className="ranum-hover-card group grid cursor-pointer items-center gap-3.5 overflow-hidden rounded-[20px] border border-[#EADCD1] bg-[#FFFDFB] p-3 sm:grid-cols-12"
                  >
                    <div className="overflow-hidden rounded-[14px] sm:col-span-4">
                      <img
                        src={art.coverImage}
                        alt={art.title}
                        loading="lazy"
                        className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="space-y-1 sm:col-span-8">
                      <div className="flex items-center gap-2 text-[10px] font-semibold">
                        <span className="text-[#B86B78]">{art.category}</span>
                        <span className="text-[#7A655E]">&middot; {art.readMinutes} mnt</span>
                      </div>
                      <h3 className="font-editorial text-lg font-semibold leading-snug text-[#3A2623] group-hover:text-[#B86B78]">
                        {art.title}
                      </h3>
                      <p className="line-clamp-2 text-[11.5px] text-[#7A655E]">{art.excerpt}</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 rounded-[18px] border border-[#EADCD1] bg-[#FFFDFB] p-3.5">
            <span className="mr-1 text-[10.5px] font-bold uppercase tracking-wider text-[#9E727F]">
              Artikel Lainnya:
            </span>
            {publishedArticles.slice(4, 10).map((art) => (
              <button
                key={art.id}
                type="button"
                onClick={() => navigate(`/article/${art.slug}`)}
                className="ranum-btn rounded-full border border-[#EADCD1] bg-[#FBF7F2] px-3 py-1 text-[11.5px] font-medium text-[#3A2623] hover:border-[#B86B78] hover:text-[#B86B78]"
              >
                {art.title}
              </button>
            ))}
          </div>
        </section>

        {/* K. MEMBERSHIP & SPECIAL EDITION PROMOTION (COMPACT PROPORTIONAL FULL-WIDTH BAND) */}
        <section className="ranum-grad-rosewood-up relative overflow-hidden py-10 text-[#FFFDFB]">
          <LuxuryBackdropOrnament variant="left" />
          <div className="ranum-container relative z-[1] grid items-center gap-7 lg:grid-cols-12">
            <div className="space-y-3.5 lg:col-span-7">
              <div className="flex items-center gap-2.5">
                <BrandLogo variant="secondary-light" className="h-6 w-auto object-contain" />
                <span className="rounded-full border border-[#F5DCE0]/40 bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-[#FCF3F5]">
                  Membership &amp; Complete Sets
                </span>
              </div>
              <h2 className="font-editorial text-3xl font-semibold leading-tight sm:text-4xl">
                Hemat Hingga 22% di 20 Paket Bundle &amp; Multiplier Poin 1,5&times;
              </h2>
              <p className="max-w-xl text-xs leading-relaxed text-[#F5DCE0] sm:text-sm">
                Kumpulkan poin resmi dari setiap pesanan (Bronze 1&times;, Silver 1,25&times;, Gold 1,5&times;) dan tukarkan menjadi voucher belanja atau paket skincare &amp; makeup pilihan.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/promo')}
                  className="ranum-btn ranum-btn-sheen rounded-full bg-[#FFFDFB] px-5 py-2.5 text-xs font-bold text-[#3A2623] hover:bg-white"
                >
                  Eksplor 20 Paket Bundle &rarr;
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/account')}
                  className="ranum-btn rounded-full border border-[#F5DCE0]/65 px-5 py-2.5 text-xs font-semibold text-[#FFFDFB] hover:bg-white/15"
                >
                  Cek Tier Membership
                </button>
              </div>
            </div>
            <div className="lg:col-span-5">
              <TiltFrame maxDeg={2.2}>
                <ImageClipReveal className="overflow-hidden rounded-[22px] border border-[#F5DCE0]/35 shadow-xl">
                  <img
                    src="/images/bundles/bundle-complete-makeup.webp"
                    alt="RANUM Complete Makeup Set 7 Pcs"
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </ImageClipReveal>
              </TiltFrame>
            </div>
          </div>
        </section>
      </div>

      {/* Shop This Look Drawer (Section 8: Products, Shades, Order, Individual Prices + Total Price!) */}
      <SlideDrawer
        open={Boolean(selectedLook)}
        onClose={() => setSelectedLook(null)}
        title={selectedLook ? selectedLook.title : 'Shop This Look'}
        subtitle={selectedLook ? `${selectedLook.category} · ${selectedLook.skinToneNote}` : ''}
      >
        {selectedLook && (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-[#EADCD1]">
              <img
                src={selectedLook.image}
                alt={selectedLook.title}
                className="aspect-[4/3] w-full object-cover object-top"
              />
            </div>

            <p className="text-xs leading-relaxed text-[#7A655E]">{selectedLook.description}</p>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#B86B78]">
                  Produk RANUM &amp; Urutan Pemakaian
                </span>
                <span className="tnum text-xs font-bold text-[#3A2623]">
                  Total: {formatIDR(selectedLookTotal)}
                </span>
              </div>
              {selectedLook.shadesUsed.map((item) => {
                const prod = products.find((p) => p.id === item.productId);
                if (!prod) return null;
                return (
                  <div
                    key={`${item.productId}-${item.step}`}
                    className="flex items-center gap-3 rounded-xl border border-[#EADCD1] bg-[#FBF7F2] p-2.5"
                  >
                    <img
                      src={prod.images[0]}
                      alt={prod.name}
                      className="ranum-packshot-stage h-12 w-12 shrink-0 rounded-lg bg-white object-contain p-1"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-bold uppercase text-[#9E727F]">{item.step}</div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedLook(null);
                          navigate(`/product/${prod.slug}`);
                        }}
                        className="truncate text-left text-xs font-bold text-[#3A2623] hover:text-[#B86B78]"
                      >
                        {prod.name}
                      </button>
                      <div className="text-[10.5px] font-medium text-[#B86B78]">Shade: {item.shadeLabel}</div>
                      <div className="tnum text-[11px] font-bold text-[#3A2623]">{formatIDR(prod.variants[0].price)}</div>
                    </div>
                    <div className="flex shrink-0 flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => addToCart(prod.id, prod.variants[0].id, 1)}
                        className="ranum-btn rounded-full bg-[#B86B78] px-3 py-1 text-[10.5px] font-semibold text-white hover:bg-[#9B515F]"
                      >
                        + Tas
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedLook(null);
                          navigate(`/product/${prod.slug}`);
                        }}
                        className="rounded-full border border-[#EADCD1] bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#7A655E] hover:text-[#B86B78]"
                      >
                        Detail
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {selectedLook.tips.length > 0 && (
              <div className="rounded-xl border border-[#E5C5CC] bg-[#FCF3F5]/60 p-3.5">
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#B86B78]">
                  Tips Mendapatkan Tampilan Serupa
                </div>
                <ul className="mt-2 space-y-1.5 text-xs text-[#3A2623]">
                  {selectedLook.tips.map((t) => (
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
                shopFullLook(selectedLook);
                setSelectedLook(null);
              }}
              className="ranum-btn ranum-btn-sheen inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#B86B78] py-3 text-xs font-semibold text-white hover:bg-[#9B515F]"
            >
              <ShoppingBag className="h-4 w-4" /> Shop This Look ({selectedLook.productIds.length} Produk &middot; {formatIDR(selectedLookTotal)})
            </button>
          </div>
        )}
      </SlideDrawer>
    </div>
  );
};
