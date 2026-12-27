import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
} from 'lucide-react';
import { useRanum } from '../context/RanumStore';
import { ProductCard } from '../components/ProductCard';
import { ConsultantAvatar } from '../components/ConsultantAvatar';
import { BrandLogo } from '../components/BrandLogo';
import {
  AnimatedHeading,
  BotanicalDivider,
  CountUpNumber,
  Reveal,
  RotatingAccent,
  SoftParallax,
} from '../components/MotionPrimitives';
import { formatIDR } from '../utils/format';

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

  return (
    <div className="space-y-16 overflow-x-clip pb-16">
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

      {/* 1. SPLIT-SCREEN CURVED EDITORIAL HERO WITH ROTATING TEXT & OVERLAPPING PANEL */}
      <section className="ranum-container pt-5 lg:pt-8">
        <div className="ranum-ambient-gradient relative overflow-hidden rounded-[34px] border border-[#EADCD1] bg-gradient-to-br from-[#FFFDFB] via-[#FCF0F3] to-[#F4E6DA] p-6 sm:p-10 lg:p-14">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="animate-editorial-enter min-w-0 space-y-6 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#E5C5CC] bg-white/92 px-3.5 py-1 text-[11px] font-semibold text-[#9E727F]">
                  <Sparkles className="h-3.5 w-3.5 text-[#B86B78]" />
                  Indonesian Soft-Luxury Beauty House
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
                className="font-editorial text-4xl font-semibold leading-[1.04] tracking-tight text-[#3A2623] sm:text-5xl xl:text-[64px]"
              />

              <p className="max-w-2xl text-sm leading-relaxed text-[#7A655E] sm:text-base">
                {activeBanner.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/skincare')}
                  className="ranum-btn inline-flex items-center gap-2 rounded-full bg-[#B86B78] px-7 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#9B515F]"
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

              {/* Animated Count-Up Brand Stats */}
              <div className="grid grid-cols-3 gap-4 border-t border-[#EADCD1] pt-5 sm:max-w-xl">
                <div>
                  <div className="text-xl font-bold text-[#3A2623]">
                    <CountUpNumber value={published.length} suffix=" Produk" />
                  </div>
                  <div className="text-[11.5px] text-[#7A655E]">Packaging Resmi RANUM</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-[#B86B78]">
                    <CountUpNumber value={totalVariants} suffix="+" />
                  </div>
                  <div className="text-[11.5px] text-[#7A655E]">Variasi Formula &amp; Shade</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-[#3A2623]">
                    <CountUpNumber value={consultants.length} suffix=" Staf" />
                  </div>
                  <div className="text-[11.5px] text-[#7A655E]">Beauty Consultant Aktif</div>
                </div>
              </div>
            </div>

            {/* Curved Arch Editorial Visual + Overlapping Composition */}
            <div className="animate-hero-reveal relative flex min-w-0 justify-center lg:col-span-5 lg:justify-end">
              <SoftParallax strength={10} className="relative w-full max-w-[450px]">
                <div className="overflow-hidden rounded-t-[230px] rounded-b-[28px] border-2 border-white bg-[#F5DCE0]/45 shadow-md">
                  <img
                    src="/images/hero-editorial.webp"
                    alt="RANUM Beauty Editorial Campaign"
                    fetchPriority="high"
                    width={450}
                    height={520}
                    className="h-[370px] w-full object-cover sm:h-[460px]"
                  />
                </div>

                <div className="mt-3 flex items-center gap-3.5 rounded-2xl border border-[#EADCD1] bg-[#FFFDFB]/96 p-3.5 shadow-sm sm:-ml-10 sm:-mt-16 sm:relative sm:z-10 sm:max-w-[335px]">
                  <img
                    src="/images/products/mk-cushion.webp"
                    alt="RANUM Silk Matte Cushion"
                    className="h-14 w-14 shrink-0 rounded-xl bg-[#FBF7F2] object-contain p-1"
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
              </SoftParallax>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ASYMMETRIC CURVED SPLIT SHOWCASE: TOKO SKINCARE vs TOKO MAKE UP */}
      <section className="ranum-container space-y-6">
        <BotanicalDivider label="Dua Ruang Belanja Terpisah" />

        <div className="grid gap-6 lg:grid-cols-12">
          <Reveal variant="mask" className="lg:col-span-7">
            <div
              onClick={() => navigate('/skincare')}
              className="ranum-hover-card group grid h-full cursor-pointer items-center gap-6 overflow-hidden rounded-[28px] border border-[#EADCD1] bg-gradient-to-br from-[#FFFDFB] to-[#F4E7DC] p-6 sm:grid-cols-12 sm:p-8"
            >
              <div className="space-y-3 sm:col-span-7">
                <span className="inline-block rounded-full bg-[#FCF3F5] px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-[#B86B78]">
                  10 Kategori &middot; 31 Variasi Formula
                </span>
                <h2 className="font-editorial text-3xl font-semibold text-[#3A2623] sm:text-4xl">
                  Toko Skincare RANUM
                </h2>
                <p className="text-xs leading-relaxed text-[#7A655E]">
                  Gentle, Acne Care, Brightening, Niacinamide, Vitamin C, Hyaluronic Acid, SPF 30/50 hingga Physical &amp; Chemical Exfoliator dalam kemasan eksklusif RANUM.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1 text-[10.5px] text-[#9E727F]">
                  {['Cleanser', 'Serum', 'Moisturizer', 'Sunscreen', 'Eye Cream', '+5 kategori'].map((tag) => (
                    <span key={tag} className="rounded-full border border-[#EADCD1] bg-white px-2.5 py-0.5 font-medium">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="pt-2 text-xs font-bold text-[#B86B78] group-hover:underline">
                  Jelajahi Toko Skincare &rarr;
                </div>
              </div>
              <div className="overflow-hidden rounded-t-[120px] rounded-b-2xl border border-white bg-[#FBF7F2] sm:col-span-5">
                <img
                  src="/images/banner-skincare.webp"
                  alt="Toko Skincare RANUM"
                  loading="lazy"
                  className="h-52 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            </div>
          </Reveal>

          <Reveal variant="mask" delayMs={110} className="lg:col-span-5">
            <div
              onClick={() => navigate('/makeup')}
              className="ranum-hover-card group flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-[28px] border border-[#E5C5CC] bg-gradient-to-br from-[#FCF0F3] via-[#F5DCE0]/75 to-[#F0DFD3] p-6 sm:p-8"
            >
              <div className="space-y-3">
                <span className="inline-block rounded-full bg-[#B86B78] px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-white">
                  26 Kategori &middot; Face &middot; Eye &middot; Lip
                </span>
                <h2 className="font-editorial text-3xl font-semibold text-[#3A2623] sm:text-4xl">
                  Toko Make Up RANUM
                </h2>
                <p className="text-xs leading-relaxed text-[#7A655E]">
                  Filter checkbox modern untuk Face (12), Eye (8), &amp; Lip Makeup (6), shade swatches interaktif langsung di kartu, Virtual Shade Finder, dan Lookbook.
                </p>
              </div>
              <div className="mt-5 flex items-end justify-between gap-4">
                <div className="text-xs font-bold text-[#9B515F] group-hover:underline">
                  Buka Katalog Make Up &rarr;
                </div>
                <div className="w-36 shrink-0 overflow-hidden rounded-2xl border border-white bg-white/80">
                  <img
                    src="/images/banner-makeup.webp"
                    alt="Toko Make Up RANUM"
                    loading="lazy"
                    className="h-28 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. MAGAZINE-STYLE FEATURED PRODUCT SHOWCASE */}
      {spotlightProduct && activeSpotlightVar && (
        <section className="ranum-container space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9E727F]">
                Editorial Spotlight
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
              <div className="flex h-full flex-col justify-between overflow-hidden rounded-[28px] border border-[#EADCD1] bg-[#FFFDFB] p-6">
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
                    className="relative my-5 cursor-pointer overflow-hidden rounded-2xl bg-[#FBF7F2] p-4"
                  >
                    {activeSpotlightVar.swatchHex && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-10 left-1/2 h-28 w-44 -translate-x-1/2 rounded-full opacity-30 blur-2xl transition-colors duration-300"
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
                    className="ranum-btn inline-flex items-center gap-2 rounded-full bg-[#B86B78] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#9B515F]"
                  >
                    <ShoppingBag className="h-4 w-4" /> + Tas
                  </button>
                </div>
              </div>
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

      {/* 4. FULL-WIDTH SOFT-LUXURY PROMOTIONAL BANNER */}
      <section className="ranum-container">
        <Reveal variant="fade">
          <div className="ranum-ambient-gradient relative overflow-hidden rounded-[30px] bg-gradient-to-r from-[#5D333C] via-[#9E5664] to-[#B86B78] px-7 py-9 text-[#FFFDFB] sm:px-12 sm:py-11">
            <div className="grid items-center gap-6 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-8">
                <div className="flex items-center gap-3">
                  <BrandLogo variant="secondary-light" className="h-7 w-auto object-contain" />
                  <span className="rounded-full border border-[#F5DCE0]/40 bg-white/15 px-3 py-0.5 text-[10.5px] font-semibold uppercase tracking-widest text-[#FCF3F5]">
                    RANUM Membership &amp; Bundel Hemat
                  </span>
                </div>
                <h2 className="font-editorial text-3xl font-semibold leading-tight sm:text-4xl">
                  Hemat Hingga 21% di Skincare Sets &amp; Multiplier Poin Hingga 1,5&times;
                </h2>
                <p className="max-w-2xl text-xs leading-relaxed text-[#F5DCE0] sm:text-sm">
                  Dapatkan voucher belanja otomatis dari saldo Points Ledger, kode promo eksklusif Silver &amp; Gold Member, serta paket kurasi lengkap untuk kulit sehat bercahaya.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
                <button
                  type="button"
                  onClick={() => navigate('/promo')}
                  className="ranum-btn rounded-full bg-[#FFFDFB] px-6 py-3 text-xs font-bold text-[#3A2623] hover:bg-white"
                >
                  Lihat Promo &amp; Voucher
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
          </div>
        </Reveal>
      </section>

      {/* 5. SMOOTH HORIZONTAL PRODUCT CAROUSEL */}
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

      {/* 6. 10 REALISTIC DIVERSE BEAUTY CONSULTANTS SHOWCASE & SKINCARE SETS */}
      <section className="ranum-container space-y-6">
        <BotanicalDivider label="10 Beauty Consultant Indonesia & Paket Hemat" />

        <div className="grid gap-6 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <div className="flex h-full flex-col justify-between gap-6 rounded-[28px] border border-[#EADCD1] bg-[#FFFDFB] p-6 sm:p-8">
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

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {consultants.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => navigate('/consultant')}
                    className="group cursor-pointer rounded-2xl border border-[#F3E9E1] bg-[#FBF7F2] p-2 text-center transition-all hover:-translate-y-0.5 hover:border-[#B86B78] hover:bg-[#FCF3F5]"
                  >
                    <div className="mx-auto w-fit overflow-hidden rounded-full border-2 border-[#DFC8B2] transition-transform duration-300 group-hover:scale-105">
                      <ConsultantAvatar avatarKey={c.avatarKey} size={62} />
                    </div>
                    <div className="mt-1.5 truncate text-[11.5px] font-bold text-[#3A2623]">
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
                  className="ranum-btn inline-flex items-center gap-2 rounded-full bg-[#B86B78] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#9B515F]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Lihat Semua 10 Konsultan
                </button>
              </div>
            </div>
          </Reveal>

          <Reveal delayMs={100} className="lg:col-span-5">
            <div className="flex h-full flex-col justify-between rounded-[28px] border border-[#E5C5CC] bg-gradient-to-br from-[#FCF3F5] to-[#F3E5DC] p-6 sm:p-8">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#B86B78]">
                    <Award className="h-4 w-4" /> Skincare Sets
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate('/skincare')}
                    className="text-xs font-bold text-[#B86B78] hover:underline"
                  >
                    Semua Paket &rarr;
                  </button>
                </div>
                <h2 className="mt-1 font-editorial text-3xl font-semibold text-[#3A2623]">
                  Bundel Rutinitas Siap Pakai
                </h2>

                <div className="mt-4 space-y-3">
                  {skincareSets.slice(0, 3).map((set) => (
                    <button
                      key={set.id}
                      type="button"
                      onClick={() => navigate('/skincare')}
                      className="ranum-hover-card flex w-full items-center gap-3.5 rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-3 text-left"
                    >
                      <img
                        src={set.image}
                        alt={set.name}
                        loading="lazy"
                        className="h-16 w-16 shrink-0 rounded-xl bg-[#FBF7F2] object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-[#B86B78] px-2 py-0.5 text-[9.5px] font-bold text-white">
                            Hemat {set.savePercent}%
                          </span>
                          <span className="truncate text-[10.5px] text-[#9E727F]">{set.subtitle}</span>
                        </div>
                        <div className="mt-0.5 truncate text-sm font-bold text-[#3A2623]">{set.name}</div>
                        <div className="tnum text-xs font-bold text-[#B86B78]">
                          {formatIDR(set.bundlePrice)}{' '}
                          <span className="font-normal text-[#9A857E] line-through">{formatIDR(set.normalPrice)}</span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. ASYMMETRIC BEAUTY JOURNAL & BRAND STORYTELLING */}
      <section className="ranum-container">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="min-w-0 space-y-4 lg:col-span-8">
            <div className="flex items-end justify-between">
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

            <div className="grid gap-4 md:grid-cols-12">
              {publishedArticles[0] && (
                <Reveal className="md:col-span-7">
                  <article
                    onClick={() => navigate('/beauty-guide')}
                    className="ranum-hover-card flex h-full cursor-pointer flex-col justify-between rounded-[24px] border border-[#EADCD1] bg-[#FFFDFB] p-6"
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

              <div className="flex flex-col gap-4 md:col-span-5">
                {publishedArticles.slice(1, 3).map((art, idx) => (
                  <Reveal key={art.id} delayMs={idx * 90} className="flex-1">
                    <article
                      onClick={() => navigate('/beauty-guide')}
                      className="ranum-hover-card flex h-full cursor-pointer flex-col justify-between rounded-[22px] border border-[#EADCD1] bg-[#FCF3F5]/55 p-5"
                    >
                      <div>
                        <div className="text-[10.5px] font-semibold text-[#9E727F]">
                          {art.category} &middot; {art.readMinutes} mnt
                        </div>
                        <h3 className="mt-1.5 font-editorial text-xl font-semibold leading-snug text-[#3A2623]">
                          {art.title}
                        </h3>
                      </div>
                      <div className="mt-3 text-[11px] font-bold text-[#B86B78]">Baca Selengkapnya &rarr;</div>
                    </article>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>

          <Reveal delayMs={120} className="lg:col-span-4">
            <div className="flex h-full flex-col justify-between rounded-[28px] border border-[#EADCD1] bg-gradient-to-b from-[#FCF3F5] to-[#F2E4D9] p-7">
              <div className="space-y-3">
                <BrandLogo variant="symbol" className="h-10 w-10 object-contain" />
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#9E727F]">
                  <ShieldCheck className="h-4 w-4 text-[#B86B78]" /> Filosofi RANUM
                </div>
                <h3 className="font-editorial text-3xl font-semibold leading-tight text-[#3A2623]">
                  Transparan, Lembut, &amp; Terkurasi untuk Kulit Tropis
                </h3>
                <p className="text-xs leading-relaxed text-[#7A655E]">
                  Setiap formula RANUM dilengkapi komposisi INCI terbuka, notifikasi BPOM, PAO, serta kontrol stok FEFO dari gudang hingga tiba di tanganmu.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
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
                  Coba Shade Finder
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};
