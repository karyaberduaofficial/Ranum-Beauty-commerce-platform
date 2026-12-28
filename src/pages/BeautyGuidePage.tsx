import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  BookOpen,
  Clock,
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
import { BotanicalDivider, Reveal, SlidingTabs } from '../components/MotionPrimitives';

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
    navigate,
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

  // Article category filter
  const [articleCat, setArticleCat] = useState<string>('Semua');
  const publishedArticles = useMemo(
    () => articles.filter((a) => a.status === 'published'),
    [articles]
  );
  const articleCategories = useMemo(
    () => ['Semua', ...Array.from(new Set(publishedArticles.map((a) => a.category)))],
    [publishedArticles]
  );
  const filteredArticles = useMemo(
    () =>
      articleCat === 'Semua'
        ? publishedArticles
        : publishedArticles.filter((a) => a.category === articleCat),
    [publishedArticles, articleCat]
  );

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
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#EADCD1] pb-5">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9E727F]">
            Beauty Discovery · Edukasi Non-Medis
          </div>
          <h1 className="font-editorial text-4xl font-semibold text-[#3A2623] sm:text-5xl">
            Beauty Guide: Skin Type Quiz, Routine Builder &amp; Journal
          </h1>
          <p className="mt-1 text-xs text-[#7A655E] sm:text-sm">
            Kenali indikasi karakteristik kulit, susun rutinitas pagi &amp; malam yang aman, dan catat pengalaman perawatanmu secara privat.
          </p>
        </div>
      </div>

      {/* 3-Column Wide Editorial Discovery Grid */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* 1. SKIN TYPE QUIZ */}
        <Reveal className="flex xl:col-span-4">
        <section className="flex w-full flex-col justify-between rounded-[24px] border border-[#EADCD1] bg-white p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold uppercase tracking-wider text-[#B86B78]">1. Skin Type Quiz</span>
              <span className="font-mono text-[#7A655E]">
                Langkah {stepIdx + 1} / {QUIZ_QUESTIONS.length}
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-[#E8DCCE]">
              <div
                className="h-full rounded-full bg-[#B86B78] transition-all"
                style={{ width: `${((stepIdx + 1) / QUIZ_QUESTIONS.length) * 100}%` }}
              />
            </div>

            <h2 className="font-editorial text-2xl font-semibold leading-snug text-[#3A2623]">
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
                        ? 'border-[#B86B78] bg-[#FCF3F5] font-semibold text-[#9B515F]'
                        : isUnsure
                          ? 'border-dashed border-[#B99A83] bg-[#FBF7F2] text-[#9E727F]'
                          : 'border-[#EADCD1] bg-white text-[#3A2623] hover:border-[#B99A83]'
                    }`}
                  >
                    <span
                      className={`h-4 w-4 shrink-0 rounded-full border ${
                        selected ? 'border-4 border-[#B86B78] bg-white' : 'border-[#B99A83]'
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
                className="rounded-lg border border-[#EADCD1] px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
              >
                &larr; Sebelumnya
              </button>
              <button
                type="button"
                disabled={stepIdx === QUIZ_QUESTIONS.length - 1}
                onClick={() => setStepIdx((s) => Math.min(QUIZ_QUESTIONS.length - 1, s + 1))}
                className="rounded-lg bg-[#3A2623] px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
              >
                Lanjut &rarr;
              </button>
            </div>
          </div>

          {/* Non-diagnostic indication & Consent */}
          <div className="mt-6 space-y-3 rounded-xl border border-[#EADCD1] bg-[#FBF7F2] p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-[#9E727F]">Indikasi Karakteristik</span>
              <span className="rounded-full bg-[#E8DCCE] px-2.5 py-0.5 text-[10px] font-semibold text-[#9E727F]">
                Bukan Diagnosis Medis
              </span>
            </div>
            <div className="text-sm font-bold text-[#3A2623]">
              {quizResult.skinType} · {quizResult.concerns.join(', ')}
            </div>
            <p className="text-[11px] leading-relaxed text-[#7A655E]">
              Hasil berbasis aturan karakteristik kulit untuk membantu rekomendasi kategori produk, tidak menggantikan pemeriksaan dokter kulit.
            </p>
            <label className="flex cursor-pointer items-center gap-2 text-[11.5px] text-[#3A2623]">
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
              className="w-full rounded-xl bg-[#B86B78] py-2.5 text-xs font-semibold text-white hover:bg-[#9B515F]"
            >
              Simpan ke Beauty Profile
            </button>
          </div>
        </section>
        </Reveal>

        {/* 2. SKINCARE ROUTINE BUILDER (AM & PM) */}
        <Reveal delayMs={80} className="flex xl:col-span-5">
        <section className="flex w-full flex-col justify-between rounded-[24px] border border-[#EADCD1] bg-white p-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#B86B78]">
                  2. Skincare Routine Builder
                </div>
                <h2 className="font-editorial text-2xl font-semibold text-[#3A2623]">
                  Rutinitas Pagi &amp; Malam Personal
                </h2>
              </div>
              <button
                type="button"
                onClick={addRoutineToCart}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#B86B78] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#9B515F]"
              >
                <ShoppingBag className="h-3.5 w-3.5" /> + Keranjang Rutinitas
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {/* AM Column */}
              <div className="rounded-xl border border-[#EADCD1] bg-[#FBF7F2] p-3.5">
                <div className="mb-3 flex items-center justify-between border-b border-[#EADCD1] pb-2 text-xs font-bold text-[#3A2623]">
                  <span className="inline-flex items-center gap-1.5">
                    <Sun className="h-4 w-4 text-[#D99B43]" /> Rutinitas Pagi (AM)
                  </span>
                  <span className="text-[#9E727F]">{amSteps.length} Langkah</span>
                </div>
                <div className="space-y-2">
                  {amSteps.map((step, idx) => {
                    const p = products.find((x) => x.id === step.productId);
                    const isSunscreen = step.stepType === 'Sunscreen';
                    return (
                      <div
                        key={step.id}
                        className={`flex items-center gap-2.5 rounded-xl border bg-white p-2.5 ${
                          isSunscreen ? 'border-[#B86B78]' : 'border-[#F3E9E1]'
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10.5px] font-bold ${
                            isSunscreen ? 'bg-[#B86B78] text-white' : 'bg-[#E8DCCE] text-[#9E727F]'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        {p && (
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="h-9 w-9 shrink-0 rounded-md bg-[#FBF7F2] object-contain p-0.5"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="text-[10px] font-bold uppercase text-[#7A655E]">
                            {step.stepType} {step.optional ? '(Opsional)' : ''}
                          </div>
                          <div className="truncate text-xs font-semibold text-[#3A2623]">{p?.name}</div>
                          {step.note && (
                            <div className="text-[10px] font-bold text-[#B86B78]">★ {step.note}</div>
                          )}
                        </div>
                        <div className="flex flex-col gap-0.5">
                          <button type="button" onClick={() => moveStep(step.id, -1)} aria-label="Naikkan urutan" className="text-[#7A655E] hover:text-[#3A2623]">
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button type="button" onClick={() => moveStep(step.id, 1)} aria-label="Turunkan urutan" className="text-[#7A655E] hover:text-[#3A2623]">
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
              <div className="rounded-xl border border-[#EADCD1] bg-[#FBF7F2] p-3.5">
                <div className="mb-3 flex items-center justify-between border-b border-[#EADCD1] pb-2 text-xs font-bold text-[#3A2623]">
                  <span className="inline-flex items-center gap-1.5">
                    <Moon className="h-4 w-4 text-[#B86B78]" /> Rutinitas Malam (PM)
                  </span>
                  <span className="text-[#9E727F]">{pmSteps.length} Langkah</span>
                </div>
                <div className="space-y-2">
                  {pmSteps.map((step, idx) => {
                    const p = products.find((x) => x.id === step.productId);
                    const isExf = step.stepType === 'Exfoliator';
                    return (
                      <div
                        key={step.id}
                        className={`flex items-center gap-2.5 rounded-xl border bg-white p-2.5 ${
                          isExf ? 'border-[#D99B43]' : 'border-[#F3E9E1]'
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10.5px] font-bold ${
                            isExf ? 'bg-[#FEF5E6] text-[#9A5B13]' : 'bg-[#E8DCCE] text-[#9E727F]'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        {p && (
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="h-9 w-9 shrink-0 rounded-md bg-[#FBF7F2] object-contain p-0.5"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="text-[10px] font-bold uppercase text-[#7A655E]">
                            {step.stepType} {step.optional ? '(Opsional)' : ''}
                          </div>
                          <div className="truncate text-xs font-semibold text-[#3A2623]">{p?.name}</div>
                          {step.scheduleTag && (
                            <div className="text-[10px] font-bold text-[#9A5B13]">{step.scheduleTag}</div>
                          )}
                          {step.note && !step.scheduleTag && (
                            <div className="text-[10px] text-[#7A655E]">{step.note}</div>
                          )}
                        </div>
                        <div className="flex flex-col gap-0.5">
                          <button type="button" onClick={() => moveStep(step.id, -1)} aria-label="Naikkan urutan" className="text-[#7A655E] hover:text-[#3A2623]">
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button type="button" onClick={() => moveStep(step.id, 1)} aria-label="Turunkan urutan" className="text-[#7A655E] hover:text-[#3A2623]">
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

          <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-[#E8DCCE]/80 p-3.5 text-xs text-[#3A2623]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B86B78]" />
            <div>
              <strong>Panduan Kombinasi Bahan Aktif:</strong> Jangan memakai semua produk sekaligus. Hindari menggabungkan exfoliator (AHA/BHA/PHA) dengan retinoid di malam yang sama. Sunscreen wajib digunakan pada pagi hari.
            </div>
          </div>
        </section>
        </Reveal>

        {/* 3. BEAUTY JOURNAL */}
        <Reveal delayMs={150} className="flex xl:col-span-3">
        <section className="flex w-full flex-col justify-between rounded-[24px] border border-[#EADCD1] bg-white p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#B86B78]">3. Beauty Journal</div>
                <h2 className="font-editorial text-2xl font-semibold text-[#3A2623]">Catatan Pribadi</h2>
              </div>
              <button
                type="button"
                onClick={() => setReminderEnabled((r) => !r)}
                className={`rounded-full px-2.5 py-1 text-[10.5px] font-bold ${
                  reminderEnabled ? 'bg-[#EBF5EF] text-[#1F6B43]' : 'bg-[#E8DCCE] text-[#9E727F]'
                }`}
              >
                Pengingat: {reminderEnabled ? '07:00 & 21:00' : 'Off'}
              </button>
            </div>

            <form
              className="space-y-2.5 rounded-xl border border-[#F3E9E1] bg-[#FBF7F2] p-3"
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
                className="w-full rounded-lg border border-[#EADCD1] bg-white p-2.5 text-xs outline-none focus:border-[#B86B78]"
              />
              <label className="flex cursor-pointer items-start gap-2 text-[11px] text-[#7A655E]">
                <input
                  type="checkbox"
                  checked={journalPhotoConsent}
                  onChange={(e) => setJournalPhotoConsent(e.target.checked)}
                  className="mt-0.5 h-3.5 w-3.5 accent-[#B86B78]"
                />
                <span>
                  <Lock className="mr-1 inline h-3 w-3 text-[#B86B78]" />
                  Izin simpan foto kulit pribadi (opsional &amp; sensitif, privat hanya untuk saya)
                </span>
              </label>
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#3A2623] py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" /> Simpan Catatan Jurnal
              </button>
            </form>

            <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
              {journalEntries.length === 0 ? (
                <p className="text-center text-xs text-[#7A655E]">Belum ada catatan jurnal tersimpan.</p>
              ) : (
                journalEntries.map((jr) => (
                  <div key={jr.id} className="rounded-xl border border-[#F3E9E1] p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <strong>
                        {jr.date} · {jr.dayLabel}
                      </strong>
                      <span className="rounded-full bg-[#EBF5EF] px-2 py-0.5 text-[10px] font-bold text-[#1F6B43]">
                        AM ✓ · PM ✓
                      </span>
                    </div>
                    <p className="mt-1.5 leading-relaxed text-[#7A655E]">&ldquo;{jr.note}&rdquo;</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[#F3E9E1] pt-3 text-[11px]">
            <span className="text-[#7A655E]">Profil aktif: {beautyProfile.skinType ?? 'Belum diatur'}</span>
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

      <BotanicalDivider label="10 Artikel Edukasi Kecantikan RANUM" />

      {/* Editorial 10-Article Beauty Magazine Showcase */}
      <section id="beauty-articles" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#B86B78]">
              <BookOpen className="h-4 w-4" /> Jurnal Kecantikan &middot; {publishedArticles.length} Artikel Lengkap
            </div>
            <h2 className="mt-1 font-editorial text-3xl font-semibold text-[#3A2623] sm:text-4xl">
              Artikel Edukasi Skincare &amp; Make Up
            </h2>
            <p className="mt-1 max-w-2xl text-xs text-[#7A655E]">
              Panduan mendalam lengkap dengan langkah praktis, tips &amp; trik, serta rekomendasi produk RANUM terkait. Klik artikel untuk membaca halaman detail penuh.
            </p>
          </div>
          <SlidingTabs
            items={articleCategories.map((cat) => ({
              id: cat,
              label: cat,
              count: cat === 'Semua' ? publishedArticles.length : publishedArticles.filter((a) => a.category === cat).length,
            }))}
            value={articleCat}
            onChange={setArticleCat}
          />
        </div>

        {/* Lead Editorial Feature Article */}
        {filteredArticles[0] && (
          <Reveal variant="zoom">
            <article
              onClick={() => navigate(`/article/${filteredArticles[0].slug}`)}
              className="ranum-grad-blush-up ranum-hover-card group grid cursor-pointer items-center gap-6 overflow-hidden rounded-[32px] border border-[#E5C5CC] p-5 sm:p-8 lg:grid-cols-12"
            >
              <div className="overflow-hidden rounded-[24px] border-2 border-white shadow-md lg:col-span-6">
                <img
                  src={filteredArticles[0].coverImage}
                  alt={filteredArticles[0].title}
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="space-y-3 lg:col-span-6">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                  <span className="rounded-full bg-[#B86B78] px-3 py-0.5 text-white">
                    {filteredArticles[0].category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#7A655E]">
                    <Clock className="h-3 w-3" /> {filteredArticles[0].readMinutes} mnt baca &middot; {filteredArticles[0].publishedAt}
                  </span>
                </div>
                <h3 className="font-editorial text-3xl font-semibold leading-tight text-[#3A2623] group-hover:text-[#B86B78] sm:text-4xl">
                  {filteredArticles[0].title}
                </h3>
                <p className="text-xs leading-relaxed text-[#7A655E] sm:text-sm">
                  {filteredArticles[0].excerpt}
                </p>
                {filteredArticles[0].tips[0] && (
                  <div className="rounded-2xl border border-[#EADCD1] bg-[#FFFDFB]/90 px-4 py-3 text-xs text-[#3A2623]">
                    <strong className="text-[#B86B78]">Tip Utama:</strong> {filteredArticles[0].tips[0]}
                  </div>
                )}
                <div className="pt-1 text-xs font-bold text-[#B86B78]">
                  Buka Halaman Detail Artikel &rarr;
                </div>
              </div>
            </article>
          </Reveal>
        )}

        {/* Asymmetric Editorial Grid for Remaining Articles */}
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredArticles.slice(1).map((art, idx) => (
            <Reveal key={art.id} delayMs={Math.min(idx, 5) * 55}>
              <article
                onClick={() => navigate(`/article/${art.slug}`)}
                className={`ranum-hover-card group flex h-full cursor-pointer flex-col justify-between overflow-hidden border border-[#EADCD1] bg-[#FFFDFB] ${
                  idx % 3 === 0 ? 'rounded-t-[48px] rounded-b-[24px]' : 'rounded-[24px]'
                }`}
              >
                <div>
                  <div className="relative overflow-hidden">
                    <img
                      src={art.coverImage}
                      alt={art.title}
                      loading="lazy"
                      className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-[#3A2623]/80 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                      {art.category}
                    </span>
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 text-[11px] text-[#7A655E]">
                      <Clock className="h-3 w-3 text-[#B86B78]" />
                      <span>{art.readMinutes} mnt baca &middot; {art.publishedAt}</span>
                    </div>
                    <h3 className="mt-2 font-editorial text-2xl font-semibold leading-snug text-[#3A2623] group-hover:text-[#B86B78]">
                      {art.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#7A655E]">
                      {art.excerpt}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-[#F3E9E1] px-5 py-3 text-xs font-bold text-[#B86B78]">
                  <span>{art.tips.length} Tips Praktis</span>
                  <span>Baca Detail &rarr;</span>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
};
