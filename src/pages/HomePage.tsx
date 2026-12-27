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
import { BotanicalDivider, Reveal, SoftParallax } from '../components/MotionPrimitives';
import { formatIDR } from '../utils/format';

export const HomePage: React.FC = () => {
  const { navigate, products, banners, consultants, articles, skincareSets, overloadConfig, addToCart } = useRanum();

  const activeBanner = banners.find((b) => b.status === 'published') ?? banners[0];
  const published = useMemo(() => products.filter((p) => p.published), [products]);
  const bestSellers = useMemo(() => published.filter((p) => p.isBestSeller), [published]);
  const spotlightProduct = bestSellers.find((p) => p.id === 'mk-cushion') ?? bestSellers[0] ?? published[0];
  const secondaryBestSellers = bestSellers.filter((p) => p.id !== spotlightProduct?.id).slice(0, 4);

  // Horizontal smooth carousel items (curated mix of Skincare & Make Up highlights)
  const carouselProducts = useMemo(() => {
    const picks = published.filter((p) => p.isNewArrival || p.isBestSeller);
    return picks.slice(0, 8);
  }, [published]);

  const publishedArticles = articles.filter((a) => a.status === 'published').slice(0, 3);

  // Interactive spotlight shade state
  const [spotlightVariantId, setSpotlightVariantId] = useState<string>(
    spotlightProduct?.variants[2]?.id ?? spotlightProduct?.variants[0]?.id ?? ''
  );
  const activeSpotlightVar =
    spotlightProduct?.variants.find((v) => v.id === spotlightVariantId) ?? spotlightProduct?.variants[0];

  // Accessible Horizontal Carousel state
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
    <div className="space-y-16 pb-16">
      {/* Live Shipping Overload Notice when active */}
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
              className="font-semibold text-[#743E49] underline"
            >
              Cek Estimasi Kurir
            </button>
          </div>
        </div>
      )}

      {/* 1. SPLIT-SCREEN CURVED EDITORIAL HERO WITH OVERLAPPING PANEL */}
      <section className="ranum-container pt-5 lg:pt-8">
        <div className="ranum-ambient-gradient relative overflow-hidden rounded-[32px] border border-[#E5D9CC] bg-gradient-to-br from-[#FBF8F3] via-[#F5E8EA]/70 to-[#EDE0D1] p-6 sm:p-10 lg:p-14">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="animate-editorial-enter space-y-6 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#D7C0A8] bg-white/90 px-3.5 py-1 text-[11px] font-semibold text-[#765747]">
                  <Sparkles className="h-3.5 w-3.5 text-[#743E49]" />
                  Indonesian Soft-Luxury Beauty House
                </span>
                <span className="text-[11px] font-medium text-[#743E49]">
                  10 Kategori Skincare &middot; 26 Kategori Make Up
                </span>
              </div>

              <h1 className="font-editorial text-4xl font-semibold leading-[1.04] tracking-tight text-[#302A28] sm:text-5xl xl:text-[64px]">
                {activeBanner.title}
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-[#5C514B] sm:text-base">
                {activeBanner.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/skincare')}
                  className="inline-flex items-center gap-2 rounded-full bg-[#743E49] px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#5C2E38]"
                >
                  {activeBanner.ctaPrimary}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/makeup')}
                  className="inline-flex items-center gap-2 rounded-full border border-[#765747]/40 bg-white/90 px-7 py-3.5 text-sm font-semibold text-[#302A28] transition-colors hover:border-[#743E49] hover:text-[#743E49]"
                >
                  {activeBanner.ctaSecondary}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/beauty-guide')}
                  className="inline-flex items-center gap-1.5 px-3 py-3 text-xs font-semibold text-[#743E49] hover:underline"
                >
                  Ikuti Skin Type Quiz &rarr;
                </button>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-[#DFD1C2] pt-5 sm:max-w-xl">
                <div>
                  <div className="tnum text-xl font-bold text-[#302A28]">36 SKU</div>
                  <div className="text-[11.5px] text-[#5C514B]">Packaging Resmi RANUM</div>
                </div>
                <div>
                  <div className="tnum text-xl font-bold text-[#302A28]">Shade Finder</div>
                  <div className="text-[11.5px] text-[#5C514B]">Swatch Kulit Indonesia</div>
                </div>
                <div>
                  <div className="tnum text-xl font-bold text-[#302A28]">4 Konsultan</div>
                  <div className="text-[11.5px] text-[#5C514B]">Live Chat Tersertifikasi</div>
                </div>
              </div>
            </div>

            {/* Curved Arch Editorial Visual + Overlapping Composition */}
            <div className="animate-hero-reveal relative flex justify-center lg:col-span-5 lg:justify-end">
              <SoftParallax strength={10} className="relative w-full max-w-[450px]">
                <div className="overflow-hidden rounded-t-[230px] rounded-b-[28px] border-2 border-white/80 bg-[#E8DCCE] shadow-md">
                  <img
                    src="/images/hero-editorial.webp"
                    alt="RANUM Beauty Editorial Campaign"
                    fetchPriority="high"
                    width={450}
                    height={520}
                    className="h-[370px] w-full object-cover sm:h-[460px]"
                  />
                </div>

                {/* Overlapping Editorial Mini Packshot Panel */}
                <div className="mt-3 flex items-center gap-3.5 rounded-2xl border border-[#E5D9CC] bg-white/95 p-3.5 shadow-sm sm:-ml-10 sm:-mt-16 sm:relative sm:z-10 sm:max-w-[330px]">
                  <img
                    src="/images/products/mk-cushion.webp"
                    alt="RANUM Silk Matte Cushion"
                    className="h-14 w-14 shrink-0 rounded-xl bg-[#FAF6F0] object-contain p-1"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#743E49]">
                      Signature Bestseller
                    </div>
                    <div className="truncate text-xs font-bold text-[#302A28]">
                      Silk Matte Cushion SPF 45
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[#6E635E]">
                      <span className="inline-flex items-center gap-0.5 font-bold text-[#302A28]">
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
          {/* Toko Skincare — Wider Warm Ivory Curved Showcase */}
          <Reveal variant="mask" className="lg:col-span-7">
            <div
              onClick={() => navigate('/skincare')}
              className="ranum-hover-card group grid h-full cursor-pointer items-center gap-6 overflow-hidden rounded-[28px] border border-[#DFD1C2] bg-gradient-to-br from-[#FBF8F3] to-[#EFE4D6] p-6 sm:grid-cols-12 sm:p-8"
            >
              <div className="space-y-3 sm:col-span-7">
                <span className="inline-block rounded-full bg-white/90 px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-[#765747]">
                  10 Kategori Lengkap
                </span>
                <h2 className="font-editorial text-3xl font-semibold text-[#302A28] sm:text-4xl">
                  Toko Skincare RANUM
                </h2>
                <p className="text-xs leading-relaxed text-[#5C514B]">
                  Dari Facial Cleanser lembut, Ceramide Serum, Sunscreen SPF 50+, hingga Acne Spot Treatment—dilengkapi Skin Concern Finder, INCI transparan, dan Routine Builder Pagi &amp; Malam.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1 text-[10.5px] text-[#765747]">
                  {['Cleanser', 'Serum', 'Moisturizer', 'Sunscreen', 'Eye Cream', '+5 lagi'].map((tag) => (
                    <span key={tag} className="rounded-full bg-white/80 px-2.5 py-0.5 font-medium">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="pt-2 text-xs font-bold text-[#743E49] group-hover:underline">
                  Jelajahi Toko Skincare &rarr;
                </div>
              </div>
              <div className="overflow-hidden rounded-t-[120px] rounded-b-2xl border border-white/70 bg-[#FAF6F0] sm:col-span-5">
                <img
                  src="/images/banner-skincare.webp"
                  alt="Toko Skincare RANUM"
                  loading="lazy"
                  className="h-52 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            </div>
          </Reveal>

          {/* Toko Make Up — Blush-Rosewood Curved Showcase */}
          <Reveal variant="mask" delayMs={110} className="lg:col-span-5">
            <div
              onClick={() => navigate('/makeup')}
              className="ranum-hover-card group flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-[28px] border border-[#E2CCD0] bg-gradient-to-br from-[#F7EAEC] via-[#F2E2E4] to-[#E8D5CE] p-6 sm:p-8"
            >
              <div className="space-y-3">
                <span className="inline-block rounded-full bg-[#743E49] px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-white">
                  26 Kategori · Face · Eye · Lip
                </span>
                <h2 className="font-editorial text-3xl font-semibold text-[#302A28] sm:text-4xl">
                  Toko Make Up RANUM
                </h2>
                <p className="text-xs leading-relaxed text-[#5C514B]">
                  Filter checkbox modern untuk Face (12), Eye (8), &amp; Lip Makeup (6), Virtual Shade Finder undertone, Swatch Gallery kulit Indonesia, dan Look Inspiration.
                </p>
              </div>
              <div className="mt-5 flex items-end justify-between gap-4">
                <div className="text-xs font-bold text-[#743E49] group-hover:underline">
                  Buka Katalog Make Up &rarr;
                </div>
                <div className="w-36 shrink-0 overflow-hidden rounded-2xl border border-white/80 bg-white/80">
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

      {/* 3. MAGAZINE-STYLE FEATURED PRODUCT SHOWCASE (Asymmetric Editorial Spotlight) */}
      {spotlightProduct && activeSpotlightVar && (
        <section className="ranum-container space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#765747]">
                Editorial Spotlight
              </div>
              <h2 className="font-editorial text-3xl font-semibold text-[#302A28] sm:text-4xl">
                Pilihan Utama &amp; Best Seller RANUM
              </h2>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => navigate('/skincare')}
                className="rounded-full border border-[#D7C0A8] bg-white px-4 py-2 text-xs font-semibold text-[#302A28] hover:border-[#743E49]"
              >
                Semua Skincare (10)
              </button>
              <button
                type="button"
                onClick={() => navigate('/makeup')}
                className="rounded-full border border-[#D7C0A8] bg-white px-4 py-2 text-xs font-semibold text-[#302A28] hover:border-[#743E49]"
              >
                Semua Make Up (26)
              </button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Large Magazine Editorial Feature Card */}
            <Reveal variant="zoom" className="lg:col-span-5">
              <div className="flex h-full flex-col justify-between overflow-hidden rounded-[28px] border border-[#E5D9CC] bg-white p-6">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#743E49] px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-white">
                      Hero Feature &middot; Make Up
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#302A28]">
                      <Star className="h-3.5 w-3.5 fill-[#D99B43] text-[#D99B43]" />
                      {spotlightProduct.rating.toFixed(1)} ({spotlightProduct.reviewCount})
                    </span>
                  </div>

                  <div
                    onClick={() => navigate(`/product/${spotlightProduct.slug}`)}
                    className="my-5 cursor-pointer overflow-hidden rounded-2xl bg-[#FAF6F0] p-4"
                  >
                    <img
                      src={spotlightProduct.images[0]}
                      alt={spotlightProduct.name}
                      className="mx-auto h-64 w-full object-contain transition-transform duration-500 hover:scale-105"
                    />
                  </div>

                  <h3
                    onClick={() => navigate(`/product/${spotlightProduct.slug}`)}
                    className="cursor-pointer font-editorial text-3xl font-semibold text-[#302A28] hover:text-[#743E49]"
                  >
                    {spotlightProduct.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5C514B]">
                    {spotlightProduct.description}
                  </p>

                  {/* Interactive Shade Swatches right inside Magazine Spotlight */}
                  <div className="mt-4 space-y-2 rounded-2xl border border-[#EFE6DC] bg-[#FAF8F5] p-3.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-[#302A28]">Pilih Shade Aktif:</span>
                      <span className="font-semibold text-[#743E49]">{activeSpotlightVar.label}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {spotlightProduct.variants.map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setSpotlightVariantId(v.id)}
                          aria-label={v.label}
                          title={`${v.label} (${v.undertone})`}
                          className={`h-7 w-7 rounded-full border transition-transform ${
                            v.id === activeSpotlightVar.id
                              ? 'scale-110 border-[#302A28] ring-2 ring-[#743E49] ring-offset-1'
                              : 'border-black/20 hover:scale-105'
                          }`}
                          style={{ backgroundColor: v.swatchHex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#EFE6DC] pt-4">
                  <div>
                    <div className="tnum text-xl font-bold text-[#302A28]">{formatIDR(activeSpotlightVar.price)}</div>
                    <div className="text-[11px] text-[#1F6B43]">Stok {activeSpotlightVar.stockAvailable} pcs · BPOM {spotlightProduct.bpomCode}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => addToCart(spotlightProduct.id, activeSpotlightVar.id, 1)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#743E49] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#5C2E38]"
                  >
                    <ShoppingBag className="h-4 w-4" /> + Tas
                  </button>
                </div>
              </div>
            </Reveal>

            {/* Right Asymmetric 2x2 Best Seller Showcase */}
            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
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
          <div className="ranum-ambient-gradient relative overflow-hidden rounded-[30px] bg-gradient-to-r from-[#302A28] via-[#5E323B] to-[#743E49] px-7 py-9 text-[#F8F4EE] sm:px-12 sm:py-11">
            <div className="grid items-center gap-6 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-8">
                <div className="flex items-center gap-3">
                  <BrandLogo variant="secondary-light" className="h-7 w-auto object-contain" />
                  <span className="rounded-full border border-[#D7C0A8]/40 bg-white/10 px-3 py-0.5 text-[10.5px] font-semibold uppercase tracking-widest text-[#F0DFCE]">
                    RANUM Membership &amp; Bundel Hemat
                  </span>
                </div>
                <h2 className="font-editorial text-3xl font-semibold leading-tight sm:text-4xl">
                  Hemat Hingga 18% di Skincare Sets &amp; Multiplier Poin Hingga 1,5&times;
                </h2>
                <p className="max-w-2xl text-xs leading-relaxed text-[#E8DCCE] sm:text-sm">
                  Dapatkan voucher belanja otomatis dari saldo Points Ledger, kode promo eksklusif Silver &amp; Gold Member, serta paket kurasi lengkap untuk kulit sehat bercahaya.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
                <button
                  type="button"
                  onClick={() => navigate('/promo')}
                  className="rounded-full bg-[#FBF8F3] px-6 py-3 text-xs font-bold text-[#302A28] transition-colors hover:bg-white"
                >
                  Lihat Promo &amp; Voucher
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/account')}
                  className="rounded-full border border-[#D7C0A8]/60 px-6 py-3 text-xs font-semibold text-[#F8F4EE] transition-colors hover:bg-white/10"
                >
                  Cek Tier Membership
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 5. SMOOTH HORIZONTAL PRODUCT CAROUSEL (Scroll-Snap + Accessible Controls) */}
      <section
        aria-roledescription="carousel"
        aria-label="Koleksi terbaru dan kurasi produk RANUM"
        className="ranum-container space-y-5"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#765747]">
              Curated Collection Carousel
            </div>
            <h2 className="font-editorial text-3xl font-semibold text-[#302A28] sm:text-4xl">
              Koleksi Terbaru Skincare &amp; Make Up
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollCarousel(-1)}
              aria-label="Produk sebelumnya"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D7C0A8] bg-white text-[#302A28] transition-colors hover:border-[#743E49] hover:text-[#743E49]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel(1)}
              aria-label="Produk berikutnya"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D7C0A8] bg-white text-[#302A28] transition-colors hover:border-[#743E49] hover:text-[#743E49]"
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
                    active ? 'h-2 w-7 bg-[#743E49]' : 'h-2 w-2 bg-[#D7C0A8] hover:bg-[#B99A83]'
                  }`}
                />
              </button>
            );
          })}
        </nav>
      </section>

      {/* 6. IMAGE-LED STORYTELLING: REALISTIC BEAUTY CONSULTANT STRIP & SKINCARE SETS */}
      <section className="ranum-container space-y-6">
        <BotanicalDivider label="Konsultasi Personal & Paket Hemat" />

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Realistic Portrait Beauty Consultant Showcase */}
          <Reveal className="lg:col-span-7">
            <div className="flex h-full flex-col justify-between gap-6 rounded-[28px] border border-[#E5D9CC] bg-white p-6 sm:p-8">
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF5EF] px-3 py-1 text-[11px] font-semibold text-[#1F6B43]">
                  <span className="h-2 w-2 rounded-full bg-[#1F6B43]" />
                  Beauty Consultant Perempuan Indonesia · Online Sekarang
                </div>
                <h2 className="font-editorial text-3xl font-semibold text-[#302A28] sm:text-4xl">
                  Dipandu Konsultan Tersertifikasi, Bukan Bot Generik
                </h2>
                <p className="max-w-xl text-xs leading-relaxed text-[#5C514B]">
                  Dapatkan panduan kecocokan shade cushion, kombinasi bahan aktif skincare, hingga urutan rutinitas pagi &amp; malam secara personal lengkap dengan kartu produk resmi RANUM di dalam ruang obrolan.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {consultants.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => navigate('/consultant')}
                    className="group cursor-pointer rounded-2xl border border-[#EFE6DC] bg-[#FAF8F5] p-2.5 text-center transition-colors hover:border-[#743E49]"
                  >
                    <div className="mx-auto w-fit overflow-hidden rounded-full border-2 border-[#E8DCCE] transition-transform duration-300 group-hover:scale-105">
                      <ConsultantAvatar avatarKey={c.avatarKey} size={74} />
                    </div>
                    <div className="mt-2 truncate text-xs font-bold text-[#302A28]">
                      {c.name.split(',')[0]}
                    </div>
                    <div className="truncate text-[10px] text-[#743E49]">{c.specialization}</div>
                    <div className="mt-1 text-[10px] text-[#6E635E]">★ {c.rating.toFixed(2)}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EFE6DC] pt-4">
                <span className="text-[11px] text-[#6E635E]">
                  Edukasi kosmetik terverifikasi · Non-medis · Privasi Beauty Profile terjaga
                </span>
                <button
                  type="button"
                  onClick={() => navigate('/consultant')}
                  className="inline-flex items-center gap-2 rounded-full bg-[#743E49] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#5C2E38]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Mulai Live Chat
                </button>
              </div>
            </div>
          </Reveal>

          {/* Compact Curated Skincare Sets Stack */}
          <Reveal delayMs={100} className="lg:col-span-5">
            <div className="flex h-full flex-col justify-between rounded-[28px] border border-[#DFD1C2] bg-[#F4ECE3] p-6 sm:p-8">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#743E49]">
                    <Award className="h-4 w-4" /> Skincare Sets
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate('/skincare')}
                    className="text-xs font-bold text-[#743E49] hover:underline"
                  >
                    Semua Paket &rarr;
                  </button>
                </div>
                <h2 className="mt-1 font-editorial text-3xl font-semibold text-[#302A28]">
                  Bundel Rutinitas Siap Pakai
                </h2>

                <div className="mt-4 space-y-3">
                  {skincareSets.slice(0, 3).map((set) => (
                    <button
                      key={set.id}
                      type="button"
                      onClick={() => navigate('/skincare')}
                      className="ranum-hover-card flex w-full items-center gap-3.5 rounded-2xl border border-[#E5D9CC] bg-white p-3 text-left"
                    >
                      <img
                        src={set.image}
                        alt={set.name}
                        loading="lazy"
                        className="h-16 w-16 shrink-0 rounded-xl bg-[#FAF6F0] object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-[#743E49] px-2 py-0.5 text-[9.5px] font-bold text-white">
                            Hemat {set.savePercent}%
                          </span>
                          <span className="truncate text-[10.5px] text-[#765747]">{set.subtitle}</span>
                        </div>
                        <div className="mt-0.5 truncate text-sm font-bold text-[#302A28]">{set.name}</div>
                        <div className="tnum text-xs font-bold text-[#743E49]">
                          {formatIDR(set.bundlePrice)}{' '}
                          <span className="font-normal text-[#8E827B] line-through">{formatIDR(set.normalPrice)}</span>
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
          <div className="space-y-4 lg:col-span-8">
            <div className="flex items-end justify-between">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#765747]">
                  Editorial Beauty Journal
                </div>
                <h2 className="font-editorial text-3xl font-semibold text-[#302A28]">
                  Panduan Kulit &amp; Rona Alami
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/beauty-guide')}
                className="text-xs font-bold text-[#743E49] hover:underline"
              >
                Buka Beauty Guide &rarr;
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-12">
              {publishedArticles[0] && (
                <Reveal className="md:col-span-7">
                  <article
                    onClick={() => navigate('/beauty-guide')}
                    className="ranum-hover-card flex h-full cursor-pointer flex-col justify-between rounded-[24px] border border-[#E5D9CC] bg-white p-6"
                  >
                    <div>
                      <span className="rounded-full bg-[#F2E2E4] px-3 py-1 text-[10.5px] font-bold text-[#743E49]">
                        {publishedArticles[0].category} &middot; {publishedArticles[0].readMinutes} mnt baca
                      </span>
                      <h3 className="mt-3 font-editorial text-3xl font-semibold leading-snug text-[#302A28]">
                        {publishedArticles[0].title}
                      </h3>
                      <p className="mt-2.5 text-xs leading-relaxed text-[#5C514B]">
                        {publishedArticles[0].excerpt}
                      </p>
                    </div>
                    <div className="mt-5 text-xs font-bold text-[#743E49]">Baca Artikel Utama &rarr;</div>
                  </article>
                </Reveal>
              )}

              <div className="flex flex-col gap-4 md:col-span-5">
                {publishedArticles.slice(1, 3).map((art, idx) => (
                  <Reveal key={art.id} delayMs={idx * 90} className="flex-1">
                    <article
                      onClick={() => navigate('/beauty-guide')}
                      className="ranum-hover-card flex h-full cursor-pointer flex-col justify-between rounded-[22px] border border-[#E5D9CC] bg-[#FBF8F3] p-5"
                    >
                      <div>
                        <div className="text-[10.5px] font-semibold text-[#765747]">
                          {art.category} &middot; {art.readMinutes} mnt
                        </div>
                        <h3 className="mt-1.5 font-editorial text-xl font-semibold leading-snug text-[#302A28]">
                          {art.title}
                        </h3>
                      </div>
                      <div className="mt-3 text-[11px] font-bold text-[#743E49]">Baca Selengkapnya &rarr;</div>
                    </article>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>

          <Reveal delayMs={120} className="lg:col-span-4">
            <div className="flex h-full flex-col justify-between rounded-[28px] border border-[#DFD1C2] bg-gradient-to-b from-[#F4ECE3] to-[#E8DCCE]/85 p-7">
              <div className="space-y-3">
                <BrandLogo variant="symbol" className="h-10 w-10 object-contain" />
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#765747]">
                  <ShieldCheck className="h-4 w-4 text-[#743E49]" /> Filosofi RANUM
                </div>
                <h3 className="font-editorial text-3xl font-semibold leading-tight text-[#302A28]">
                  Transparan, Lembut, &amp; Terkurasi untuk Kulit Tropis
                </h3>
                <p className="text-xs leading-relaxed text-[#5C514B]">
                  Setiap formula RANUM dilengkapi komposisi INCI terbuka, notifikasi BPOM, PAO, serta kontrol stok FEFO dari gudang hingga tiba di tanganmu.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/beauty-guide')}
                  className="rounded-full bg-[#302A28] px-5 py-2.5 text-xs font-semibold text-[#F8F4EE] hover:bg-[#743E49]"
                >
                  Susun Rutinitas Kulit
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/makeup')}
                  className="rounded-full border border-[#302A28]/25 bg-white px-5 py-2.5 text-xs font-semibold text-[#302A28]"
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
