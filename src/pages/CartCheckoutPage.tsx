import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Download,
  FileText,
  MapPin,
  Package,
  Printer,
  ShieldCheck,
  Tag,
  Trash2,
  Truck,
  WifiOff,
} from 'lucide-react';
import { useRanum } from '../context/RanumStore';
import type { Order } from '../types';
import { formatIDR } from '../utils/format';
import { downloadOrderInvoicePdf } from '../utils/pdfExport';
import { ModalDialog } from '../components/ModalDialog';
import { BrandLogo } from '../components/BrandLogo';
import { Reveal } from '../components/MotionPrimitives';

export const CartCheckoutPage: React.FC = () => {
  const {
    products,
    cart,
    updateCartQty,
    removeFromCart,
    addresses,
    overloadConfig,
    validateVoucher,
    redeemedVouchers,
    placeOrder,
    orders,
    isOnline,
    role,
    navigate,
    pushToast,
  } = useRanum();

  const [selectedAddressId, setSelectedAddressId] = useState<string>(addresses[0].id);
  const [selectedCourierIdx, setSelectedCourierIdx] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<Order['paymentMethod']>('QRIS');
  const [voucherInput, setVoucherInput] = useState<string>('RANUMGLOW');
  const [voucherFeedback, setVoucherFeedback] = useState<{ valid: boolean; reason: string; discount: number; code?: string } | null>(null);
  const [selectedRewardId, setSelectedRewardId] = useState<string>('');
  const [agreeTerms, setAgreeTerms] = useState<boolean>(true);
  const [trackingOrderId, setTrackingOrderId] = useState<string>(orders[0]?.id ?? '');
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) ?? addresses[0];
  const regionAffected =
    overloadConfig.active &&
    overloadConfig.affectedRegions.some((reg) => selectedAddress.cityProvince.includes(reg));

  const courierOptions = useMemo(
    () => [
      {
        courier: 'SiCepat',
        serviceName: 'SiCepat REG',
        etaText: regionAffected ? `Estimasi 2–${overloadConfig.maxRegularDays} hari (Overload)` : 'Estimasi target 2 hari',
        cost: 14000,
        disabled: false,
      },
      {
        courier: 'JNE',
        serviceName: 'JNE YES (Express)',
        etaText: 'Estimasi 1–2 hari',
        cost: 26000,
        disabled: false,
      },
      {
        courier: 'J&T Express',
        serviceName: 'J&T / AnterAja Regular',
        etaText: regionAffected ? `Estimasi 2–${overloadConfig.maxRegularDays} hari (Overload)` : 'Estimasi target 2 hari',
        cost: 15000,
        disabled: false,
      },
      {
        courier: 'GoSend / GrabExpress',
        serviceName: 'GoSend Same Day',
        etaText: regionAffected ? 'Tutup sementara (Overload)' : 'Same Day (cut-off 15:00 WIB)',
        cost: 32000,
        disabled: regionAffected && overloadConfig.disabledServices.some((s) => s.toLowerCase().includes('same day')),
      },
    ],
    [regionAffected, overloadConfig]
  );

  const activeCourier = courierOptions[selectedCourierIdx]?.disabled
    ? courierOptions[0]
    : courierOptions[selectedCourierIdx] ?? courierOptions[0];

  const enrichedCart = useMemo(() => {
    return cart
      .map((ci) => {
        const product = products.find((p) => p.id === ci.productId);
        const variant = product?.variants.find((v) => v.id === ci.variantId);
        if (!product || !variant) return null;
        return { ...ci, product, variant };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [cart, products]);

  const subtotal = useMemo(
    () => enrichedCart.reduce((acc, item) => acc + item.variant.price * item.quantity, 0),
    [enrichedCart]
  );

  const activeReward = redeemedVouchers.find((rv) => rv.id === selectedRewardId && !rv.used);
  const rewardDiscount = activeReward && subtotal >= activeReward.minPurchase ? activeReward.discountValue : 0;
  const voucherDiscount = voucherFeedback?.valid ? voucherFeedback.discount : 0;
  const shippingCost = enrichedCart.length > 0 ? activeCourier.cost : 0;
  const grandTotal = Math.max(0, subtotal - voucherDiscount - rewardDiscount + shippingCost);

  const trackedOrder = orders.find((o) => o.id === trackingOrderId) ?? orders[0];

  const applyVoucher = () => {
    const res = validateVoucher(voucherInput, subtotal);
    setVoucherFeedback({
      valid: res.valid,
      reason: res.reason,
      discount: res.discount,
      code: res.voucher?.code,
    });
    pushToast(res.valid ? 'success' : 'warn', res.reason);
  };

  const handleCheckout = () => {
    if (!agreeTerms) {
      pushToast('warn', 'Harap setujui syarat & ketentuan pembelian terlebih dahulu.');
      return;
    }
    const created = placeOrder({
      addressId: selectedAddress.id,
      courier: activeCourier.courier,
      serviceName: activeCourier.serviceName,
      etaText: activeCourier.etaText,
      shippingCost,
      paymentMethod,
      voucherCode: voucherFeedback?.valid ? voucherFeedback.code : undefined,
      discountAmount: voucherDiscount,
      rewardVoucherId: activeReward?.id,
      rewardDiscount,
    });
    if (created) {
      setTrackingOrderId(created.id);
      setInvoiceOrder(created);
    }
  };

  return (
    <div className="ranum-container space-y-6 py-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E5D9CC] pb-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#765747]">
            Commerce, Shipping Overload, Payment Webhook &amp; Dokumen Resmi
          </div>
          <h1 className="font-editorial text-4xl font-semibold text-[#302A28]">
            Keranjang, Checkout, Lacak Pesanan &amp; Invoice
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-[#EBF5EF] px-3 py-1 text-[#1F6B43]">1. Keranjang ✓</span>
          <span className="text-[#B99A83]">&rarr;</span>
          <span className="rounded-full bg-[#F4EAEC] px-3 py-1 text-[#743E49]">2. Pengiriman &amp; Bayar</span>
          <span className="text-[#B99A83]">&rarr;</span>
          <span className="rounded-full bg-[#E8DCCE] px-3 py-1 text-[#765747]">3. Lacak &amp; Invoice</span>
        </div>
      </div>

      {/* Mandatory Pre-Checkout Overload Delivery Warning (PRD §13.4) */}
      {regionAffected && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EBC687] bg-[#FEF5E6] px-5 py-3.5 text-xs text-[#74420A]">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#9A5B13]" />
            <div>
              <strong>Pemberitahuan Overload Pengiriman ({overloadConfig.startDate} s/d {overloadConfig.endDate}):</strong>{' '}
              {overloadConfig.bannerMessage}
            </div>
          </div>
          <span className="shrink-0 rounded-full border border-[#E5BC73] bg-white/70 px-3 py-1 text-[11px] font-bold">
            Diinformasikan Sebelum Checkout
          </span>
        </div>
      )}

      {/* Offline Safeguard Notice (PRD §21.3) */}
      {!isOnline && (
        <div className="flex items-center gap-3 rounded-2xl border border-[#E7B5BC] bg-[#FCECED] px-5 py-4 text-xs text-[#A32A38]">
          <WifiOff className="h-5 w-5 shrink-0" />
          <div>
            <strong>Mode Offline Terdeteksi:</strong> Keranjang lokal Anda aman tersimpan sebagai data tertunda, namun proses checkout, validasi stok akhir, dan pembayaran tidak boleh dinyatakan berhasil saat offline.
          </div>
        </div>
      )}

      {/* 3-Column Wide Commerce Grid */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* COL 1: CART + ADDRESS + COURIERS */}
        <section className="space-y-5 rounded-2xl border border-[#E5D9CC] bg-white p-5 xl:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#743E49]">
              1. Keranjang Belanja ({enrichedCart.length} Varian)
            </h2>
            <span className="rounded-full bg-[#EBF5EF] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#1F6B43]">
              Stok Tervalidasi Server
            </span>
          </div>

          {enrichedCart.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D7C0A8] bg-[#FAF8F5] p-6 text-center text-xs">
              <p className="font-semibold text-[#302A28]">Keranjang belanja masih kosong.</p>
              <div className="mt-3 flex justify-center gap-2">
                <button type="button" onClick={() => navigate('/skincare')} className="rounded-lg bg-[#743E49] px-3.5 py-2 text-white">
                  Belanja Skincare
                </button>
                <button type="button" onClick={() => navigate('/makeup')} className="rounded-lg border border-[#D7C0A8] bg-white px-3.5 py-2 text-[#302A28]">
                  Belanja Make Up
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {enrichedCart.map(({ product, variant, quantity }) => (
                <div
                  key={`${product.id}-${variant.id}`}
                  className="flex items-center gap-3 rounded-xl border border-[#EFE6DC] bg-[#FAF8F5] p-3"
                >
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="h-14 w-14 shrink-0 rounded-lg bg-white object-contain p-1.5"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-bold text-[#302A28]">{product.name}</div>
                    <div className="text-[11px] text-[#6E635E]">
                      {variant.label} · SKU {variant.sku} · Stok {variant.stockAvailable}
                    </div>
                    <div className="tnum mt-1 text-xs font-bold text-[#743E49]">
                      {formatIDR(variant.price * quantity)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateCartQty(product.id, variant.id, quantity - 1)}
                      className="h-7 w-7 rounded-md border border-[#E5D9CC] bg-white text-xs font-bold"
                    >
                      -
                    </button>
                    <span className="tnum w-5 text-center text-xs font-bold">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(product.id, variant.id, quantity + 1)}
                      className="h-7 w-7 rounded-md border border-[#E5D9CC] bg-white text-xs font-bold"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id, variant.id)}
                      aria-label="Hapus item"
                      className="ml-1 text-[#A32A38]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Address Selector */}
          <div className="space-y-2 border-t border-[#EFE6DC] pt-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#302A28]">
              <MapPin className="h-3.5 w-3.5 text-[#743E49]" /> Alamat Pengiriman
            </div>
            <div className="space-y-2">
              {addresses.map((addr) => (
                <label
                  key={addr.id}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs ${
                    selectedAddressId === addr.id
                      ? 'border-[#743E49] bg-[#F4EAEC]/45'
                      : 'border-[#E5D9CC] bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="address"
                    checked={selectedAddressId === addr.id}
                    onChange={() => setSelectedAddressId(addr.id)}
                    className="mt-0.5 accent-[#743E49]"
                  />
                  <div>
                    <div className="font-bold text-[#302A28]">
                      {addr.recipient} ({addr.label}) · {addr.phone}
                    </div>
                    <div className="text-[11px] text-[#6E635E]">
                      {addr.address}, {addr.cityProvince} {addr.postalCode}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Couriers & Services (PRD §13.1–§13.3) */}
          <div className="space-y-2 border-t border-[#EFE6DC] pt-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#302A28]">
              <Truck className="h-3.5 w-3.5 text-[#743E49]" /> Pilihan Ekspedisi &amp; Estimasi
            </div>
            <div className="space-y-2">
              {courierOptions.map((opt, idx) => {
                const selected = activeCourier.serviceName === opt.serviceName;
                return (
                  <button
                    key={opt.serviceName}
                    type="button"
                    disabled={opt.disabled}
                    onClick={() => setSelectedCourierIdx(idx)}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs ${
                      opt.disabled
                        ? 'cursor-not-allowed border-dashed border-[#E5D9CC] bg-[#FAF8F5] text-[#9A8F8A]'
                        : selected
                          ? 'border-[#743E49] bg-[#F4EAEC]'
                          : 'border-[#E5D9CC] bg-white hover:border-[#B99A83]'
                    }`}
                  >
                    <div>
                      <div className="font-bold">{opt.serviceName}</div>
                      <div className={`text-[11px] ${opt.disabled ? 'text-[#A32A38]' : 'text-[#6E635E]'}`}>
                        {opt.etaText}
                      </div>
                    </div>
                    <span className="tnum font-bold">
                      {opt.disabled ? 'Nonaktif' : formatIDR(opt.cost)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* COL 2: VOUCHER, PAYMENT GATEWAY & ORDER SUMMARY */}
        <section className="space-y-5 rounded-2xl border border-[#E5D9CC] bg-white p-5 xl:col-span-4">
          {/* Voucher & Loyalty Reward */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#743E49]">
              <Tag className="h-3.5 w-3.5" /> 2. Voucher &amp; Reward Poin
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={voucherInput}
                onChange={(e) => setVoucherInput(e.target.value)}
                placeholder="Masukkan kode (RANUMGLOW / SILVER10)"
                className="flex-1 rounded-xl border border-[#E5D9CC] bg-[#FAF8F5] px-3 py-2 font-mono text-xs uppercase outline-none focus:border-[#743E49]"
              />
              <button
                type="button"
                onClick={applyVoucher}
                className="rounded-xl bg-[#302A28] px-4 py-2 text-xs font-semibold text-white"
              >
                Terapkan
              </button>
            </div>
            {voucherFeedback && (
              <div
                className={`rounded-lg px-3 py-2 text-[11px] font-medium ${
                  voucherFeedback.valid ? 'bg-[#EBF5EF] text-[#1F6B43]' : 'bg-[#FCECED] text-[#A32A38]'
                }`}
              >
                {voucherFeedback.reason}
              </div>
            )}

            {/* Redeemed loyalty reward selector */}
            {redeemedVouchers.some((r) => !r.used) && (
              <div>
                <label htmlFor="reward-select" className="mb-1 block text-[11px] font-semibold text-[#5C514B]">
                  Gunakan Voucher Tukar Poin Anda:
                </label>
                <select
                  id="reward-select"
                  value={selectedRewardId}
                  onChange={(e) => setSelectedRewardId(e.target.value)}
                  className="w-full rounded-xl border border-[#E5D9CC] bg-[#FAF8F5] px-3 py-2 text-xs font-medium text-[#302A28]"
                >
                  <option value="">— Tidak menggunakan reward poin —</option>
                  {redeemedVouchers
                    .filter((r) => !r.used)
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.code} — {r.title} (Min. {formatIDR(r.minPurchase)})
                      </option>
                    ))}
                </select>
              </div>
            )}
          </div>

          {/* Payment Methods (PRD §12.3) */}
          <div className="space-y-2.5 border-t border-[#EFE6DC] pt-4">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#743E49]">
              <CreditCard className="h-3.5 w-3.5" /> 3. Metode Pembayaran
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'QRIS', sub: 'Verifikasi webhook otomatis' },
                  { id: 'Virtual Account', sub: 'BCA, Mandiri, BNI, BRI' },
                  { id: 'E-Wallet', sub: 'GoPay, OVO, DANA, ShopeePay' },
                  { id: 'Kartu Debit/Kredit', sub: 'Visa & Mastercard 3DS' },
                ] as const
              ).map((pm) => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPaymentMethod(pm.id)}
                  className={`rounded-xl border p-3 text-left text-xs transition-colors ${
                    paymentMethod === pm.id
                      ? 'border-[#743E49] bg-[#F4EAEC]'
                      : 'border-[#E5D9CC] bg-white hover:border-[#B99A83]'
                  }`}
                >
                  <div className="font-bold text-[#302A28]">{pm.id}</div>
                  <div className="mt-0.5 text-[10.5px] text-[#6E635E]">{pm.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Summary Totals */}
          <div className="space-y-2 rounded-xl border border-[#E5D9CC] bg-[#FAF7F3] p-4 text-xs">
            <div className="flex justify-between">
              <span className="text-[#6E635E]">Subtotal Produk</span>
              <span className="tnum font-semibold">{formatIDR(subtotal)}</span>
            </div>
            {voucherDiscount > 0 && (
              <div className="flex justify-between text-[#1F6B43]">
                <span>Voucher ({voucherFeedback?.code})</span>
                <span className="tnum font-semibold">-{formatIDR(voucherDiscount)}</span>
              </div>
            )}
            {rewardDiscount > 0 && (
              <div className="flex justify-between text-[#1F6B43]">
                <span>Reward Poin ({activeReward?.code})</span>
                <span className="tnum font-semibold">-{formatIDR(rewardDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#6E635E]">Ongkos Kirim ({activeCourier.serviceName})</span>
              <span className="tnum font-semibold">{formatIDR(shippingCost)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-[#E5D9CC] pt-2.5">
              <strong className="text-sm text-[#302A28]">Total Pembayaran</strong>
              <strong className="tnum text-lg text-[#743E49]">{formatIDR(grandTotal)}</strong>
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-2 text-[11px] text-[#5C514B]">
            <input
              type="checkbox"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="ranum-checkbox mt-0.5"
            />
            Saya menyetujui Syarat &amp; Ketentuan, estimasi pengiriman {regionAffected ? '(termasuk kondisi Overload)' : ''}, dan verifikasi pembayaran melalui webhook server.
          </label>

          <button
            type="button"
            disabled={!isOnline || enrichedCart.length === 0 || role === 'visitor'}
            onClick={handleCheckout}
            className="w-full rounded-xl bg-[#743E49] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#5C2E38] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {!isOnline
              ? 'Checkout Nonaktif Saat Offline'
              : role === 'visitor'
                ? 'Masuk sebagai Customer untuk Checkout'
                : `Bayar & Buat Pesanan (${formatIDR(grandTotal)})`}
          </button>

          <div className="flex items-center gap-1.5 text-[10.5px] text-[#6E635E]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#1F6B43]" />
            Pesanan tidak diproses sebagai Paid berdasarkan screenshot transfer — status diverifikasi callback server resmi.
          </div>
        </section>

        {/* COL 3: LIVE ORDER TRACKING & PRINT-READY INVOICE / PACKING SLIP */}
        <section className="space-y-5 rounded-2xl border border-[#E5D9CC] bg-white p-5 xl:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#765747]">
              4. Lacak Pesanan &amp; Dokumen
            </h2>
            <select
              value={trackedOrder?.id ?? ''}
              onChange={(e) => setTrackingOrderId(e.target.value)}
              className="rounded-lg border border-[#E5D9CC] bg-[#FAF8F5] px-2 py-1 font-mono text-[11px] font-bold"
            >
              {orders.map((o) => (
                <option key={o.id} value={o.id}>
                  #{o.id}
                </option>
              ))}
            </select>
          </div>

          {trackedOrder && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#EFE6DC] bg-[#FAF8F5] p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <strong className="font-mono text-[#302A28]">#{trackedOrder.id}</strong>
                  <span className="rounded-full bg-[#F4EAEC] px-2.5 py-0.5 text-[10.5px] font-bold text-[#743E49]">
                    {trackedOrder.status}
                  </span>
                </div>
                <div className="mt-1.5 text-[11px] text-[#6E635E]">
                  Kurir: <strong>{trackedOrder.serviceName}</strong>
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-[#302A28]">
                  Resi/AWB:{' '}
                  {trackedOrder.awb ? (
                    <span className="font-bold text-[#1F6B43]">{trackedOrder.awb}</span>
                  ) : (
                    <span className="italic text-[#9A5B13]">Resi belum tersedia dari ekspedisi</span>
                  )}
                </div>
              </div>

              {/* Order Timeline */}
              <div className="space-y-3 pl-1">
                {trackedOrder.timeline.map((ev, i) => {
                  const isLatest = i === trackedOrder.timeline.length - 1;
                  return (
                    <div key={`${ev.status}-${i}`} className="flex gap-3 text-xs">
                      <div className="flex flex-col items-center">
                        <span
                          className={`mt-1 h-3 w-3 rounded-full ${
                            isLatest ? 'bg-[#743E49] ring-4 ring-[#F4EAEC]' : 'bg-[#1F6B43]'
                          }`}
                        />
                        {!isLatest && <span className="mt-1 h-full w-px bg-[#E5D9CC]" />}
                      </div>
                      <div className="pb-2">
                        <div className={`font-bold ${isLatest ? 'text-[#743E49]' : 'text-[#302A28]'}`}>
                          {ev.status}
                        </div>
                        <div className="text-[11px] text-[#6E635E]">{ev.note}</div>
                        <div className="font-mono text-[10px] text-[#8E827B]">
                          {ev.timestamp} · {ev.actor}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Open Printable Invoice & Packing Slip */}
              <div className="flex gap-2 border-t border-[#EFE6DC] pt-3">
                <button
                  type="button"
                  onClick={() => setInvoiceOrder(trackedOrder)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#302A28] py-2.5 text-xs font-semibold text-white"
                >
                  <FileText className="h-3.5 w-3.5" /> Invoice &amp; Packing Slip
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Print-Friendly A4 Invoice & Packing Slip Modal (PRD §12.5) */}
      <ModalDialog
        open={Boolean(invoiceOrder)}
        onClose={() => setInvoiceOrder(null)}
        title={invoiceOrder ? `Dokumen Resmi Pesanan #${invoiceOrder.id}` : 'Invoice'}
        subtitle="Tampilan print-friendly siap cetak atau simpan PDF dari browser"
        maxWidthClass="w-[min(95vw,860px)]"
      >
        {invoiceOrder && (
          <div className="print-only-sheet space-y-6">
            {/* Invoice Sheet with Official RANUM Logo */}
            <Reveal variant="fade">
            <div className="rounded-xl border border-[#302A28]/20 bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#743E49] pb-4">
                <div>
                  <BrandLogo variant="secondary" className="h-9 w-auto object-contain" />
                  <div className="mt-1 text-xs text-[#6E635E]">PT Ranum Kosmetika Nusantara &middot; Jakarta Selatan, Indonesia</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-extrabold tracking-wider text-[#743E49]">INVOICE RESMI</div>
                  <div className="font-mono text-xs font-semibold">{invoiceOrder.invoiceNumber}</div>
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#EBF5EF] px-2.5 py-0.5 text-[10.5px] font-bold text-[#1F6B43]">
                    <CheckCircle2 className="h-3 w-3" /> {invoiceOrder.paymentStatus.toUpperCase()} · {invoiceOrder.paymentMethod}
                  </span>
                </div>
              </div>

              <div className="mt-4 grid gap-4 text-xs sm:grid-cols-2">
                <div>
                  <div className="font-bold text-[#302A28]">Penerima &amp; Alamat Pengiriman:</div>
                  <div className="mt-1 text-[#5C514B]">
                    {invoiceOrder.customerName} ({invoiceOrder.customerPhone})<br />
                    {invoiceOrder.customerAddress}<br />
                    {invoiceOrder.cityProvince}
                  </div>
                </div>
                <div className="sm:text-right">
                  <div><strong>No. Pesanan:</strong> <span className="font-mono">#{invoiceOrder.id}</span></div>
                  <div><strong>Tanggal Transaksi:</strong> {invoiceOrder.createdAt}</div>
                  <div><strong>Ekspedisi:</strong> {invoiceOrder.serviceName}</div>
                  <div><strong>Nomor Resi/AWB:</strong> {invoiceOrder.awb ?? 'Belum tersedia dari ekspedisi'}</div>
                </div>
              </div>

              <div tabIndex={0} role="region" aria-label="Rincian item invoice" className="mt-5 overflow-x-auto">
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E5D9CC] bg-[#FAF7F3] text-left text-[11px] uppercase text-[#765747]">
                      <th className="p-2.5">SKU</th>
                      <th className="p-2.5">Produk &amp; Varian</th>
                      <th className="p-2.5 text-right">Qty</th>
                      <th className="p-2.5 text-right">Harga Satuan</th>
                      <th className="p-2.5 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1EAE1]">
                    {invoiceOrder.items.map((it) => (
                      <tr key={it.sku}>
                        <td className="p-2.5 font-mono text-[11px]">{it.sku}</td>
                        <td className="p-2.5">
                          <strong>{it.productName}</strong>
                          <div className="text-[11px] text-[#6E635E]">{it.variantLabel}</div>
                        </td>
                        <td className="tnum p-2.5 text-right">{it.qty}</td>
                        <td className="tnum p-2.5 text-right">{formatIDR(it.unitPrice)}</td>
                        <td className="tnum p-2.5 text-right font-semibold">{formatIDR(it.unitPrice * it.qty)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 ml-auto max-w-xs space-y-1.5 border-t border-[#E5D9CC] pt-3 text-xs">
                <div className="flex justify-between"><span>Subtotal</span><span className="tnum">{formatIDR(invoiceOrder.subtotal)}</span></div>
                {invoiceOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-[#1F6B43]"><span>Voucher ({invoiceOrder.voucherCode})</span><span className="tnum">-{formatIDR(invoiceOrder.discountAmount)}</span></div>
                )}
                {invoiceOrder.rewardDiscount > 0 && (
                  <div className="flex justify-between text-[#1F6B43]"><span>Reward Poin</span><span className="tnum">-{formatIDR(invoiceOrder.rewardDiscount)}</span></div>
                )}
                <div className="flex justify-between"><span>Ongkos Kirim</span><span className="tnum">{formatIDR(invoiceOrder.shippingCost)}</span></div>
                <div className="flex justify-between border-t border-[#302A28] pt-2 text-sm font-bold">
                  <span>TOTAL DIBAYAR</span>
                  <span className="tnum text-[#743E49]">{formatIDR(invoiceOrder.totalAmount)}</span>
                </div>
              </div>
            </div>
            </Reveal>

            {/* Packing Slip with QR */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-dashed border-[#B99A83] bg-[#FAF8F5] p-4 text-xs">
              <div className="flex items-center gap-4">
                <svg width="68" height="68" viewBox="0 0 64 64" className="shrink-0 rounded-lg border border-[#E5D9CC] bg-white p-1">
                  <rect x="4" y="4" width="16" height="16" fill="none" stroke="#302A28" strokeWidth="3" />
                  <rect x="9" y="9" width="6" height="6" fill="#302A28" />
                  <rect x="44" y="4" width="16" height="16" fill="none" stroke="#302A28" strokeWidth="3" />
                  <rect x="49" y="9" width="6" height="6" fill="#302A28" />
                  <rect x="4" y="44" width="16" height="16" fill="none" stroke="#302A28" strokeWidth="3" />
                  <rect x="9" y="49" width="6" height="6" fill="#302A28" />
                  <rect x="26" y="10" width="10" height="8" fill="#302A28" />
                  <rect x="26" y="26" width="16" height="8" fill="#302A28" />
                  <rect x="30" y="42" width="12" height="12" fill="#302A28" />
                  <rect x="48" y="34" width="10" height="18" fill="#302A28" />
                </svg>
                <div>
                  <div className="inline-flex items-center gap-1.5 font-bold text-[#302A28]">
                    <Package className="h-3.5 w-3.5 text-[#743E49]" /> Bukti Pesanan / Packing Slip #{invoiceOrder.id}
                  </div>
                  <div className="mt-1 text-[#5C514B]">
                    Penerima: {invoiceOrder.customerName} · {invoiceOrder.items.length} SKU · Batch: {invoiceOrder.batchUsed ?? 'FEFO Standar'}
                  </div>
                  <div className="text-[11px] text-[#765747]">
                    Catatan Kemas: <em>{invoiceOrder.packingNote ?? 'Standar aman RANUM'}</em>
                  </div>
                </div>
              </div>
              <div className="no-print flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    const fname = await downloadOrderInvoicePdf(invoiceOrder);
                    pushToast('success', `Invoice PDF resmi ${fname} berhasil diunduh.`);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#743E49] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#5C2E38]"
                >
                  <Download className="h-4 w-4" /> Unduh Invoice PDF
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#302A28] bg-white px-4 py-2.5 text-xs font-semibold text-[#302A28] hover:bg-[#FAF7F3]"
                >
                  <Printer className="h-4 w-4" /> Cetak
                </button>
              </div>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
};
