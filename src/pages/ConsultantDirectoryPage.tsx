import React, { useMemo, useState } from 'react';
import {
  Info,
  Lock,
  Search,
  Send,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Star,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useRanum } from '../context/RanumStore';
import { ConsultantAvatar } from '../components/ConsultantAvatar';
import { BrandLogo } from '../components/BrandLogo';
import { AnimatedHeading, Reveal } from '../components/MotionPrimitives';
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
  const [searchStaff, setSearchStaff] = useState<string>('');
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
    const q = searchStaff.trim().toLowerCase();
    return consultants.filter((c) => {
      if (topicFilter === 'Online' && c.status !== 'online') return false;
      if (
        topicFilter !== 'Semua' &&
        topicFilter !== 'Online' &&
        !c.specialization.toLowerCase().includes(topicFilter.toLowerCase()) &&
        !c.topicTags.some((t) => t.toLowerCase().includes(topicFilter.toLowerCase()))
      ) {
        return false;
      }
      if (
        q &&
        !c.name.toLowerCase().includes(q) &&
        !c.specialization.toLowerCase().includes(q) &&
        !c.topicTags.some((t) => t.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [consultants, topicFilter, searchStaff]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !activeSession) return;
    sendChatMessage(activeSession.id, 'customer', messageInput.trim());
    setMessageInput('');
  };

  return (
    <div className="ranum-container space-y-6 py-8">
      {/* Soft-Luxury Editorial Header */}
      <div className="ranum-ambient-gradient rounded-[28px] border border-[#E5C5CC] bg-gradient-to-r from-[#FFFDFB] via-[#FCF0F3] to-[#F4E6DA] p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#B86B78]">
              <Sparkles className="h-3.5 w-3.5" /> Direktori {consultants.length} Beauty Consultant Perempuan Indonesia
            </div>
            <AnimatedHeading
              as="h1"
              text="Beauty Consultant & Live Chat Real-Time"
              className="font-editorial text-4xl font-semibold text-[#3A2623] sm:text-5xl"
            />
            <p className="max-w-2xl text-xs text-[#7A655E] sm:text-sm">
              Pilih dari {consultants.length} konsultan perempuan RANUM sesuai kebutuhan kulit, warna kulit, dan gaya riasanmu untuk konsultasi produk personal (edukasi kosmetik, bukan diagnosis medis).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {['Semua', 'Online', 'Skincare', 'Make Up', 'Routine'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setTopicFilter(f)}
                className={`ranum-btn rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  topicFilter === f
                    ? 'bg-[#B86B78] text-white'
                    : 'border border-[#EADCD1] bg-[#FFFDFB] text-[#7A655E] hover:border-[#B86B78]'
                }`}
              >
                {f === 'Semua' ? `Semua (${consultants.length})` : f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Split: Left 10 Consultants Directory + Right Sticky Live Chat */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* LEFT: 10 Distinct Diverse Indonesian Female Consultants */}
        <div className="space-y-4 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] px-4 py-3 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-bold text-[#3A2623]">Topik:</span>
              {TOPICS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSelectedTopic(t)}
                  className={`ranum-btn rounded-full px-3 py-1 text-[11px] font-semibold ${
                    selectedTopic === t
                      ? 'bg-[#FCF3F5] text-[#B86B78] ring-1 ring-[#B86B78]'
                      : 'bg-[#FBF7F2] text-[#7A655E]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5 rounded-full border border-[#EADCD1] bg-[#FBF7F2] px-3 py-1.5">
              <Search className="h-3.5 w-3.5 text-[#9E727F]" />
              <input
                type="search"
                value={searchStaff}
                onChange={(e) => setSearchStaff(e.target.value)}
                placeholder="Cari nama atau keahlian..."
                className="w-40 bg-transparent text-xs outline-none placeholder:text-[#9A857E]"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {visibleConsultants.map((c, idx) => {
              const isCurrent = activeConsultant.id === c.id;
              return (
                <Reveal key={c.id} delayMs={Math.min(idx, 5) * 45}>
                  <article
                    className={`ranum-hover-card flex h-full flex-col justify-between gap-3 rounded-[24px] border bg-[#FFFDFB] p-4 ${
                      isCurrent ? 'border-[#B86B78] ring-1 ring-[#B86B78]/25' : 'border-[#EADCD1]'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start gap-3.5">
                        <div className="shrink-0 overflow-hidden rounded-2xl border-2 border-[#EADCD1] bg-[#FBF7F2]">
                          <ConsultantAvatar avatarKey={c.avatarKey} size={82} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <h2 className="font-sans text-sm font-bold text-[#3A2623]">{c.name}</h2>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                c.status === 'online'
                                  ? 'bg-[#EBF5EF] text-[#1F6B43]'
                                  : c.status === 'busy'
                                    ? 'bg-[#FEF5E6] text-[#9A5B13]'
                                    : 'bg-[#F3E9E1] text-[#7A655E]'
                              }`}
                            >
                              {c.status === 'online'
                                ? 'Online'
                                : c.status === 'busy'
                                  ? 'Sedang Melayani'
                                  : 'Offline'}
                            </span>
                          </div>
                          <div className="text-[11px] font-medium text-[#9E727F]">{c.roleTitle}</div>
                          <div className="mt-0.5 text-xs font-semibold text-[#B86B78]">{c.specialization}</div>
                          <div className="mt-1.5 text-[10.5px] leading-snug text-[#7A655E]">
                            <strong className="text-[#3A2623]">Fokus Pelatihan:</strong> {c.certification} ({c.issuer} &middot; {c.certYear})
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl border border-[#F3E9E1] bg-[#FBF7F2] p-3">
                        <p className="text-[11.5px] leading-relaxed text-[#3A2623]">{c.bio}</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {c.topicTags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full bg-[#FCF3F5] px-2.5 py-0.5 text-[10px] font-semibold text-[#9B515F]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F3E9E1] pt-3 text-[11px] text-[#7A655E]">
                      <div>
                        <strong className="text-[#3A2623]">{c.experienceYears} thn</strong> &middot; ★ {c.rating.toFixed(2)} &middot;{' '}
                        {c.schedule.split('·')[1]?.trim() ?? c.schedule}
                      </div>
                      <button
                        type="button"
                        disabled={c.status === 'offline'}
                        onClick={() => {
                          const sid = startConsultation(c.id, selectedTopic);
                          setActiveCustomerChatId(sid);
                        }}
                        className={`ranum-btn rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap ${
                          c.status === 'online'
                            ? 'bg-[#B86B78] text-white hover:bg-[#9B515F]'
                            : 'border border-[#EADCD1] bg-[#FBF7F2] text-[#7A655E] disabled:opacity-50'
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

          {/* Transparent Honest Profile Content Notice (Section 5) */}
          <div className="flex items-start gap-2.5 rounded-2xl border border-[#EADCD1] bg-[#FCF3F5]/65 px-4 py-3 text-[11.5px] text-[#3A2623]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B86B78]" />
            <div>
              <strong>Informasi Profil Konsultan:</strong> Seluruh 10 profil Beauty Consultant di atas dikelola sebagai konten katalog layanan aplikasi RANUM untuk edukasi pemilihan produk kosmetik, dan tidak dimaksudkan sebagai klaim lisensi medis atau pengganti pemeriksaan dokter kulit.
            </div>
          </div>
        </div>

        {/* RIGHT: STICKY REAL-TIME CUSTOMER LIVE CHAT PANEL */}
        <section className="flex h-[700px] flex-col overflow-hidden rounded-[26px] border border-[#EADCD1] bg-[#FFFDFB] shadow-xs xl:sticky xl:top-24 xl:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F3E9E1] bg-gradient-to-r from-[#FFFDFB] to-[#FCF3F5] px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="overflow-hidden rounded-full border-2 border-[#DFC8B2]">
                <ConsultantAvatar avatarKey={activeConsultant.avatarKey} size={46} />
              </div>
              <div>
                <div className="flex items-center gap-2 text-sm font-bold text-[#3A2623]">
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
                <div className="flex items-center gap-2 text-[11px] text-[#7A655E]">
                  <BrandLogo variant="secondary" className="h-3.5 w-auto opacity-85" />
                  <span>&middot;</span>
                  <span>
                    Topik: <strong className="text-[#B86B78]">{activeSession?.topic}</strong>
                  </span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowRatingBox((s) => !s)}
              className="ranum-btn rounded-full border border-[#E7C3C7] px-3 py-1.5 text-[11px] font-semibold text-[#A32A38] hover:bg-[#FCECED]"
            >
              Akhiri &amp; Nilai
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F3E9E1] bg-[#FBF7F2] px-4 py-2 text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-[#3A2623]">
              <Lock className="h-3.5 w-3.5 text-[#B86B78]" />
              {activeSession?.beautyProfileShared ? (
                <>
                  <strong>Beauty Profile dibagikan:</strong> {beautyProfile.skinType} &middot; {beautyProfile.undertone} Undertone
                </>
              ) : (
                <span>Beauty Profile tidak dibagikan ke konsultan</span>
              )}
            </span>
            <button
              type="button"
              onClick={() => activeSession && toggleSessionBeautyProfileShare(activeSession.id)}
              className="font-semibold text-[#B86B78] underline"
            >
              {activeSession?.beautyProfileShared ? 'Cabut Izin' : 'Bagikan dengan Izin'}
            </button>
          </div>

          {showRatingBox && activeSession && (
            <div className="ranum-dropdown-open border-b border-[#EADCD1] bg-[#FCF3F5] px-4 py-3 text-xs">
              <div className="font-bold text-[#3A2623]">Beri Penilaian Layanan Konsultasi</div>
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
                  className="ranum-btn rounded-full bg-[#B86B78] px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  Simpan Rating
                </button>
              </div>
            </div>
          )}

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#FBF7F2]/60 p-4">
            {activeSession?.messages.map((msg) => {
              if (msg.sender === 'system') {
                return (
                  <div key={msg.id} className="text-center">
                    <span className="inline-block rounded-full bg-[#F3E9E1] px-3 py-1 text-[10.5px] font-semibold text-[#9E727F]">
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
                        ? 'rounded-br-sm bg-[#B86B78] text-white'
                        : 'rounded-bl-sm border border-[#EADCD1] bg-[#FFFDFB] text-[#3A2623]'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {cardProduct && cardVariant && (
                    <div className="mt-2 flex w-[88%] items-center gap-3 rounded-2xl border border-[#DFC8B2] bg-[#FFFDFB] p-3 shadow-xs">
                      <img
                        src={cardProduct.images[0]}
                        alt={cardProduct.name}
                        className="h-14 w-14 shrink-0 rounded-xl bg-[#FBF7F2] object-contain p-1"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-bold uppercase text-[#B86B78]">Kartu Produk Rekomendasi</div>
                        <div className="truncate text-xs font-bold text-[#3A2623]">{cardProduct.name}</div>
                        <div className="text-[11px] text-[#7A655E]">
                          {cardVariant.label} &middot; Stok {cardVariant.stockAvailable}
                        </div>
                        <div className="mt-1.5 flex items-center justify-between gap-2">
                          <span className="tnum text-xs font-bold text-[#3A2623]">
                            {formatIDR(cardVariant.price)}
                          </span>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => navigate(`/product/${cardProduct.slug}`)}
                              className="rounded-full border border-[#EADCD1] px-2.5 py-1 text-[10.5px] font-semibold"
                            >
                              Detail
                            </button>
                            <button
                              type="button"
                              onClick={() => addToCart(cardProduct.id, cardVariant.id, 1)}
                              className="ranum-btn inline-flex items-center gap-1 rounded-full bg-[#B86B78] px-2.5 py-1 text-[10.5px] font-semibold text-white"
                            >
                              <ShoppingBag className="h-3 w-3" /> + Tas
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <span className="mt-1 text-[10px] text-[#7A655E]">
                    {isCustomer
                      ? `${msg.timestamp} · ${msg.status === 'read' ? 'Dibaca ✓✓' : 'Terkirim ✓'}`
                      : `${msg.senderName} · ${msg.timestamp}`}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="border-t border-[#F3E9E1] bg-[#FFFDFB] p-3">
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
                  className="ranum-btn rounded-full border border-[#EADCD1] bg-[#FBF7F2] px-2.5 py-1 text-[10.5px] font-medium text-[#9E727F] hover:border-[#B86B78]"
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
                className="flex-1 rounded-full border border-[#EADCD1] bg-[#FBF7F2] px-4 py-2 text-xs outline-none focus:border-[#B86B78]"
              />
              <button
                type="submit"
                disabled={!isOnline}
                className="ranum-btn inline-flex items-center gap-1.5 rounded-full bg-[#B86B78] px-4 py-2 text-xs font-semibold text-white hover:bg-[#9B515F] disabled:opacity-45"
              >
                <Send className="h-3.5 w-3.5" /> Kirim
              </button>
            </form>
            <div className="mt-2 flex items-center gap-1.5 text-[10px] text-[#7A655E]">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#B86B78]" />
              Context Guard: Konsultasi bersifat edukasi kosmetik, bukan diagnosis dokter kulit.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
