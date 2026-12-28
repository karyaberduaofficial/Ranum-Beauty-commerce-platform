import React, { useMemo } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { useRanum } from '../context/RanumStore';
import { formatIDR } from '../utils/format';
import {
  AnimatedHeading,
  BotanicalDivider,
  ImageClipReveal,
  LuxuryBackdropOrnament,
  Reveal,
} from '../components/MotionPrimitives';

interface ArticleDetailPageProps {
  slug: string;
}

export const ArticleDetailPage: React.FC<ArticleDetailPageProps> = ({ slug }) => {
  const { articles, products, navigate, addToCart, pushToast } = useRanum();

  const article = useMemo(
    () =>
      articles.find((a) => a.slug === slug || a.id === slug) ??
      articles.find((a) => a.status === 'published') ??
      articles[0],
    [articles, slug]
  );

  const relatedArticles = useMemo(() => {
    if (!article) return [];
    const bySlug = article.relatedSlugs
      .map((s) => articles.find((a) => a.slug === s && a.status === 'published'))
      .filter((a): a is NonNullable<typeof a> => Boolean(a));
    if (bySlug.length >= 3) return bySlug.slice(0, 3);
    const extra = articles.filter(
      (a) => a.status === 'published' && a.id !== article.id && !bySlug.some((b) => b.id === a.id)
    );
    return [...bySlug, ...extra].slice(0, 3);
  }, [article, articles]);

  const relatedProducts = useMemo(() => {
    if (!article) return [];
    return article.relatedProductIds
      .map((pid) => products.find((p) => p.id === pid && p.published))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
  }, [article, products]);

  if (!article) {
    return (
      <div className="ranum-container py-16 text-center">
        <p className="font-editorial text-3xl text-[#3A2623]">Artikel tidak ditemukan.</p>
        <button
          type="button"
          onClick={() => navigate('/beauty-guide')}
          className="ranum-btn mt-4 rounded-full bg-[#B86B78] px-6 py-2.5 text-xs font-semibold text-white"
        >
          Kembali ke Beauty Guide
        </button>
      </div>
    );
  }

  return (
    <div className="pb-16">
      {/* Editorial Article Header with Fresh Bottom-to-Top Gradient */}
      <section className="ranum-grad-blush-up relative overflow-hidden border-b border-[#EADCD1] py-10 lg:py-14">
        <LuxuryBackdropOrnament variant="right" />
        <div className="ranum-container relative z-[1] max-w-5xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigate('/beauty-guide')}
              className="ranum-btn inline-flex items-center gap-1.5 rounded-full border border-[#EADCD1] bg-[#FFFDFB] px-4 py-2 text-xs font-semibold text-[#3A2623] hover:border-[#B86B78] hover:text-[#B86B78]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Semua Artikel Kecantikan
            </button>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#7A655E]">
              <span className="rounded-full bg-[#B86B78] px-3 py-1 text-white">{article.category}</span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#EADCD1] bg-[#FFFDFB] px-3 py-1">
                <Clock className="h-3 w-3 text-[#B86B78]" /> {article.readMinutes} menit baca
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#EADCD1] bg-[#FFFDFB] px-3 py-1">
                <Calendar className="h-3 w-3 text-[#B86B78]" /> {article.publishedAt}
              </span>
            </div>
          </div>

          <AnimatedHeading
            as="h1"
            text={article.title}
            className="font-editorial text-4xl font-semibold leading-[1.08] text-[#3A2623] sm:text-5xl"
          />

          <p className="max-w-3xl text-sm leading-relaxed text-[#7A655E] sm:text-base">{article.excerpt}</p>

          <ImageClipReveal className="overflow-hidden rounded-[30px] border-2 border-white shadow-lg">
            <img
              src={article.coverImage}
              alt={article.title}
              className="aspect-[16/9] w-full object-cover"
            />
          </ImageClipReveal>
        </div>
      </section>

      {/* Main Article Body + Sidebar */}
      <div className="ranum-container mt-10 grid max-w-6xl gap-10 lg:grid-cols-12">
        <article className="space-y-8 lg:col-span-8">
          <div className="rounded-[26px] border border-[#EADCD1] bg-[#FFFDFB] p-6 sm:p-8">
            <p className="font-editorial text-xl leading-relaxed text-[#3A2623] sm:text-2xl">
              {article.content}
            </p>
          </div>

          <div className="space-y-6">
            {article.sections.map((sec, idx) => (
              <Reveal key={sec.heading} delayMs={idx * 60}>
                <section className="space-y-2.5 border-l-2 border-[#B86B78]/60 pl-5">
                  <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#B86B78]">
                    Bagian 0{idx + 1}
                  </div>
                  <h2 className="font-editorial text-2xl font-semibold text-[#3A2623] sm:text-3xl">
                    {sec.heading}
                  </h2>
                  <p className="text-sm leading-relaxed text-[#7A655E]">{sec.body}</p>
                </section>
              </Reveal>
            ))}
          </div>

          {/* Practical Tips & Tricks Callout */}
          <Reveal variant="zoom">
            <section className="ranum-grad-peach-up rounded-[28px] border border-[#E5C5CC] p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#B86B78]">
                <Sparkles className="h-4 w-4" /> Tips &amp; Trik Praktis RANUM
              </div>
              <h3 className="mt-1 font-editorial text-2xl font-semibold text-[#3A2623] sm:text-3xl">
                Langkah Mudah yang Bisa Langsung Diterapkan
              </h3>
              <ul className="mt-4 space-y-3">
                {article.tips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2.5 text-xs leading-relaxed text-[#3A2623] sm:text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B86B78]" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </section>
          </Reveal>

          <p className="rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-4 text-[11.5px] leading-relaxed text-[#7A655E]">
            <strong>Catatan Edukasi RANUM:</strong> Artikel ini disusun sebagai panduan edukasi perawatan kosmetik dan riasan sehari-hari. Untuk kondisi kulit medis seperti jerawat meradang berat atau alergi akut, selalu konsultasikan langsung dengan dokter spesialis kulit (Sp.KK / Sp.DVE).
          </p>
        </article>

        {/* Right Sticky Product Recommendations & Consultant CTA */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
          {relatedProducts.length > 0 && (
            <div className="space-y-4 rounded-[26px] border border-[#EADCD1] bg-[#FFFDFB] p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-editorial text-2xl font-semibold text-[#3A2623]">Produk Terkait</h3>
                <span className="rounded-full bg-[#FCF3F5] px-2.5 py-0.5 text-[10.5px] font-bold text-[#B86B78]">
                  {relatedProducts.length} Item
                </span>
              </div>
              <div className="space-y-3">
                {relatedProducts.map((p) => {
                  const v = p.variants[0];
                  return (
                    <div
                      key={p.id}
                      className="flex items-center gap-3 rounded-2xl border border-[#F3E9E1] bg-[#FBF7F2] p-3"
                    >
                      <div
                        onClick={() => navigate(`/product/${p.slug}`)}
                        className="ranum-packshot-stage h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-[#EADCD1] p-1"
                      >
                        <img src={p.images[0]} alt={p.name} className="h-full w-full object-contain" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-bold uppercase text-[#9E727F]">{p.category}</div>
                        <button
                          type="button"
                          onClick={() => navigate(`/product/${p.slug}`)}
                          className="truncate text-left text-xs font-bold text-[#3A2623] hover:text-[#B86B78]"
                        >
                          {p.name}
                        </button>
                        <div className="mt-1 flex items-center justify-between gap-2">
                          <span className="tnum text-xs font-bold text-[#B86B78]">{formatIDR(v.price)}</span>
                          <button
                            type="button"
                            onClick={() => {
                              addToCart(p.id, v.id, 1);
                              pushToast('success', `${p.name} ditambahkan ke tas.`);
                            }}
                            className="ranum-btn inline-flex items-center gap-1 rounded-full bg-[#B86B78] px-2.5 py-1 text-[10.5px] font-semibold text-white hover:bg-[#9B515F]"
                          >
                            <ShoppingBag className="h-3 w-3" /> + Tas
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="ranum-grad-rosewood-up rounded-[26px] p-6 text-[#FFFDFB]">
            <div className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-widest text-[#F5DCE0]">
              <BookOpen className="h-3.5 w-3.5" /> Tanya Langsung
            </div>
            <h3 className="mt-1.5 font-editorial text-2xl font-semibold">
              Masih Ragu Memilih Produk untuk Kulitmu?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#F5DCE0]">
              Diskusikan topik artikel ini bersama 10 Beauty Consultant RANUM secara gratis di ruang live chat.
            </p>
            <button
              type="button"
              onClick={() => navigate('/consultant')}
              className="ranum-btn mt-4 w-full rounded-full bg-[#FFFDFB] py-2.5 text-xs font-bold text-[#3A2623] hover:bg-white"
            >
              Chat Beauty Consultant &rarr;
            </button>
          </div>
        </aside>
      </div>

      {/* Related Articles */}
      {relatedArticles.length > 0 && (
        <section className="ranum-container mt-14 max-w-6xl space-y-5">
          <BotanicalDivider label="Baca Juga Artikel Terkait" />
          <div className="grid gap-5 md:grid-cols-3">
            {relatedArticles.map((ra, idx) => (
              <Reveal key={ra.id} delayMs={idx * 70}>
                <article
                  onClick={() => navigate(`/article/${ra.slug}`)}
                  className="ranum-hover-card group flex h-full cursor-pointer flex-col overflow-hidden rounded-[24px] border border-[#EADCD1] bg-[#FFFDFB]"
                >
                  <div className="overflow-hidden">
                    <img
                      src={ra.coverImage}
                      alt={ra.title}
                      loading="lazy"
                      className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <span className="rounded-full bg-[#FCF3F5] px-2.5 py-0.5 text-[10px] font-bold text-[#B86B78]">
                        {ra.category} &middot; {ra.readMinutes} mnt
                      </span>
                      <h3 className="mt-2 font-editorial text-xl font-semibold leading-snug text-[#3A2623] group-hover:text-[#B86B78]">
                        {ra.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs text-[#7A655E]">{ra.excerpt}</p>
                    </div>
                    <span className="mt-3 text-xs font-bold text-[#B86B78]">Baca Artikel &rarr;</span>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
