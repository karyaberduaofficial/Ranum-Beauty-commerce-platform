import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  MessageCircle,
  Search,
  Send,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useRanum } from '../context/RanumStore';
import { ConsultantAvatar } from '../components/ConsultantAvatar';
import { BrandLogo } from '../components/BrandLogo';
import { ThemeToggleButton } from '../components/MotionPrimitives';
import { formatIDR } from '../utils/format';

export const ConsultantWorkspacePage: React.FC = () => {
  const {
    consultants,
    setConsultantStatus,
    consultations,
    sendChatMessage,
    acceptQueuedChat,
    handoverChat,
    updateInternalNote,
    endConsultation,
    beautyProfile,
    products,
    navigate,
    setRole,
  } = useRanum();

  const currentConsultant = consultants.find((c) => c.id === 'cons-alya') ?? consultants[1];
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'queued' | 'ended'>('all');
  const [selectedSessionId, setSelectedSessionId] = useState<string>(consultations[0]?.id ?? '');
  const [replyText, setReplyText] = useState<string>('');
  const [catalogSearch, setCatalogSearch] = useState<string>('');
  const [noteDraft, setNoteDraft] = useState<string>('');

  const filteredQueue = useMemo(() => {
    if (filterStatus === 'all') return consultations;
    return consultations.filter((c) => c.status === filterStatus);
  }, [consultations, filterStatus]);

  const activeSession =
    consultations.find((c) => c.id === selectedSessionId) ?? consultations[0];

  const catalogFiltered = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.variants.some((v) => v.sku.toLowerCase().includes(q) || v.label.toLowerCase().includes(q))
    );
  }, [products, catalogSearch]);

  const quickReplies = [
    'Tampilan warna dapat sedikit berbeda tergantung pencahayaan layar dan kondisi kulit ya Kak.',
    'Untuk rutinitas pagi, pastikan Sunscreen SPF 50+ digunakan sebagai langkah terakhir setelah moisturizer.',
    'Eksfoliator cukup digunakan 2× seminggu pada malam hari dan tidak digabung retinoid bersamaan.',
    'Bila mengalami iritasi berat/keluhan medis, mohon hentikan pemakaian dan segera konsultasikan ke dokter kulit.',
  ];

  return (
    <div className="ranum-page-enter min-h-dvh bg-[#FBF7F2] text-[#3A2623]">
      {/* Mode A Clean Operational Topbar */}
      <header className="sticky top-0 z-30 border-b border-[#EADCD1] bg-white">
        <div className="ranum-container flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setRole('customer');
                navigate('/');
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-[#EADCD1] px-2.5 py-1.5 text-xs font-semibold text-[#554C47] hover:bg-[#FBF7F2]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Storefront
            </button>
            <div>
              <div className="flex items-center gap-2.5">
                <BrandLogo variant="secondary" className="h-6 w-auto object-contain" />
                <span className="rounded-md bg-[#EBF5EF] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1F6B43]">
                  Beauty Consultant Workspace
                </span>
              </div>
              <div className="text-[11px] text-[#7A655E]">
                Role khusus staf (non-Admin · data keuangan &amp; transaksi tersembunyi sesuai RBAC PRD &sect;5.5)
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <ThemeToggleButton />
            <div className="flex items-center gap-2 rounded-xl border border-[#EADCD1] bg-[#FBF7F2] px-3 py-1.5 text-xs">
              <div className="overflow-hidden rounded-lg border border-[#EADCD1]">
                <ConsultantAvatar avatarKey={currentConsultant.avatarKey} size={28} />
              </div>
              <div>
                <div className="font-bold leading-none">{currentConsultant.name}</div>
                <div className="text-[10px] text-[#7A655E]">★ {currentConsultant.rating} · Avg Respon {currentConsultant.avgResponseSec} dtk</div>
              </div>
            </div>
            <select
              value={currentConsultant.status}
              onChange={(e) =>
                setConsultantStatus(
                  currentConsultant.id,
                  e.target.value as 'online' | 'busy' | 'offline'
                )
              }
              className="rounded-lg border border-[#EADCD1] bg-white px-3 py-2 text-xs font-semibold text-[#1F6B43]"
            >
              <option value="online">● Online (Menerima Chat)</option>
              <option value="busy">● Sedang Melayani</option>
              <option value="offline">● Offline</option>
            </select>
          </div>
        </div>
      </header>

      {/* 3-Pane Full-Width Operational Workspace */}
      <div className="ranum-container grid gap-4 py-5 xl:grid-cols-12">
        {/* PANE 1: QUEUE & STATUS FILTER */}
        <section className="flex h-[calc(100dvh-110px)] flex-col rounded-xl border border-[#EADCD1] bg-white p-3.5 xl:col-span-3">
          <div className="flex items-center justify-between pb-2">
            <strong className="text-xs">Antrean &amp; Percakapan ({consultations.length})</strong>
            <span className="rounded-full bg-[#FCF3F5] px-2 py-0.5 text-[10px] font-bold text-[#B86B78]">
              Auto-Assign
            </span>
          </div>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: 'Semua' },
                { id: 'active', label: 'Aktif' },
                { id: 'queued', label: 'Antre' },
                { id: 'ended', label: 'Selesai' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterStatus(f.id)}
                className={`rounded-full px-2.5 py-1 text-[10.5px] font-semibold ${
                  filterStatus === f.id ? 'bg-[#B86B78] text-white' : 'bg-[#FBF7F2] text-[#554C47]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto pr-1">
            {filteredQueue.map((sess) => {
              const selected = activeSession?.id === sess.id;
              const lastMsg = sess.messages[sess.messages.length - 1];
              return (
                <div
                  key={sess.id}
                  onClick={() => {
                    setSelectedSessionId(sess.id);
                    setNoteDraft(sess.internalNotes);
                  }}
                  className={`cursor-pointer rounded-xl border p-3 text-xs transition-colors ${
                    selected ? 'border-[#B86B78] bg-[#FCF3F5]/60' : 'border-[#F3E9E1] bg-white hover:bg-[#FBF7F2]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <strong className="text-[#3A2623]">{sess.customerName}</strong>
                    <span className="rounded-full bg-[#E8DCCE] px-2 py-0.5 text-[10px] font-semibold text-[#9E727F]">
                      {sess.customerTier}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold ${
                        sess.status === 'active'
                          ? 'bg-[#EBF5EF] text-[#1F6B43]'
                          : sess.status === 'queued'
                            ? 'bg-[#FEF5E6] text-[#9A5B13]'
                            : 'bg-[#F3E9E1] text-[#7A655E]'
                      }`}
                    >
                      {sess.status === 'queued' ? `Antre ${sess.waitMinutes}m` : sess.status}
                    </span>
                    <span className="text-[10.5px] text-[#B86B78]">{sess.topic}</span>
                  </div>
                  <p className="mt-1.5 truncate text-[11px] text-[#7A655E]">{lastMsg?.text}</p>
                  {sess.status === 'queued' && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        acceptQueuedChat(sess.id, currentConsultant.id);
                        setSelectedSessionId(sess.id);
                      }}
                      className="mt-2 w-full rounded-lg bg-[#B86B78] py-1.5 text-[11px] font-semibold text-white"
                    >
                      Terima Percakapan
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* PANE 2: LIVE CHAT + HANDOVER + HIDDEN INTERNAL NOTES */}
        <section className="flex h-[calc(100dvh-110px)] flex-col overflow-hidden rounded-xl border border-[#EADCD1] bg-white xl:col-span-5">
          {activeSession && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EADCD1] px-4 py-3">
                <div>
                  <div className="flex items-center gap-2 text-sm font-bold">
                    {activeSession.customerName}
                    <span className="rounded-full bg-[#E8DCCE] px-2 py-0.5 text-[10px] text-[#9E727F]">
                      {activeSession.topic}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#7A655E]">{activeSession.previousSummary}</div>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => handoverChat(activeSession.id, 'cons-nadia')}
                    className="rounded-lg border border-[#EADCD1] px-2.5 py-1.5 text-[11px] font-semibold hover:bg-[#FBF7F2]"
                  >
                    Handover ke Nadia
                  </button>
                  <button
                    type="button"
                    onClick={() => endConsultation(activeSession.id, 'Edukasi & Rekomendasi Produk')}
                    className="rounded-lg bg-[#B86B78] px-3 py-1.5 text-[11px] font-semibold text-white"
                  >
                    Akhiri Sesi
                  </button>
                </div>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto bg-[#FCF9F5] p-4">
                {activeSession.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${
                      m.sender === 'consultant'
                        ? 'items-end'
                        : m.sender === 'system'
                          ? 'items-center'
                          : 'items-start'
                    }`}
                  >
                    {m.sender === 'system' ? (
                      <span className="rounded-full bg-[#E8DCCE] px-3 py-1 text-[10.5px] font-semibold text-[#9E727F]">
                        {m.text}
                      </span>
                    ) : (
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                          m.sender === 'consultant'
                            ? 'rounded-br-sm bg-[#B86B78] text-white'
                            : 'rounded-bl-sm border border-[#EADCD1] bg-white text-[#3A2623]'
                        }`}
                      >
                        {m.text}
                        {m.productCardId && (
                          <div className="mt-1.5 rounded-lg bg-white/15 px-2.5 py-1 text-[10.5px] font-semibold">
                            [Kartu Produk Terkirim: {products.find((p) => p.id === m.productCardId)?.name}]
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Hidden Internal Notes (PRD §10.6) */}
              <div className="border-t border-[#EBC687] bg-[#FEF5E6] px-4 py-2.5 text-xs">
                <div className="flex items-center justify-between text-[11px] font-bold text-[#74420A]">
                  <span className="inline-flex items-center gap-1">
                    <Lock className="h-3.5 w-3.5" /> Catatan Internal Konsultasi (Tidak Ditampilkan ke Customer)
                  </span>
                  <button
                    type="button"
                    onClick={() => updateInternalNote(activeSession.id, noteDraft || activeSession.internalNotes)}
                    className="rounded-md bg-[#74420A] px-2.5 py-0.5 text-[10px] font-semibold text-white"
                  >
                    Simpan Catatan
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={noteDraft || activeSession.internalNotes}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Tulis catatan internal untuk tindak lanjut / handover..."
                  className="mt-1.5 w-full rounded-lg border border-[#EBC687] bg-white/90 p-2 text-[11.5px] text-[#3A2623] outline-none"
                />
              </div>

              {/* Quick Replies & Send */}
              <div className="border-t border-[#EADCD1] bg-white p-3">
                <div className="mb-2 flex flex-wrap gap-1.5">
                  {quickReplies.map((qr, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setReplyText(qr)}
                      className="rounded-full border border-[#EADCD1] bg-[#FBF7F2] px-2.5 py-0.5 text-[10px] font-medium text-[#554C47] hover:border-[#B86B78]"
                    >
                      Quick Reply #{i + 1}
                    </button>
                  ))}
                </div>
                <form
                  className="flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!replyText.trim()) return;
                    sendChatMessage(activeSession.id, 'consultant', replyText.trim());
                    setReplyText('');
                  }}
                >
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Balas sesuai konteks pertanyaan & data produk terverifikasi..."
                    className="flex-1 rounded-lg border border-[#EADCD1] bg-[#FBF7F2] px-3 py-2 text-xs outline-none focus:border-[#B86B78]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#B86B78] px-4 py-2 text-xs font-semibold text-white"
                  >
                    <Send className="h-3.5 w-3.5" /> Kirim
                  </button>
                </form>
              </div>
            </>
          )}
        </section>

        {/* PANE 3: CONSENT-GATED CUSTOMER SUMMARY + LIVE PRODUCT CATALOG PANEL */}
        <section className="flex h-[calc(100dvh-110px)] flex-col gap-3 xl:col-span-4">
          {/* Consent-Gated Beauty Profile */}
          <div className="rounded-xl border border-[#EADCD1] bg-white p-4 text-xs">
            <div className="flex items-center justify-between">
              <strong className="inline-flex items-center gap-1.5">
                <UserCheck className="h-4 w-4 text-[#B86B78]" /> Beauty Profile Customer
              </strong>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  activeSession?.beautyProfileShared
                    ? 'bg-[#EBF5EF] text-[#1F6B43]'
                    : 'bg-[#FCECED] text-[#A32A38]'
                }`}
              >
                {activeSession?.beautyProfileShared ? 'Izin Disetujui' : 'Belum Diizinkan'}
              </span>
            </div>
            {activeSession?.beautyProfileShared ? (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-[#FBF7F2] p-2">
                  <div className="text-[10px] text-[#7A655E]">Skin Type</div>
                  <strong>{beautyProfile.skinType}</strong>
                </div>
                <div className="rounded-lg bg-[#FBF7F2] p-2">
                  <div className="text-[10px] text-[#7A655E]">Tone &amp; Undertone</div>
                  <strong>{beautyProfile.skinTone} · {beautyProfile.undertone}</strong>
                </div>
                <div className="col-span-2 rounded-lg bg-[#FBF7F2] p-2">
                  <div className="text-[10px] text-[#7A655E]">Skin Concern &amp; Catatan</div>
                  <strong>{beautyProfile.skinConcerns.join(', ')}</strong> — {beautyProfile.notes}
                </div>
              </div>
            ) : (
              <p className="mt-2 text-[11px] text-[#7A655E]">
                Customer belum menyetujui pembagian Beauty Profile. Minta konfirmasi atau tanyakan kebutuhan kulit secara sopan di chat.
              </p>
            )}
          </div>

          {/* Product Catalog Side Panel */}
          <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-[#EADCD1] bg-white p-4">
            <div className="mb-2 flex items-center justify-between">
              <strong className="inline-flex items-center gap-1.5 text-xs">
                <ShieldCheck className="h-4 w-4 text-[#B86B78]" /> Katalog Produk &amp; Kirim Kartu
              </strong>
              <span className="text-[10.5px] font-semibold text-[#1F6B43]">Stok Live</span>
            </div>
            <div className="mb-3 flex items-center gap-2 rounded-lg border border-[#EADCD1] bg-[#FBF7F2] px-2.5 py-1.5">
              <Search className="h-3.5 w-3.5 text-[#7A655E]" />
              <input
                type="search"
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                placeholder="Cari SKU, shade, key ingredients..."
                className="w-full bg-transparent text-xs outline-none"
              />
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto pr-1">
              {catalogFiltered.map((p) => {
                const v = p.variants[0];
                return (
                  <div key={p.id} className="flex items-center gap-3 rounded-xl border border-[#F3E9E1] p-2.5 text-xs">
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="h-12 w-12 shrink-0 rounded-lg bg-[#FBF7F2] object-contain p-1"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-bold text-[#3A2623]">{p.name}</div>
                      <div className="truncate text-[10.5px] text-[#7A655E]">
                        {v.label} · {p.keyIngredients.slice(0, 2).join(', ')} · Stok {v.stockAvailable}
                      </div>
                      <div className="mt-1 flex items-center justify-between">
                        <strong className="tnum text-[#B86B78]">{formatIDR(v.price)}</strong>
                        <button
                          type="button"
                          onClick={() =>
                            activeSession &&
                            sendChatMessage(
                              activeSession.id,
                              'consultant',
                              `Aku bagikan kartu produk ${p.name} (${v.label}) sesuai kebutuhan Kakak ya:`,
                              { productId: p.id, variantId: v.id }
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-[#B86B78] px-2.5 py-1 text-[10.5px] font-semibold text-[#B86B78] hover:bg-[#FCF3F5]"
                        >
                          <MessageCircle className="h-3 w-3" /> Kirim Kartu
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-2 flex items-center gap-1.5 border-t border-[#F3E9E1] pt-2 text-[10px] text-[#7A655E]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#1F6B43]" />
              Sertifikasi Anda: {currentConsultant.certification} ({currentConsultant.issuer})
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
