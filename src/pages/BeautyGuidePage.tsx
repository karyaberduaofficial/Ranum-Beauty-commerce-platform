import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  BookOpen,
  Lock,
  Moon,
  Plus,
  ShoppingBag,
  Sun,
  Trash2,
} from 'lucide-react';
import { useRanum } from '../context/RanumStore';
import type { SkinConcern, SkinType } from '../types';
import { formatDateID } from '../utils/format';
import { BotanicalDivider, Reveal } from '../components/MotionPrimitives';

interface QuizQuestion {
  id: string;
  question: string;
  options: { label: string; skinHint?: SkinType; concernHint?: SkinConcern }[];
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'Bagaimana kondisi kulit wajahmu 2 jam setelah mencuci wajah tanpa skincare?',
    options: [
      { label: 'Terasa kencang, kering, atau sedikit bersisik', skinHint: 'Dry', concernHint: 'Kulit Kering' },
      { label: 'Berminyak di zona-T (dahi & hidung), normal di pipi', skinHint: 'Combination', concernHint: 'Kulit Kombinasi' },
      { label: 'Berminyak merata & tampak mengilap di seluruh wajah', skinHint: 'Oily', concernHint: 'Kulit Berminyak' },
      { label: 'Nyaman, seimbang, tidak berminyak & tidak kering', skinHint: 'Normal' },
      { label: 'Tidak yakin — lewati pertanyaan ini' },
    ],
  },
  {
    id: 'q2',
    question: 'Seberapa sering kulitmu terasa perih, mudah memerah, atau reaktif saat mencoba produk baru?',
    options: [
      { label: 'Cukup sering, terutama terhadap pewangi atau alkohol', skinHint: 'Sensitive', concernHint: 'Kulit Sensitif' },
      { label: 'Kadang-kadang saat cuaca dingin/panas ekstrem', concernHint: 'Dehidrasi' },
      { label: 'Jarang sekali mengalami reaksi', skinHint: 'Normal' },
      { label: 'Tidak yakin' },
    ],
  },
  {
    id: 'q3',
    question: 'Apa fokus perawatan kulit yang paling ingin kamu prioritaskan saat ini?',
    options: [
      { label: 'Menjaga kelembapan & rasa nyaman skin barrier', concernHint: 'Dehidrasi' },
      { label: 'Merawat tampilan kulit kusam & warna tidak merata', concernHint: 'Kusam' },
      { label: 'Merawat area kulit yang rentan berjerawat ringan', concernHint: 'Rentan Berjerawat' },
      { label: 'Merawat tampilan garis halus & tanda penuaan dini', concernHint: 'Tanda Penuaan' },
      { label: 'Tidak yakin — tampilkan rutinitas dasar saja' },
    ],
  },
];

export const BeautyGuidePage: React.FC = () => {
  const {
    products,
    routineSteps,
    setRoutineSteps,
    beautyProfile,
    updateBeautyProfile,
    journalEntries,
    addJournalEntry,
    clearJournalEntries,
    articles,
    addToCart,
    role,
    pushToast,
  } = useRanum();

  // Quiz state (PRD §7.4)
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({ q1: 1, q2: 1, q3: 0 });
  const [saveConsent, setSaveConsent] = useState<boolean>(true);

  // Journal state (PRD §17.1)
  const [journalNote, setJournalNote] = useState<string>('');
  const [journalPhotoConsent, setJournalPhotoConsent] = useState<boolean>(false);
  const [reminderEnabled, setReminderEnabled] = useState<boolean>(true);

  // Article reader state
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);

  const quizResult = useMemo(() => {
    let skin: SkinType = 'Combination';
    const concerns = new Set<SkinConcern>();
    QUIZ_QUESTIONS.forEach((q) => {
      const idx = answers[q.id];
      if (idx === undefined) return;
      const opt = q.options[idx];
      if (opt?.skinHint) skin = opt.skinHint;
      if (opt?.concernHint) concerns.add(opt.concernHint);
    });
    return {
      skinType: skin,
      concerns: Array.from(concerns).length > 0 ? Array.from(concerns) : (['Dehidrasi'] as SkinConcern[]),
    };
  }, [answers]);

  const amSteps = routineSteps.filter((s) => s.period === 'AM');
  const pmSteps = routineSteps.filter((s) => s.period === 'PM');

  const moveStep = (id: string, dir: -1 | 1) => {
    setRoutineSteps((prev) => {
      const target = prev.find((s) => s.id === id);
      if (!target) return prev;
      const samePeriod = prev.filter((s) => s.period === target.period);
      const others = prev.filter((s) => s.period !== target.period);
      const idx = samePeriod.findIndex((s) => s.id === id);
      const nextIdx = idx + dir;
      if (nextIdx < 0 || nextIdx >= samePeriod.length) return prev;
      const copy = [...samePeriod];
      const [item] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, item);
      return target.period === 'AM' ? [...copy, ...others] : [...others, ...copy];
    });
  };

  const removeStep = (id: string) => {
    setRoutineSteps((prev) => prev.filter((s) => s.id !== id));
    pushToast('info', 'Langkah dihapus dari rutinitas.');
  };

  const addRoutineToCart = () => {
    const uniquePids = Array.from(new Set(routineSteps.map((s) => s.productId)));
    uniquePids.forEach((pid) => {
      const p = products.find((x) => x.id === pid);
      if (p && p.variants[0]) addToCart(p.id, p.variants[0].id, 1);
    });
    pushToast('success', `${uniquePids.length} produk dari rutinitas Pagi & Malam ditambahkan ke tas.`);
  };

  const currentQuestion = QUIZ_QUESTIONS[stepIdx];

  return (
    <div className="ranum-container space-y-10 py-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5D9CC] pb-5">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#765747]">
            Beauty Discovery · Edukasi Non-Medis
          </div>
          <h1 className="font-editorial text-4xl font-semibold text-[#302A28] sm:text-5xl">
            Beauty Guide: Skin Type Quiz, Routine Builder &amp; Journal
          </h1>
          <p className="mt-1 text-xs text-[#6E635E] sm:text-sm">
            Kenali indikasi karakteristik kulit, susun rutinitas pagi &amp; malam yang aman, dan catat pengalaman perawatanmu secara privat.
          </p>
        </div>
      </div>

      {/* 3-Column Wide Editorial Discovery Grid */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* 1. SKIN TYPE QUIZ */}
        <Reveal className="flex xl:col-span-4">
        <section className="flex w-full flex-col justify-between rounded-[24px] border border-[#E5D9CC] bg-white p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold uppercase tracking-wider text-[#743E49]">1. Skin Type Quiz</span>
              <span className="font-mono text-[#6E635E]">
                Langkah {stepIdx + 1} / {QUIZ_QUESTIONS.length}
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-[#E8DCCE]">
              <div
                className="h-full rounded-full bg-[#743E49] transition-all"
                style={{ width: `${((stepIdx + 1) / QUIZ_QUESTIONS.length) * 100}%` }}
              />
            </div>

            <h2 className="font-editorial text-2xl font-semibold leading-snug text-[#302A28]">
              {currentQuestion.question}
            </h2>

            <div className="space-y-2">
              {currentQuestion.options.map((opt, idx) => {
                const selected = answers[currentQuestion.id] === idx;
                const isUnsure = opt.label.toLowerCase().includes('tidak yakin');
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [currentQuestion.id]: idx }))}
                    className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors ${
                      selected
                        ? 'border-[#743E49] bg-[#F4EAEC] font-semibold text-[#5C2E38]'
                        : isUnsure
                          ? 'border-dashed border-[#B99A83] bg-[#FAF8F5] text-[#765747]'
                          : 'border-[#E5D9CC] bg-white text-[#302A28] hover:border-[#B99A83]'
                    }`}
                  >
                    <span
                      className={`h-4 w-4 shrink-0 rounded-full border ${
                        selected ? 'border-4 border-[#743E49] bg-white' : 'border-[#B99A83]'
                      }`}
                    />
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="flex justify-between pt-1">
              <button
                type="button"
                disabled={stepIdx === 0}
                onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
                className="rounded-lg border border-[#E5D9CC] px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
              >
                &larr; Sebelumnya
              </button>
              <button
                type="button"
                disabled={stepIdx === QUIZ_QUESTIONS.length - 1}
                onClick={() => setStepIdx((s) => Math.min(QUIZ_QUESTIONS.length - 1, s + 1))}
                className="rounded-lg bg-[#302A28] px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
              >
                Lanjut &rarr;
              </button>
            </div>
          </div>

          {/* Non-diagnostic indication & Consent */}
          <div className="mt-6 space-y-3 rounded-xl border border-[#E5D9CC] bg-[#FAF7F3] p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-[#765747]">Indikasi Karakteristik</span>
              <span className="rounded-full bg-[#E8DCCE] px-2.5 py-0.5 text-[10px] font-semibold text-[#765747]">
                Bukan Diagnosis Medis
              </span>
            </div>
            <div className="text-sm font-bold text-[#302A28]">
              {quizResult.skinType} · {quizResult.concerns.join(', ')}
            </div>
            <p className="text-[11px] leading-relaxed text-[#6E635E]">
              Hasil berbasis aturan karakteristik kulit untuk membantu rekomendasi kategori produk, tidak menggantikan pemeriksaan dokter kulit.
            </p>
            <label className="flex cursor-pointer items-center gap-2 text-[11.5px] text-[#302A28]">
              <input
                type="checkbox"
                checked={saveConsent}
                onChange={(e) => setSaveConsent(e.target.checked)}
                className="ranum-checkbox"
              />
              Saya menyetujui penyimpanan hasil pada Beauty Profile
            </label>
            <button
              type="button"
              onClick={() => {
                if (role === 'visitor') {
                  pushToast('warn', 'Masuk sebagai Customer terlebih dahulu untuk menyimpan Beauty Profile.');
                  return;
                }
                if (!saveConsent) {
                  pushToast('warn', 'Centang persetujuan privasi untuk menyimpan ke Beauty Profile.');
                  return;
                }
                updateBeautyProfile({
                  consentGiven: true,
                  skinType: quizResult.skinType,
                  skinConcerns: quizResult.concerns,
                });
              }}
              className="w-full rounded-xl bg-[#743E49] py-2.5 text-xs font-semibold text-white hover:bg-[#5C2E38]"
            >
              Simpan ke Beauty Profile
            </button>
          </div>
        </section>
        </Reveal>

        {/* 2. SKINCARE ROUTINE BUILDER (AM & PM) */}
        <Reveal delayMs={80} className="flex xl:col-span-5">
        <section className="flex w-full flex-col justify-between rounded-[24px] border border-[#E5D9CC] bg-white p-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#743E49]">
                  2. Skincare Routine Builder
                </div>
                <h2 className="font-editorial text-2xl font-semibold text-[#302A28]">
                  Rutinitas Pagi &amp; Malam Personal
                </h2>
              </div>
              <button
                type="button"
                onClick={addRoutineToCart}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#743E49] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#5C2E38]"
              >
                <ShoppingBag className="h-3.5 w-3.5" /> + Keranjang Rutinitas
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {/* AM Column */}
              <div className="rounded-xl border border-[#E5D9CC] bg-[#FAF8F5] p-3.5">
                <div className="mb-3 flex items-center justify-between border-b border-[#E5D9CC] pb-2 text-xs font-bold text-[#302A28]">
                  <span className="inline-flex items-center gap-1.5">
                    <Sun className="h-4 w-4 text-[#D99B43]" /> Rutinitas Pagi (AM)
                  </span>
                  <span className="text-[#765747]">{amSteps.length} Langkah</span>
                </div>
                <div className="space-y-2">
                  {amSteps.map((step, idx) => {
                    const p = products.find((x) => x.id === step.productId);
                    const isSunscreen = step.stepType === 'Sunscreen';
                    return (
                      <div
                        key={step.id}
                        className={`flex items-center gap-2.5 rounded-xl border bg-white p-2.5 ${
                          isSunscreen ? 'border-[#743E49]' : 'border-[#EFE6DC]'
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10.5px] font-bold ${
                            isSunscreen ? 'bg-[#743E49] text-white' : 'bg-[#E8DCCE] text-[#765747]'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        {p && (
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="h-9 w-9 shrink-0 rounded-md bg-[#FAF6F0] object-contain p-0.5"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="text-[10px] font-bold uppercase text-[#6E635E]">
                            {step.stepType} {step.optional ? '(Opsional)' : ''}
                          </div>
                          <div className="truncate text-xs font-semibold text-[#302A28]">{p?.name}</div>
                          {step.note && (
                            <div className="text-[10px] font-bold text-[#743E49]">★ {step.note}</div>
                          )}
                        </div>
                        <div className="flex flex-col gap-0.5">
                          <button type="button" onClick={() => moveStep(step.id, -1)} aria-label="Naikkan urutan" className="text-[#6E635E] hover:text-[#302A28]">
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button type="button" onClick={() => moveStep(step.id, 1)} aria-label="Turunkan urutan" className="text-[#6E635E] hover:text-[#302A28]">
                            <ArrowDown className="h-3 w-3" />
                          </button>
                          <button type="button" onClick={() => removeStep(step.id)} aria-label="Hapus langkah" className="text-[#A32A38]">
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* PM Column */}
              <div className="rounded-xl border border-[#E5D9CC] bg-[#FAF8F5] p-3.5">
                <div className="mb-3 flex items-center justify-between border-b border-[#E5D9CC] pb-2 text-xs font-bold text-[#302A28]">
                  <span className="inline-flex items-center gap-1.5">
                    <Moon className="h-4 w-4 text-[#743E49]" /> Rutinitas Malam (PM)
                  </span>
                  <span className="text-[#765747]">{pmSteps.length} Langkah</span>
                </div>
                <div className="space-y-2">
                  {pmSteps.map((step, idx) => {
                    const p = products.find((x) => x.id === step.productId);
                    const isExf = step.stepType === 'Exfoliator';
                    return (
                      <div
                        key={step.id}
                        className={`flex items-center gap-2.5 rounded-xl border bg-white p-2.5 ${
                          isExf ? 'border-[#D99B43]' : 'border-[#EFE6DC]'
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10.5px] font-bold ${
                            isExf ? 'bg-[#FEF5E6] text-[#9A5B13]' : 'bg-[#E8DCCE] text-[#765747]'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        {p && (
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="h-9 w-9 shrink-0 rounded-md bg-[#FAF6F0] object-contain p-0.5"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="text-[10px] font-bold uppercase text-[#6E635E]">
                            {step.stepType} {step.optional ? '(Opsional)' : ''}
                          </div>
                          <div className="truncate text-xs font-semibold text-[#302A28]">{p?.name}</div>
                          {step.scheduleTag && (
                            <div className="text-[10px] font-bold text-[#9A5B13]">{step.scheduleTag}</div>
                          )}
                          {step.note && !step.scheduleTag && (
                            <div className="text-[10px] text-[#6E635E]">{step.note}</div>
                          )}
                        </div>
                        <div className="flex flex-col gap-0.5">
                          <button type="button" onClick={() => moveStep(step.id, -1)} aria-label="Naikkan urutan" className="text-[#6E635E] hover:text-[#302A28]">
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button type="button" onClick={() => moveStep(step.id, 1)} aria-label="Turunkan urutan" className="text-[#6E635E] hover:text-[#302A28]">
                            <ArrowDown className="h-3 w-3" />
                          </button>
                          <button type="button" onClick={() => removeStep(step.id)} aria-label="Hapus langkah" className="text-[#A32A38]">
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-[#E8DCCE]/80 p-3.5 text-xs text-[#302A28]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#743E49]" />
            <div>
              <strong>Panduan Kombinasi Bahan Aktif:</strong> Jangan memakai semua produk sekaligus. Hindari menggabungkan exfoliator (AHA/BHA/PHA) dengan retinoid di malam yang sama. Sunscreen wajib digunakan pada pagi hari.
            </div>
          </div>
        </section>
        </Reveal>

        {/* 3. BEAUTY JOURNAL */}
        <Reveal delayMs={150} className="flex xl:col-span-3">
        <section className="flex w-full flex-col justify-between rounded-[24px] border border-[#E5D9CC] bg-white p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#743E49]">3. Beauty Journal</div>
                <h2 className="font-editorial text-2xl font-semibold text-[#302A28]">Catatan Pribadi</h2>
              </div>
              <button
                type="button"
                onClick={() => setReminderEnabled((r) => !r)}
                className={`rounded-full px-2.5 py-1 text-[10.5px] font-bold ${
                  reminderEnabled ? 'bg-[#EBF5EF] text-[#1F6B43]' : 'bg-[#E8DCCE] text-[#765747]'
                }`}
              >
                Pengingat: {reminderEnabled ? '07:00 & 21:00' : 'Off'}
              </button>
            </div>

            <form
              className="space-y-2.5 rounded-xl border border-[#EFE6DC] bg-[#FAF8F5] p-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (!journalNote.trim()) return;
                addJournalEntry({
                  date: formatDateID(new Date().toISOString()),
                  dayLabel: `Catatan #${journalEntries.length + 1}`,
                  amDone: true,
                  pmDone: true,
                  productsUsed: ['Gentle Oat Cleanser', 'Ceramide Barrier Serum'],
                  note: journalNote.trim(),
                  hasPrivatePhoto: journalPhotoConsent,
                  photoConsent: journalPhotoConsent,
                });
                setJournalNote('');
              }}
            >
              <textarea
                rows={2}
                value={journalNote}
                onChange={(e) => setJournalNote(e.target.value)}
                placeholder="Catat perubahan kulit yang kamu amati hari ini..."
                className="w-full rounded-lg border border-[#E5D9CC] bg-white p-2.5 text-xs outline-none focus:border-[#743E49]"
              />
              <label className="flex cursor-pointer items-start gap-2 text-[11px] text-[#5C514B]">
                <input
                  type="checkbox"
                  checked={journalPhotoConsent}
                  onChange={(e) => setJournalPhotoConsent(e.target.checked)}
                  className="mt-0.5 h-3.5 w-3.5 accent-[#743E49]"
                />
                <span>
                  <Lock className="mr-1 inline h-3 w-3 text-[#743E49]" />
                  Izin simpan foto kulit pribadi (opsional &amp; sensitif, privat hanya untuk saya)
                </span>
              </label>
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#302A28] py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" /> Simpan Catatan Jurnal
              </button>
            </form>

            <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
              {journalEntries.length === 0 ? (
                <p className="text-center text-xs text-[#6E635E]">Belum ada catatan jurnal tersimpan.</p>
              ) : (
                journalEntries.map((jr) => (
                  <div key={jr.id} className="rounded-xl border border-[#EFE6DC] p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <strong>
                        {jr.date} · {jr.dayLabel}
                      </strong>
                      <span className="rounded-full bg-[#EBF5EF] px-2 py-0.5 text-[10px] font-bold text-[#1F6B43]">
                        AM ✓ · PM ✓
                      </span>
                    </div>
                    <p className="mt-1.5 leading-relaxed text-[#5C514B]">&ldquo;{jr.note}&rdquo;</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[#EFE6DC] pt-3 text-[11px]">
            <span className="text-[#6E635E]">Profil aktif: {beautyProfile.skinType ?? 'Belum diatur'}</span>
            {journalEntries.length > 0 && (
              <button
                type="button"
                onClick={clearJournalEntries}
                className="font-semibold text-[#A32A38] hover:underline"
              >
                Hapus Semua Catatan
              </button>
            )}
          </div>
        </section>
        </Reveal>
      </div>

      <BotanicalDivider label="Artikel Edukasi Kecantikan" />

      {/* Beauty Articles */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-[#743E49]" />
          <h2 className="font-editorial text-3xl font-semibold text-[#302A28]">Artikel Edukasi Kecantikan</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {articles
            .filter((a) => a.status === 'published')
            .map((art) => {
              const expanded = selectedArticleId === art.id;
              return (
                <article key={art.id} className="flex flex-col justify-between rounded-2xl border border-[#E5D9CC] bg-white p-5">
                  <div>
                    <div className="flex justify-between text-[11px] font-semibold text-[#765747]">
                      <span>{art.category}</span>
                      <span>{art.readMinutes} mnt baca · {art.publishedAt}</span>
                    </div>
                    <h3 className="mt-2 font-editorial text-2xl font-semibold leading-snug text-[#302A28]">
                      {art.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#5C514B]">
                      {expanded ? art.content : art.excerpt}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedArticleId(expanded ? null : art.id)}
                    className="mt-4 self-start text-xs font-bold text-[#743E49] hover:underline"
                  >
                    {expanded ? 'Tutup Artikel' : 'Baca Selengkapnya →'}
                  </button>
                </article>
              );
            })}
        </div>
      </section>
    </div>
  );
};
