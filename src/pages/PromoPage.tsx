import React, { useMemo, useState } from 'react';
import { Copy, Gift, ShoppingBag, Sparkles, Tag } from 'lucide-react';
import { useRanum } from '../context/RanumStore';
import { formatIDR } from '../utils/format';
import { BrandLogo } from '../components/BrandLogo';
import { BundleShowcaseCard } from '../components/BundleShowcaseCard';
import {
  AnimatedHeading,
  BotanicalDivider,
  CharacterReveal,
  EditorialSeal,
  ImageClipReveal,
  Reveal,
  SlidingTabs,
  TiltFrame,
} from '../components/MotionPrimitives';

type PromoBundleFilter = 'Semua' | 'Skincare Routine' | 'Daily Beauty' | 'Makeup Essentials' | 'Special Edition';

export const PromoPage: React.FC = () => {
  const { vouchers, skincareSets, products, addToCart, navigate, pushToast } = useRanum();
  const [bundleTab, setBundleTab] = useState<PromoBundleFilter>('Semua');

  const activeBundles = useMemo(() => skincareSets.filter((b) => b.active), [skincareSets]);
  const royalBundle = activeBundles.find((b) => b.bundleCategory === 'Special Edition') ?? activeBundles[0];
  const filteredBundles = useMemo(
    () =>
      bundleTab === 'Semua'
        ? activeBundles
        : activeBundles.filter((b) => b.bundleCategory === bundleTab),
    [activeBundles, bundleTab]
  );

  const copyCode = (code: string) => {
    if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => undefined);
    pushToast('success', `Kode voucher ${code} disalin! Gunakan di halaman Checkout.`);
  };

  const addRoyalToCart = () => {
    if (!royalBundle) return;
    royalBundle.productIds.forEach((pid) => {
      const p = products.find((x) => x.id === pid);
      const v = p?.variants.find((vr) => vr.active && vr.stockAvailable > 0) ?? p?.variants[0];
      if (p && v) addToCart(p.id, v.id, 1);
    });
    pushToast('success', `Paket ${royalBundle.name} (${royalBundle.productIds.length} produk) masuk ke tas belanja.`);
  };

  return (
    <div className="space-y-12 pb-16">
      {/* 1. FULL-WIDTH LAYERED EDITORIAL CAMPAIGN BANNER */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#4E2B34] via-[#894A59] to-[#B86B78] py-12 text-[#FFFDFB]">
        <div
          aria-hidden="true"
          className="ranum-organic-blob pointer-events-none absolute -right-24 -top-24 h-80 w-80 bg-[#F5DCE0]/18 blur-2xl"
        />
        <div className="ranum-container relative z-[1] flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <BrandLogo variant="secondary-light" className="h-7 w-auto object-contain" />
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[10.5px] font-bold uppercase tracking-widest text-[#F5DCE0]">
                <Sparkles className="h-3 w-3" />
                <CharacterReveal text="GIFT BOUTIQUE & ACTIVE VOUCHERS" />
              </span>
            </div>
            <AnimatedHeading
              as="h1"
              text="Promo, Voucher & 8 Paket Bundle Eksklusif"
              className="font-editorial text-4xl font-semibold leading-tight sm:text-5xl"
            />
            <p className="text-xs leading-relaxed text-[#F5DCE0] sm:text-sm">
              Setiap paket bundle tampil dalam fotografi dan kemasan resmi sesuai isi produk aslinya — hemat hingga 21% sekaligus bisa digabung dengan reward poin membership.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <EditorialSeal text="HEMAT HINGGA 21% · BUNDLE RESMI · " className="hidden md:block" />
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="ranum-btn ranum-btn-sheen rounded-full bg-[#FFFDFB] px-6 py-3.5 text-xs font-bold text-[#3A2623] hover:bg-white"
            >
              Pakai di Checkout &rarr;
            </button>
          </div>
        </div>
      </section>

      <div className="ranum-container space-y-14">
        {/* 2. TICKET-STYLE OVERLAPPING VOUCHER RIBBONS (NON-BOXY!) */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9E727F]">Kode Promo Resmi</div>
              <h2 className="font-editorial text-3xl font-semibold text-[#3A2623]">Voucher Belanja Aktif</h2>
            </div>
            <span className="text-xs text-[#7A655E]">Klik Salin lalu tempel pada ringkasan pembayaran di Checkout</span>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {vouchers
              .filter((v) => v.active)
              .map((v, idx) => (
                <Reveal key={v.id} variant={idx % 2 === 0 ? 'slide-left' : 'slide-right'} delayMs={idx * 65}>
                  <div className="ranum-hover-card relative flex flex-col justify-between overflow-hidden rounded-[26px] border border-[#E5C5CC] bg-[#FFFDFB] sm:flex-row">
                    {/* Left Blush Ticket Stub */}
                    <div className="flex flex-col justify-between bg-gradient-to-br from-[#FCF0F3] to-[#F5DCE0]/85 p-5 sm:w-44 sm:shrink-0 sm:border-r sm:border-dashed sm:border-[#C99AA5]">
                      <span className="inline-flex w-fit items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#B86B78]">
                        <Tag className="h-3 w-3" /> {v.eligibleTier}
                      </span>
                      <div className="mt-3">
                        <div className="font-editorial text-3xl font-bold text-[#3A2623]">
                          {v.type === 'percent' ? `${v.value}%` : formatIDR(v.value)}
                        </div>
                        <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[#9B515F]">
                          {v.type === 'free_shipping' ? 'Subsidi Ongkir' : 'Potongan Harga'}
                        </div>
                      </div>
                      <div className="mt-3 text-[10.5px] text-[#7A655E]">
                        Kuota {v.quotaTotal - v.quotaUsed} tersisa
                      </div>
                    </div>

                    {/* Right Content & Copy Bar */}
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <h3 className="font-editorial text-2xl font-semibold text-[#3A2623]">{v.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#7A655E]">{v.description}</p>
                        <div className="mt-2.5 text-[11px] text-[#9E727F]">
                          Min. belanja <strong>{formatIDR(v.minPurchase)}</strong> &middot; s/d {v.endDate}
                        </div>
                      </div>
                      <div className="mt-4 flex items-center justify-between gap-2 rounded-full border border-dashed border-[#DFC8B2] bg-[#FBF7F2] py-1.5 pl-4 pr-1.5">
                        <span className="font-mono text-xs font-bold tracking-widest text-[#3A2623]">{v.code}</span>
                        <button
                          type="button"
                          onClick={() => copyCode(v.code)}
                          className="ranum-btn inline-flex items-center gap-1 rounded-full bg-[#B86B78] px-4 py-1.5 text-[11px] font-semibold text-white hover:bg-[#9B515F]"
                        >
                          <Copy className="h-3 w-3" /> Salin
                        </button>
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
          </div>
        </section>

        {/* 3. ASYMMETRIC SPLIT-SCREEN SPOTLIGHT: SPECIAL EDITION ROYAL GIFT BOX */}
        {royalBundle && (
          <Reveal variant="zoom">
            <section className="grid items-center gap-8 overflow-hidden rounded-[36px] border border-[#E5C5CC] bg-gradient-to-br from-[#FFFDFB] via-[#FCF0F3] to-[#F3E2D8] p-6 sm:p-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <TiltFrame maxDeg={2.6}>
                  <ImageClipReveal className="overflow-hidden rounded-[28px] border-2 border-white shadow-lg">
                    <img
                      src={royalBundle.image}
                      alt={royalBundle.name}
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </ImageClipReveal>
                </TiltFrame>
              </div>
              <div className="space-y-4 lg:col-span-6">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#B86B78] px-3.5 py-1 text-[10.5px] font-bold uppercase tracking-wider text-white">
                  <Gift className="h-3.5 w-3.5" /> Special Edition Spotlight &middot; Hemat {royalBundle.savePercent}%
                </div>
                <h2 className="font-editorial text-4xl font-semibold leading-tight text-[#3A2623]">
                  {royalBundle.name}
                </h2>
                <p className="text-xs font-semibold text-[#B86B78]">{royalBundle.subtitle}</p>
                <p className="text-xs leading-relaxed text-[#7A655E] sm:text-sm">{royalBundle.description}</p>
                <div className="flex flex-wrap items-baseline gap-3 pt-1">
                  <span className="tnum text-3xl font-bold text-[#3A2623]">{formatIDR(royalBundle.bundlePrice)}</span>
                  <span className="tnum text-sm text-[#9A857E] line-through">{formatIDR(royalBundle.normalPrice)}</span>
                  <span className="rounded-full bg-[#EBF5EF] px-3 py-1 text-xs font-bold text-[#1F6B43]">
                    Hemat {formatIDR(royalBundle.normalPrice - royalBundle.bundlePrice)}
                  </span>
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={addRoyalToCart}
                    className="ranum-btn ranum-btn-sheen inline-flex items-center gap-2 rounded-full bg-[#3A2623] px-7 py-3 text-xs font-semibold text-white hover:bg-[#B86B78]"
                  >
                    <ShoppingBag className="h-4 w-4" /> + Tambahkan 5 Produk Royal Box
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/checkout')}
                    className="ranum-btn rounded-full border border-[#DFC8B2] bg-white px-5 py-3 text-xs font-semibold text-[#3A2623] hover:border-[#B86B78]"
                  >
                    Lanjut Checkout &rarr;
                  </button>
                </div>
              </div>
            </section>
          </Reveal>
        )}

        <BotanicalDivider label="8 Paket Bundle Berbeda Sesuai Isi Produk" />

        {/* 4. ALL 8 DISTINCT HD BUNDLES WITH SLIDING CATEGORY TABS & VARIED FRAMES */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-editorial text-3xl font-semibold text-[#3A2623] sm:text-4xl">
                Pilih Paket Bundle Sesuai Kebutuhanmu
              </h2>
              <p className="mt-1 text-xs text-[#7A655E]">
                Skincare Routine, Daily Beauty Hybrid, Makeup Essentials, hingga Special Edition Gift Box.
              </p>
            </div>
            <SlidingTabs
              items={[
                { id: 'Semua', label: 'Semua', count: activeBundles.length },
                { id: 'Skincare Routine', label: 'Skincare', count: activeBundles.filter((b) => b.bundleCategory === 'Skincare Routine').length },
                { id: 'Daily Beauty', label: 'Daily Beauty', count: activeBundles.filter((b) => b.bundleCategory === 'Daily Beauty').length },
                { id: 'Makeup Essentials', label: 'Make Up', count: activeBundles.filter((b) => b.bundleCategory === 'Makeup Essentials').length },
                { id: 'Special Edition', label: 'Special', count: activeBundles.filter((b) => b.bundleCategory === 'Special Edition').length },
              ]}
              value={bundleTab}
              onChange={setBundleTab}
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {filteredBundles.map((bundle, idx) => (
              <Reveal key={bundle.id} delayMs={Math.min(idx, 5) * 60}>
                <BundleShowcaseCard
                  bundle={bundle}
                  variant={idx % 3 === 0 ? 'arch' : idx % 3 === 1 ? 'pill' : 'editorial'}
                />
              </Reveal>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
