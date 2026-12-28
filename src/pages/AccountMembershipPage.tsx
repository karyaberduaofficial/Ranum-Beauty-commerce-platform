import React, { useState } from 'react';
import {
  Award,
  Bell,
  Heart,
  LogOut,
  MapPin,
  Package,
  Shield,
  Sparkles,
  User,
} from 'lucide-react';
import { useRanum } from '../context/RanumStore';
import { formatIDR } from '../utils/format';
import { ProductCard } from '../components/ProductCard';
import { BrandLogo } from '../components/BrandLogo';
import {
  CharacterReveal,
  CountUpNumber,
  Reveal,
  ThemeSegmentedControl,
  TiltFrame,
} from '../components/MotionPrimitives';

type AccountTab = 'membership' | 'profile' | 'orders' | 'wishlist' | 'addresses' | 'privacy';

export const AccountMembershipPage: React.FC = () => {
  const {
    role,
    setRole,
    currentUserLabel,
    currentTier,
    eligibleSpend12Mo,
    membershipConfig,
    pointsBalance,
    loyaltyLedger,
    rewardsCatalog,
    redeemedVouchers,
    redeemReward,
    beautyProfile,
    updateBeautyProfile,
    orders,
    requestOrderReturn,
    wishlist,
    products,
    addresses,
    addAddress,
    notificationPrefs,
    updateNotificationPrefs,
    navigate,
    pushToast,
  } = useRanum();

  const [tab, setTab] = useState<AccountTab>('membership');
  const [newAddrLabel, setNewAddrLabel] = useState('');
  const [newAddrText, setNewAddrText] = useState('');
  const [newAddrCity, setNewAddrCity] = useState('DKI Jakarta');

  if (role === 'visitor') {
    return (
      <div className="ranum-container py-16">
        <div className="mx-auto max-w-lg rounded-[26px] border border-[#EADCD1] bg-white p-8 text-center">
          <BrandLogo variant="primary" className="mx-auto mb-3 h-20 w-auto object-contain" />
          <User className="mx-auto h-8 w-8 text-[#B86B78]" />
          <h1 className="mt-3 font-editorial text-3xl font-semibold text-[#3A2623]">
            Masuk ke Akun Member RANUM
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#7A655E]">
            Kelola Beauty Profile, Wishlist, riwayat pesanan &amp; invoice resmi, serta kumpulkan dan tukarkan poin membership Anda.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/auth')}
              className="rounded-full bg-[#B86B78] px-6 py-3 text-xs font-semibold text-white hover:bg-[#9B515F]"
            >
              Buka Halaman Login &amp; Register
            </button>
            <button
              type="button"
              onClick={() => setRole('customer')}
              className="rounded-full border border-[#DFC8B2] bg-[#FBF7F2] px-5 py-3 text-xs font-semibold text-[#3A2623]"
            >
              Masuk Cepat (Sari Wulandari)
            </button>
          </div>
        </div>
      </div>
    );
  }

  const nextThreshold =
    currentTier === 'Bronze'
      ? membershipConfig.silverThreshold
      : currentTier === 'Silver'
        ? membershipConfig.goldThreshold
        : membershipConfig.goldThreshold;
  const progressPct = Math.min(100, Math.round((eligibleSpend12Mo / nextThreshold) * 100));
  const remainingSpend = Math.max(0, nextThreshold - eligibleSpend12Mo);
  const multiplier =
    currentTier === 'Gold'
      ? membershipConfig.goldMultiplier
      : currentTier === 'Silver'
        ? membershipConfig.silverMultiplier
        : membershipConfig.bronzeMultiplier;

  const wishedProducts = products.filter((p) => wishlist.includes(p.id));

  const sidebarItems: { id: AccountTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string }[] = [
    { id: 'membership', label: 'Membership & Poin', icon: Award, badge: `${pointsBalance}` },
    { id: 'profile', label: 'Profil & Beauty Profile', icon: Sparkles },
    { id: 'orders', label: 'Pesanan, Invoice & Retur', icon: Package, badge: `${orders.length}` },
    { id: 'wishlist', label: 'Wishlist Saya', icon: Heart, badge: `${wishlist.length}` },
    { id: 'addresses', label: 'Alamat Pengiriman', icon: MapPin, badge: `${addresses.length}` },
    { id: 'privacy', label: 'Notifikasi, Privasi & Sesi', icon: Shield },
  ];

  return (
    <div className="ranum-container py-8">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Account Navigation */}
        <aside className="rounded-[24px] border border-[#EADCD1] bg-white p-4 lg:col-span-3 lg:self-start">
          <div className="mb-3 flex items-center justify-between border-b border-[#F3E9E1] pb-3">
            <BrandLogo variant="secondary" className="h-6 w-auto object-contain" />
            <span className="rounded-full bg-[#FCF3F5] px-2.5 py-0.5 text-[10px] font-bold text-[#B86B78]">
              Customer Portal
            </span>
          </div>
          <div className="flex items-center gap-3 border-b border-[#F3E9E1] pb-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#B86B78] text-sm font-bold text-white">
              SW
            </div>
            <div>
              <div className="text-sm font-bold text-[#3A2623]">{currentUserLabel}</div>
              <div className="text-[11px] text-[#9E727F]">{currentTier} Member · Email Terverifikasi</div>
            </div>
          </div>

          <nav className="mt-3 space-y-1">
            {sidebarItems.map((it) => {
              const Icon = it.icon;
              const active = tab === it.id;
              return (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => setTab(it.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                    active ? 'bg-[#FCF3F5] text-[#B86B78]' : 'text-[#7A655E] hover:bg-[#FBF7F2]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    {it.label}
                  </span>
                  {it.badge && (
                    <span
                      className={`tnum rounded-full px-2 py-0.5 text-[10px] ${
                        active ? 'bg-[#B86B78] text-white' : 'bg-[#F3E9E1] text-[#9E727F]'
                      }`}
                    >
                      {it.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-5 border-t border-[#F3E9E1] pt-3">
            <button
              type="button"
              onClick={() => {
                pushToast('info', 'Seluruh sesi perangkat lain telah di-logout secara aman.');
              }}
              className="inline-flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#A32A38] hover:bg-[#FCECED]"
            >
              <LogOut className="h-4 w-4" /> Logout Semua Perangkat
            </button>
          </div>
        </aside>

        {/* Right Main Content */}
        <div className="space-y-6 lg:col-span-9">
          {tab === 'membership' && (
            <>
              {/* Luxury 3D-Tilt Metallic Membership Pass Card with RANUM Logo */}
              <Reveal variant="zoom">
              <TiltFrame maxDeg={2.4}>
              <section className="ranum-ambient-gradient relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#3A2623] via-[#653842] to-[#B86B78] p-7 text-[#FBF7F2] shadow-lg">
                <div
                  aria-hidden="true"
                  className="ranum-organic-blob pointer-events-none absolute -right-14 -top-14 h-56 w-56 bg-[#F5DCE0]/16 blur-2xl"
                />
                <div className="relative z-[1] flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <BrandLogo variant="secondary-light" className="h-6 w-auto object-contain" />
                      <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#DFC8B2]">
                        <CharacterReveal text="LOYALTY & MEMBERSHIP PASS" />
                      </span>
                    </div>
                    <h1 className="mt-2 font-editorial text-4xl font-semibold">{currentTier} Member</h1>
                    <p className="mt-1 text-xs text-[#E8DCCE]">
                      Multiplier Poin <strong>{multiplier}&times;</strong> · Masa berlaku tier s/d 31 Des 2027
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#DFC8B2]/40 bg-white/12 px-5 py-3.5 text-right backdrop-blur-xs">
                    <div className="text-[10.5px] uppercase tracking-wider text-[#E8DCCE]">Saldo Poin Ledger</div>
                    <div className="tnum text-3xl font-bold text-white">
                      <CountUpNumber value={pointsBalance} /> <span className="text-sm font-medium">Poin</span>
                    </div>
                    <div className="text-[10.5px] text-[#F8D9A8]">120 poin kedaluwarsa 31 Mar 2027</div>
                  </div>
                </div>

                <div className="mt-5">
                  <div className="mb-1.5 flex flex-wrap justify-between gap-2 text-xs">
                    <span>
                      Akumulasi Belanja Bersih (12 bln): <strong className="tnum">{formatIDR(eligibleSpend12Mo)}</strong>
                    </span>
                    <span className="text-[#DFC8B2]">
                      Target {currentTier === 'Bronze' ? 'Silver' : 'Gold'}:{' '}
                      <strong className="tnum">{formatIDR(nextThreshold)}</strong>
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#DFC8B2] to-[#F8E7D2]"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-[#E8DCCE]">
                    {remainingSpend > 0
                      ? `Tambah belanja bersih ${formatIDR(remainingSpend)} lagi untuk upgrade otomatis ke Gold (${membershipConfig.goldMultiplier}× poin & prioritas konsultasi).`
                      : 'Selamat! Anda telah mencapai tier tertinggi Gold Member.'}
                  </p>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  {[
                    { name: 'Bronze', rule: 'Pembelian pertama', mult: `${membershipConfig.bronzeMultiplier}× Poin` },
                    { name: 'Silver', rule: `${formatIDR(membershipConfig.silverThreshold)} / 12 bln`, mult: `${membershipConfig.silverMultiplier}× Poin + Voucher Ultah` },
                    { name: 'Gold', rule: `${formatIDR(membershipConfig.goldThreshold)} / 12 bln`, mult: `${membershipConfig.goldMultiplier}× Poin + Prioritas Chat` },
                  ].map((t) => (
                    <div
                      key={t.name}
                      className={`rounded-xl border p-3 text-xs ${
                        currentTier === t.name
                          ? 'border-[#DFC8B2] bg-white/20'
                          : 'border-white/10 bg-white/5'
                      }`}
                    >
                      <div className="font-bold">
                        {t.name} {currentTier === t.name ? '(Aktif)' : ''}
                      </div>
                      <div className="text-[11px] text-[#E8DCCE]">{t.rule}</div>
                      <div className="mt-0.5 text-[11px] text-[#F8D9A8]">{t.mult}</div>
                    </div>
                  ))}
                </div>
              </section>
              </TiltFrame>
              </Reveal>

              {/* Reward Redemption Catalog + Points Ledger */}
              <div className="grid gap-6 xl:grid-cols-12">
                <section className="space-y-3 rounded-2xl border border-[#EADCD1] bg-white p-5 xl:col-span-7">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-editorial text-2xl font-semibold text-[#3A2623]">
                        Katalog Penukaran Poin (Points &amp; Rewards)
                      </h2>
                      <p className="text-[11px] text-[#7A655E]">
                        Poin dikurangi secara atomik, tidak dapat diuangkan, dan langsung menerbitkan voucher di akun Anda.
                      </p>
                    </div>
                    <span className="rounded-full bg-[#FCF3F5] px-3 py-1 text-[11px] font-bold text-[#B86B78]">
                      {redeemedVouchers.filter((r) => !r.used).length} Voucher Aktif
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {rewardsCatalog.map((r) => {
                      const canRedeem = pointsBalance >= r.pointsCost && r.quotaRemaining > 0;
                      return (
                        <div
                          key={r.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EADCD1] bg-[#FBF7F2] p-3.5"
                        >
                          <div className="flex items-center gap-3">
                            <span className="tnum min-w-[78px] rounded-lg bg-[#FCF3F5] px-2.5 py-1.5 text-center font-mono text-xs font-bold text-[#B86B78]">
                              {r.pointsCost.toLocaleString('id-ID')} Poin
                            </span>
                            <div>
                              <div className="text-xs font-bold text-[#3A2623]">{r.title}</div>
                              <div className="text-[11px] text-[#7A655E]">{r.subtitle}</div>
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={!canRedeem}
                            onClick={() => redeemReward(r.id)}
                            className="rounded-lg bg-[#B86B78] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#9B515F] disabled:bg-[#E8DCCE] disabled:text-[#9E727F]"
                          >
                            {canRedeem ? 'Tukar (Redeem)' : `Kurang ${r.pointsCost - pointsBalance} poin`}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Immutable Points Ledger */}
                <section className="space-y-3 rounded-2xl border border-[#EADCD1] bg-white p-5 xl:col-span-5">
                  <div>
                    <h2 className="font-editorial text-2xl font-semibold text-[#3A2623]">Ledger Poin &amp; Histori Tier</h2>
                    <p className="text-[11px] text-[#7A655E]">
                      Setiap perubahan saldo poin dicatat dalam ledger resmi RANUM.
                    </p>
                  </div>
                  <div className="divide-y divide-[#F3E9E1] text-xs">
                    {loyaltyLedger.map((tx) => (
                      <div key={tx.id} className="flex items-center justify-between gap-2 py-2.5">
                        <div>
                          <div className="font-semibold text-[#3A2623]">{tx.description}</div>
                          <div className="font-mono text-[10.5px] text-[#7A655E]">{tx.date}</div>
                        </div>
                        <span
                          className={`tnum shrink-0 font-bold ${
                            tx.pointsDelta > 0
                              ? 'text-[#1F6B43]'
                              : tx.pointsDelta < 0
                                ? 'text-[#B86B78]'
                                : 'text-[#2B5282]'
                          }`}
                        >
                          {tx.pointsDelta > 0 ? `+${tx.pointsDelta}` : tx.pointsDelta === 0 ? 'Tier ↑' : tx.pointsDelta}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </>
          )}

          {tab === 'profile' && (
            <section className="space-y-5 rounded-2xl border border-[#EADCD1] bg-white p-6">
              <h2 className="font-editorial text-3xl font-semibold text-[#3A2623]">Profil &amp; Beauty Profile</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#F3E9E1] bg-[#FBF7F2] p-4 text-xs">
                  <div className="text-[#7A655E]">Nama Lengkap</div>
                  <div className="mt-0.5 text-sm font-bold">{currentUserLabel}</div>
                </div>
                <div className="rounded-xl border border-[#F3E9E1] bg-[#FBF7F2] p-4 text-xs">
                  <div className="text-[#7A655E]">Email &amp; Telepon (Terverifikasi)</div>
                  <div className="mt-0.5 text-sm font-bold">sari.wulandari@email.id · 0812-8840-8821</div>
                </div>
                <div className="rounded-xl border border-[#F3E9E1] bg-[#FBF7F2] p-4 text-xs">
                  <div className="text-[#7A655E]">Jenis Kulit &amp; Concern</div>
                  <div className="mt-0.5 text-sm font-bold">
                    {beautyProfile.skinType} · {beautyProfile.skinConcerns.join(', ')}
                  </div>
                </div>
                <div className="rounded-xl border border-[#F3E9E1] bg-[#FBF7F2] p-4 text-xs">
                  <div className="text-[#7A655E]">Tone, Undertone &amp; Preferensi Shade</div>
                  <div className="mt-0.5 text-sm font-bold">
                    {beautyProfile.skinTone} · {beautyProfile.undertone} · {beautyProfile.preferredShade}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/beauty-guide')}
                  className="rounded-xl bg-[#B86B78] px-4 py-2.5 text-xs font-semibold text-white"
                >
                  Perbarui via Skin Type Quiz
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateBeautyProfile({ personalizationEnabled: !beautyProfile.personalizationEnabled })
                  }
                  className="rounded-xl border border-[#DFC8B2] bg-white px-4 py-2.5 text-xs font-semibold text-[#3A2623]"
                >
                  Personalisasi Rekomendasi: {beautyProfile.personalizationEnabled ? 'Aktif' : 'Nonaktif'}
                </button>
              </div>
            </section>
          )}

          {tab === 'orders' && (
            <section className="space-y-4 rounded-2xl border border-[#EADCD1] bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-3xl font-semibold text-[#3A2623]">Riwayat Pesanan &amp; Retur</h2>
                <button type="button" onClick={() => navigate('/checkout')} className="text-xs font-bold text-[#B86B78] underline">
                  Buka Halaman Lacak &amp; Invoice &rarr;
                </button>
              </div>
              <div className="space-y-3">
                {orders.map((o) => (
                  <div key={o.id} className="rounded-xl border border-[#F3E9E1] bg-[#FBF7F2] p-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <strong className="font-mono text-sm">#{o.id}</strong> · {o.createdAt} · {o.serviceName}
                      </div>
                      <span className="rounded-full bg-[#FCF3F5] px-2.5 py-0.5 font-bold text-[#B86B78]">{o.status}</span>
                    </div>
                    <div className="mt-2 text-[#7A655E]">
                      {o.items.map((it) => `${it.productName} (${it.variantLabel}) ×${it.qty}`).join(', ')}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#EADCD1] pt-2.5">
                      <strong className="tnum text-sm">{formatIDR(o.totalAmount)}</strong>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => navigate('/checkout')}
                          className="rounded-lg border border-[#DFC8B2] bg-white px-3 py-1.5 font-semibold"
                        >
                          Lihat Invoice &amp; Tracking
                        </button>
                        {o.status !== 'Return Requested' && o.status !== 'Refunded' && (
                          <button
                            type="button"
                            onClick={() => requestOrderReturn(o.id, 'Pengajuan retur / komplain oleh customer')}
                            className="rounded-lg border border-[#E7C3C7] px-3 py-1.5 font-semibold text-[#A32A38]"
                          >
                            Ajukan Retur
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {tab === 'wishlist' && (
            <section className="space-y-4">
              <h2 className="font-editorial text-3xl font-semibold text-[#3A2623]">Wishlist Produk ({wishedProducts.length})</h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {wishedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} compact />
                ))}
              </div>
            </section>
          )}

          {tab === 'addresses' && (
            <section className="space-y-4 rounded-2xl border border-[#EADCD1] bg-white p-6">
              <h2 className="font-editorial text-3xl font-semibold text-[#3A2623]">Daftar Alamat Pengiriman</h2>
              <div className="grid gap-3 md:grid-cols-2">
                {addresses.map((a) => (
                  <div key={a.id} className="rounded-xl border border-[#EADCD1] bg-[#FBF7F2] p-4 text-xs">
                    <div className="flex items-center justify-between">
                      <strong>{a.label}</strong>
                      {a.isPrimary && (
                        <span className="rounded-full bg-[#B86B78] px-2 py-0.5 text-[10px] font-bold text-white">Utama</span>
                      )}
                    </div>
                    <div className="mt-1 font-semibold">{a.recipient} · {a.phone}</div>
                    <div className="mt-0.5 text-[#7A655E]">{a.address}, {a.cityProvince} {a.postalCode}</div>
                  </div>
                ))}
              </div>
              <form
                className="grid gap-3 rounded-xl border border-[#F3E9E1] bg-[#FBF7F2] p-4 text-xs md:grid-cols-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newAddrLabel.trim() || !newAddrText.trim()) return;
                  addAddress({
                    label: newAddrLabel.trim(),
                    recipient: currentUserLabel,
                    phone: '0812-8840-8821',
                    address: newAddrText.trim(),
                    cityProvince: newAddrCity,
                    postalCode: '12950',
                    isPrimary: false,
                  });
                  setNewAddrLabel('');
                  setNewAddrText('');
                }}
              >
                <input
                  value={newAddrLabel}
                  onChange={(e) => setNewAddrLabel(e.target.value)}
                  placeholder="Label (mis. Rumah Bandung)"
                  className="rounded-lg border border-[#EADCD1] bg-white px-3 py-2"
                />
                <input
                  value={newAddrText}
                  onChange={(e) => setNewAddrText(e.target.value)}
                  placeholder="Alamat lengkap..."
                  className="rounded-lg border border-[#EADCD1] bg-white px-3 py-2"
                />
                <button type="submit" className="rounded-lg bg-[#B86B78] px-4 py-2 font-semibold text-white">
                  + Tambah Alamat
                </button>
              </form>
            </section>
          )}

          {tab === 'privacy' && (
            <section className="space-y-5 rounded-2xl border border-[#EADCD1] bg-white p-6">
              {/* Theme Appearance Settings (Light / Dark / System) */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5C5CC] bg-[#FCF3F5]/60 p-4">
                <div>
                  <h3 className="text-sm font-bold text-[#3A2623]">Mode Tampilan Aplikasi (Light &amp; Dark Mode)</h3>
                  <p className="mt-0.5 text-[11px] text-[#7A655E]">
                    Pilih mode Terang (Warm Ivory), Gelap (Deep Cocoa &amp; Rosewood), atau ikuti preferensi perangkat secara otomatis.
                  </p>
                </div>
                <ThemeSegmentedControl />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <Bell className="h-5 w-5 text-[#B86B78]" />
                <h2 className="font-editorial text-3xl font-semibold text-[#3A2623]">
                  Preferensi Notifikasi Web Push &amp; Privasi Akun
                </h2>
              </div>
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between rounded-xl border border-[#F3E9E1] bg-[#FBF7F2] p-3.5">
                  <div>
                    <strong>Transaksi, Pembayaran &amp; Status Pengiriman</strong>
                    <div className="text-[11px] text-[#7A655E]">Wajib aktif agar update pesanan &amp; overload tetap tersampaikan.</div>
                  </div>
                  <span className="rounded-full bg-[#EBF5EF] px-3 py-1 font-bold text-[#1F6B43]">Wajib Aktif</span>
                </div>
                {(
                  [
                    { key: 'consultation', title: 'Balasan Live Chat Beauty Consultant', sub: 'Notifikasi pesan masuk & antrean konsultasi.' },
                    { key: 'loyalty', title: 'Poin Masuk, Expiry & Upgrade Tier', sub: 'Pengingat poin mendekati kedaluwarsa & status membership.' },
                    { key: 'promo', title: 'Promo, Flash Sale & Campaign', sub: 'Dapat dimatikan kapan saja tanpa mengganggu notifikasi transaksi.' },
                  ] as const
                ).map((item) => (
                  <label
                    key={item.key}
                    className="flex cursor-pointer items-center justify-between rounded-xl border border-[#EADCD1] bg-white p-3.5"
                  >
                    <div>
                      <strong>{item.title}</strong>
                      <div className="text-[11px] text-[#7A655E]">{item.sub}</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={notificationPrefs[item.key]}
                      onChange={(e) => updateNotificationPrefs({ [item.key]: e.target.checked })}
                      className="ranum-toggle"
                    />
                  </label>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
