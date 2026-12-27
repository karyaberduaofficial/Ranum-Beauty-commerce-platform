import React from 'react';
import { Copy, Sparkles, Tag } from 'lucide-react';
import { useRanum } from '../context/RanumStore';
import { formatIDR } from '../utils/format';
import { BrandLogo } from '../components/BrandLogo';
import { BotanicalDivider, Reveal } from '../components/MotionPrimitives';

export const PromoPage: React.FC = () => {
  const { vouchers, skincareSets, products, addToCart, navigate, pushToast } = useRanum();

  const copyCode = (code: string) => {
    if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => undefined);
    pushToast('success', `Kode voucher ${code} disalin! Gunakan di halaman Checkout.`);
  };

  return (
    <div className="ranum-container space-y-10 py-8">
      {/* Soft-Luxury Promotional Full-Width Hero */}
      <section className="ranum-ambient-gradient rounded-[28px] bg-gradient-to-r from-[#302A28] via-[#61343D] to-[#743E49] p-7 text-[#F8F4EE] sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center gap-3">
              <BrandLogo variant="secondary-light" className="h-7 w-auto object-contain" />
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[10.5px] font-bold uppercase tracking-widest text-[#F0DFCE]">
                <Sparkles className="h-3 w-3" /> Promo, Voucher &amp; Bundel Aktif
              </span>
            </div>
            <h1 className="font-editorial text-4xl font-semibold sm:text-5xl">
              Penawaran Spesial RANUM Beauty
            </h1>
            <p className="max-w-2xl text-xs leading-relaxed text-[#E8DCCE] sm:text-sm">
              Salin kode voucher yang memenuhi syarat tier membership &amp; minimum transaksi Anda, atau nikmati hemat hingga 18% pada paket kurasi Skincare Sets.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="rounded-full bg-[#FBF8F3] px-6 py-3 text-xs font-bold text-[#302A28] hover:bg-white"
          >
            Pakai di Checkout &rarr;
          </button>
        </div>
      </section>

      {/* Vouchers Grid */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {vouchers
          .filter((v) => v.active)
          .map((v, idx) => (
            <Reveal key={v.id} delayMs={idx * 60}>
              <div className="ranum-hover-card flex h-full flex-col justify-between rounded-[22px] border border-[#DFD1C2] bg-white p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F4EAEC] px-2.5 py-0.5 text-[10.5px] font-bold text-[#743E49]">
                      <Tag className="h-3 w-3" /> Tier: {v.eligibleTier}
                    </span>
                    <span className="tnum text-[11px] text-[#6E635E]">
                      Kuota {v.quotaTotal - v.quotaUsed} tersisa
                    </span>
                  </div>
                  <h2 className="mt-3 font-editorial text-2xl font-semibold text-[#302A28]">{v.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#6E635E]">{v.description}</p>
                  <div className="mt-3 text-[11px] text-[#765747]">
                    Min. belanja: <strong>{formatIDR(v.minPurchase)}</strong> &middot; Berlaku s/d {v.endDate}
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-dashed border-[#B99A83] bg-[#FAF7F3] px-3 py-2">
                  <span className="font-mono text-xs font-bold tracking-wider text-[#302A28]">{v.code}</span>
                  <button
                    type="button"
                    onClick={() => copyCode(v.code)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#743E49] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#5C2E38]"
                  >
                    <Copy className="h-3 w-3" /> Salin
                  </button>
                </div>
              </div>
            </Reveal>
          ))}
      </section>

      <BotanicalDivider label="Paket Bundel Skincare Sets" />

      {/* Bundle Sets */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <h2 className="font-editorial text-3xl font-semibold text-[#302A28]">Paket Bundel Skincare Sets</h2>
          <button type="button" onClick={() => navigate('/checkout')} className="text-xs font-bold text-[#743E49] hover:underline">
            Menuju Checkout &rarr;
          </button>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {skincareSets.map((set, idx) => (
            <Reveal key={set.id} delayMs={idx * 60}>
              <div className="ranum-hover-card flex h-full gap-4 rounded-[22px] border border-[#E5D9CC] bg-white p-4">
                <img src={set.image} alt={set.name} className="h-28 w-28 shrink-0 rounded-xl object-cover" />
                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <span className="rounded-full bg-[#743E49] px-2 py-0.5 text-[10px] font-bold text-white">
                      Hemat {set.savePercent}%
                    </span>
                    <h3 className="mt-1 text-sm font-bold text-[#302A28]">{set.name}</h3>
                    <p className="text-[11px] text-[#6E635E]">{set.subtitle}</p>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <div>
                      <div className="tnum text-sm font-bold text-[#743E49]">{formatIDR(set.bundlePrice)}</div>
                      <div className="tnum text-[10.5px] text-[#8E827B] line-through">{formatIDR(set.normalPrice)}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        set.productIds.forEach((pid) => {
                          const p = products.find((x) => x.id === pid);
                          if (p) addToCart(p.id, p.variants[0].id, 1);
                        });
                      }}
                      className="rounded-lg bg-[#302A28] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#743E49]"
                    >
                      + Tas
                    </button>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
};
