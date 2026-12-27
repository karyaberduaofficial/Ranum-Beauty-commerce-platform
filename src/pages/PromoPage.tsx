import React from 'react';
import { Copy, Sparkles, Tag } from 'lucide-react';
import { useRanum } from '../context/RanumStore';
import { formatIDR } from '../utils/format';

export const PromoPage: React.FC = () => {
  const { vouchers, skincareSets, products, addToCart, navigate, pushToast } = useRanum();

  const copyCode = (code: string) => {
    if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => undefined);
    pushToast('success', `Kode voucher ${code} disalin! Gunakan di halaman Checkout.`);
  };

  return (
    <div className="ranum-container space-y-10 py-8">
      <div className="border-b border-[#E5D9CC] pb-5">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#743E49]">
          <Sparkles className="h-3.5 w-3.5" /> Promo, Voucher &amp; Bundel Aktif
        </div>
        <h1 className="font-editorial text-4xl font-semibold text-[#302A28] sm:text-5xl">
          Penawaran Spesial RANUM
        </h1>
        <p className="mt-1 text-xs text-[#6E635E] sm:text-sm">
          Salin kode voucher yang memenuhi syarat tier membership &amp; minimum transaksi Anda.
        </p>
      </div>

      {/* Vouchers Grid */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {vouchers
          .filter((v) => v.active)
          .map((v) => (
            <div
              key={v.id}
              className="flex flex-col justify-between rounded-2xl border border-[#DFD1C2] bg-white p-5"
            >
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
                  Min. belanja: <strong>{formatIDR(v.minPurchase)}</strong> · Berlaku s/d {v.endDate}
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
          ))}
      </section>

      {/* Bundle Sets */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <h2 className="font-editorial text-3xl font-semibold text-[#302A28]">Paket Bundel Skincare Sets</h2>
          <button type="button" onClick={() => navigate('/checkout')} className="text-xs font-bold text-[#743E49] hover:underline">
            Menuju Checkout &rarr;
          </button>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {skincareSets.map((set) => (
            <div key={set.id} className="flex gap-4 rounded-2xl border border-[#E5D9CC] bg-white p-4">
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
                    className="rounded-lg bg-[#302A28] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    + Tas
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
