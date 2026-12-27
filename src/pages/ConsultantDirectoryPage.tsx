import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Lock,
  Send,
  ShieldAlert,
  ShoppingBag,
  Star,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useRanum } from '../context/RanumStore';
import { ConsultantAvatar } from '../components/ConsultantAvatar';
import { BrandLogo } from '../components/BrandLogo';
import { Reveal } from '../components/MotionPrimitives';
import { formatIDR } from '../utils/format';
import type { ConsultationSession } from '../types';

const TOPICS: ConsultationSession['topic'][] = [
  'Skincare',
  'Make Up & Shade',
  'Skincare Routine',
  'Info Produk',
  'Lainnya',
];

export const ConsultantDirectoryPage: React.FC = () => {
  const {
    consultants,
    consultations,
    activeCustomerChatId,
    setActiveCustomerChatId,
    startConsultation,
    sendChatMessage,
    endConsultation,
    toggleSessionBeautyProfileShare,
    beautyProfile,
    products,
    addToCart,
    navigate,
    isOnline,
  } = useRanum();

  const [topicFilter, setTopicFilter] = useState<string>('Semua');
  const [selectedTopic, setSelectedTopic] = useState<ConsultationSession['topic']>('Make Up & Shade');
  const [messageInput, setMessageInput] = useState<string>('');
  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [showRatingBox, setShowRatingBox] = useState<boolean>(false);

  const activeSession = useMemo(
    () => consultations.find((c) => c.id === activeCustomerChatId) ?? consultations[0],
    [consultations, activeCustomerChatId]
  );

  const activeConsultant = useMemo(
    () => consultants.find((c) => c.id === activeSession?.consultantId) ?? consultants[1],
    [consultants, activeSession]
  );

  const visibleConsultants = useMemo(() => {
    if (topicFilter === 'Semua') return consultants;
    return consultants.filter(
      (c) =>
        c.specialization.toLowerCase().includes(topicFilter.toLowerCase()) ||
        c.topicTags.some((t) => t.toLowerCase().includes(topicFilter.toLowerCase()))
    );
  }, [consultants, topicFilter]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !activeSession) return;
    sendChatMessage(activeSession.id, 'customer', messageInput.trim());
    setMessageInput('');
  };

  return (
    <div className="ranum-container space-y-6 py-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5D9CC] pb-5">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#765747]">
            Direktori Staf Perempuan RANUM · Terverifikasi Sertifikat
          </div>
          <h1 className="font-editorial text-4xl font-semibold text-[#302A28] sm:text-5xl">
            Beauty Consultant &amp; Live Chat Real-Time
          </h1>
          <p className="mt-1 text-xs text-[#6E635E] sm:text-sm">
            Konsultasi langsung pemilihan produk, shade make up, dan urutan skincare dasar secara kontekstual (bukan diagnosis medis).
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['Semua', 'Skincare', 'Make Up', 'Routine'].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setTopicFilter(f)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                topicFilter === f ? 'bg-[#743E49] text-white' : 'border border-[#E5D9CC] bg-white text-[#5C514B]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Left Consultant Directory + Right Real-Time Live Chat */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* LEFT: 4 Distinct Indonesian Female Consultants (PRD §10.2) */}
        <div className="space-y-4 xl:col-span-7">
          {/* Topic pre-selector */}
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#E5D9CC] bg-white px-4 py-3 text-xs">
            <span className="font-bold text-[#302A28]">Topik Konsultasi:</span>
            {TOPICS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setSelectedTopic(t)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                  selectedTopic === t ? 'bg-[#F4EAEC] text-[#743E49] ring-1 ring-[#743E49]' : 'bg-[#FAF7F3] text-[#5C514B]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {visibleConsultants.map((c, idx) => {
              const isCurrent = activeConsultant.id === c.id;
              return (
                <Reveal key={c.id} delayMs={idx * 65}>
                <article
                  className={`ranum-hover-card flex h-full flex-col justify-between gap-3 rounded-[22px] border bg-white p-4 transition-colors ${
                    isCurrent ? 'border-[#743E49] ring-1 ring-[#743E49]/20' : 'border-[#E5D9CC]'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start gap-3.5">
                      <div className="shrink-0 overflow-hidden rounded-2xl border border-[#E5D9CC]">
                        <ConsultantAvatar avatarKey={c.avatarKey} size={78} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <h2 className="font-sans text-sm font-bold text-[#302A28]">{c.name}</h2>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              c.status === 'online'
                                ? 'bg-[#EBF5EF] text-[#1F6B43]'
                                : c.status === 'busy'
                                  ? 'bg-[#FEF5E6] text-[#9A5B13]'
                                  : 'bg-[#E8DCCE] text-[#765747]'
                            }`}
                          >
                            {c.status === 'online'
                              ? 'Online'
                              : c.status === 'busy'
                                ? 'Sedang Melayani'
                                : 'Offline'}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs font-semibold text-[#743E49]">{c.specialization}</div>
                        <div className="mt-1.5 text-[11px] leading-snug text-[#6E635E]">
                          <strong className="inline-flex items-center gap-1 text-[#302A28]">
                            <CheckCircle2 className="h-3 w-3 text-[#1F6B43]" /> Terverifikasi:
                          </strong>{' '}
                          {c.certification} ({c.issuer} · {c.certYear})
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#EFE6DC] bg-[#FAF8F5] p-3">
                      <p className="text-[11.5px] leading-relaxed text-[#302A28]">{c.bio}</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {c.topicTags.map((tag) => (
                          <span key={tag} className="rounded-full bg-[#E8DCCE] px-2.5 py-0.5 text-[10px] font-semibold text-[#765747]">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F1EAE1] pt-3 text-[11px] text-[#6E635E]">
                    <div>
                      <strong className="text-[#302A28]">{c.experienceYears} thn</strong> · ★ {c.rating.toFixed(2)} ·{' '}
                      {c.schedule.split('·')[1]?.trim() ?? c.schedule}
                    </div>
                    <button
                      type="button"
                      disabled={c.status === 'offline'}
                      onClick={() => {
                        const sid = startConsultation(c.id, selectedTopic);
                        setActiveCustomerChatId(sid);
                      }}
                      className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap ${
                        c.status === 'online'
                          ? 'bg-[#743E49] text-white hover:bg-[#5C2E38]'
                          : 'border border-[#E5D9CC] bg-[#FAF7F3] text-[#5C514B] disabled:opacity-50'
                      }`}
                    >
                      {isCurrent
                        ? 'Aktif di Chat'
                        : c.status === 'online'
                          ? 'Mulai Konsultasi'
                          : c.status === 'busy'
                            ? 'Masuk Antrean'
                            : 'Offline'}
                    </button>
                  </div>
                </article>
                </Reveal>
              );
            })}
          </div>

          <div className="rounded-xl border border-[#DFD1C2] bg-[#E8DCCE]/60 px-4 py-3 text-[11.5px] text-[#302A28]">
            <strong>Ketentuan Identitas Staf &amp; Privasi (PRD &sect;10.2):</strong> Seluruh Beauty Consultant RANUM adalah staf perempuan dengan bukti sertifikasi tersimpan secara internal. Foto staf aktual diterbitkan dengan persetujuan tertulis.
          </div>
        </div>

        {/* RIGHT: REAL-TIME CUSTOMER LIVE CHAT PANEL (PRD §10.3–§10.5) */}
        <section className="flex h-[680px] flex-col overflow-hidden rounded-2xl border border-[#E5D9CC] bg-white xl:col-span-5">
          {/* Chat Header with RANUM Brand Mark */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE6DC] bg-gradient-to-r from-[#FBF8F3] to-[#F4EAEC]/45 px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="overflow-hidden rounded-full border-2 border-[#D7C0A8]">
                <ConsultantAvatar avatarKey={activeConsultant.avatarKey} size={44} />
              </div>
              <div>
                <div className="flex items-center gap-2 text-sm font-bold text-[#302A28]">
                  {activeConsultant.name}
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      isOnline ? 'bg-[#EBF5EF] text-[#1F6B43]' : 'bg-[#FEF5E6] text-[#9A5B13]'
                    }`}
                  >
                    {isOnline ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                    {isOnline ? 'Real-Time' : 'Reconnect...'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-[#6E635E]">
                  <BrandLogo variant="secondary" className="h-3.5 w-auto opacity-85" />
                  <span>&middot;</span>
                  <span>
                    Topik: <strong className="text-[#743E49]">{activeSession?.topic}</strong>
                  </span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowRatingBox((s) => !s)}
              className="rounded-lg border border-[#E7C3C7] px-3 py-1.5 text-[11px] font-semibold text-[#A32A38] hover:bg-[#FCECED]"
            >
              Akhiri &amp; Nilai
            </button>
          </div>

          {/* Consent-Gated Beauty Profile Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE6DC] bg-[#FAF7F3] px-4 py-2 text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-[#302A28]">
              <Lock className="h-3.5 w-3.5 text-[#743E49]" />
              {activeSession?.beautyProfileShared ? (
                <>
                  <strong>Beauty Profile dibagikan:</strong> {beautyProfile.skinType} · {beautyProfile.undertone} Undertone
                </>
              ) : (
                <span>Beauty Profile tidak dibagikan ke konsultan</span>
              )}
            </span>
            <button
              type="button"
              onClick={() => activeSession && toggleSessionBeautyProfileShare(activeSession.id)}
              className="font-semibold text-[#743E49] underline"
            >
              {activeSession?.beautyProfileShared ? 'Cabut Izin' : 'Bagikan dengan Izin'}
            </button>
          </div>

          {/* Optional Rating Box */}
          {showRatingBox && activeSession && (
            <div className="border-b border-[#E5D9CC] bg-[#F4EAEC] px-4 py-3 text-xs">
              <div className="font-bold text-[#302A28]">Beri Penilaian Layanan Konsultasi</div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setFeedbackRating(n)}
                      className="text-lg text-[#D99B43]"
                    >
                      <Star className="h-5 w-5" fill={n <= feedbackRating ? '#D99B43' : 'none'} />
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    endConsultation(activeSession.id, 'Rekomendasi Produk Selesai', feedbackRating);
                    setShowRatingBox(false);
                  }}
                  className="rounded-lg bg-[#743E49] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Simpan Rating &amp; Tutup Sesi
                </button>
              </div>
            </div>
          )}

          {/* Chat Thread */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-[#FCF9F5] p-4">
            {activeSession?.messages.map((msg) => {
              if (msg.sender === 'system') {
                return (
                  <div key={msg.id} className="text-center">
                    <span className="inline-block rounded-full bg-[#E8DCCE] px-3 py-1 text-[10.5px] font-semibold text-[#765747]">
                      {msg.text}
                    </span>
                  </div>
                );
              }
              const isCustomer = msg.sender === 'customer';
              const cardProduct = msg.productCardId
                ? products.find((p) => p.id === msg.productCardId)
                : undefined;
              const cardVariant =
                cardProduct?.variants.find((v) => v.id === msg.variantId) ?? cardProduct?.variants[0];

              return (
                <div key={msg.id} className={`flex flex-col ${isCustomer ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      isCustomer
                        ? 'rounded-br-sm bg-[#743E49] text-white'
                        : 'rounded-bl-sm border border-[#E5D9CC] bg-white text-[#302A28]'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* Interactive Product Card inside Chat (PRD §10.3) */}
                  {cardProduct && cardVariant && (
                    <div className="mt-2 flex w-[88%] items-center gap-3 rounded-xl border border-[#D7C0A8] bg-white p-3 shadow-xs">
                      <img
                        src={cardProduct.images[0]}
                        alt={cardProduct.name}
                        className="h-14 w-14 shrink-0 rounded-lg bg-[#FAF6F0] object-contain p-1"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-bold uppercase text-[#743E49]">Kartu Produk Rekomendasi</div>
                        <div className="truncate text-xs font-bold text-[#302A28]">{cardProduct.name}</div>
                        <div className="text-[11px] text-[#6E635E]">
                          {cardVariant.label} · Stok {cardVariant.stockAvailable}
                        </div>
                        <div className="mt-1.5 flex items-center justify-between gap-2">
                          <span className="tnum text-xs font-bold text-[#302A28]">
                            {formatIDR(cardVariant.price)}
                          </span>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => navigate(`/product/${cardProduct.slug}`)}
                              className="rounded-md border border-[#E5D9CC] px-2 py-1 text-[10.5px] font-semibold"
                            >
                              Detail
                            </button>
                            <button
                              type="button"
                              onClick={() => addToCart(cardProduct.id, cardVariant.id, 1)}
                              className="inline-flex items-center gap-1 rounded-md bg-[#743E49] px-2 py-1 text-[10.5px] font-semibold text-white"
                            >
                              <ShoppingBag className="h-3 w-3" /> + Tas
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <span className="mt-1 text-[10px] text-[#6E635E]">
                    {isCustomer ? `${msg.timestamp} · ${msg.status === 'read' ? 'Dibaca ✓✓' : 'Terkirim ✓'}` : `${msg.senderName} · ${msg.timestamp}`}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Quick Prompt Chips & Input */}
          <div className="border-t border-[#EFE6DC] bg-white p-3">
            <div className="mb-2 flex flex-wrap gap-1.5">
              {[
                'Rekomendasi shade sawo matang warm?',
                'Urutan serum kulit sensitif?',
                'Saya mengalami iritasi berat',
              ].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setMessageInput(q)}
                  className="rounded-full border border-[#E5D9CC] bg-[#FAF7F3] px-2.5 py-1 text-[10.5px] font-medium text-[#765747] hover:border-[#743E49]"
                >
                  {q}
                </button>
              ))}
            </div>
            <form onSubmit={handleSend} className="flex gap-2">
              <input
                type="text"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder="Tulis pertanyaan skincare, shade, atau rutinitas..."
                className="flex-1 rounded-xl border border-[#E5D9CC] bg-[#FAF8F5] px-3.5 py-2 text-xs outline-none focus:border-[#743E49]"
              />
              <button
                type="submit"
                disabled={!isOnline}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#743E49] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5C2E38] disabled:opacity-45"
              >
                <Send className="h-3.5 w-3.5" /> Kirim
              </button>
            </form>
            <div className="mt-2 flex items-center gap-1.5 text-[10px] text-[#6E635E]">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#743E49]" />
              Context Guard (PRD &sect;10.4): Konsultasi tidak menggantikan dokter kulit. Gejala iritasi berat diarahkan ke tenaga kesehatan.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
