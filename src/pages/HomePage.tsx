import React from 'react';
import { ArrowRight, Award, MessageCircle, ShieldCheck, Sparkles, Star } from 'lucide-react';
import { useRanum } from '../context/RanumStore';
import { ProductCard } from '../components/ProductCard';
import { ConsultantAvatar } from '../components/ConsultantAvatar';

export const HomePage: React.FC = () => {
  const { navigate, products, banners, consultants, articles, skincareSets, overloadConfig } = useRanum();

  const activeBanner = banners.find((b) => b.status === 'published') ?? banners[0];
  const bestSellers = products.filter((p) => p.published && p.isBestSeller).slice(0, 4);
  const newArrivals = products.filter((p) => p.published && p.isNewArrival).slice(0, 4);
  const publishedArticles = articles.filter((a) => a.status === 'published').slice(0, 3);

  return (
    <div className="space-y-14 pb-16">
      {/* Live Shipping Overload Info Strip if active */}
      {overloadConfig.active && (
        <div className="border-b border-[#EBC687] bg-[#FEF5E6]">
          <div className="ranum-container flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs text-[#74420A]">
            <span>
              <strong>Info Pengiriman ({overloadConfig.startDate} s/d {overloadConfig.endDate}):</strong>{' '}
              {overloadConfig.bannerMessage}
            </span>
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="font-semibold text-[#743E49] underline"
            >
              Cek Estimasi Kurir
            </button>
          </div>
        </div>
      )}

      {/* Editorial Asymmetric Full-Width Hero */}
      <section className="ranum-container pt-6 lg:pt-10">
        <div className="grid items-center gap-8 rounded-[28px] border border-[#E5D9CC] bg-gradient-to-br from-[#FBF8F3] via-[#F8F4EE] to-[#EFE5D8] p-6 sm:p-10 lg:grid-cols-12 lg:p-12">
          <div className="animate-editorial-enter space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D7C0A8] bg-white/85 px-3.5 py-1 text-[11.5px] font-semibold text-[#765747]">
              <Sparkles className="h-3.5 w-3.5 text-[#743E49]" />
              Beauty Commerce Terkurasi · Skincare &amp; Make Up Terpisah
            </div>

            <h1 className="font-editorial text-4xl font-semibold leading-[1.06] tracking-tight text-[#302A28] sm:text-5xl xl:text-[62px]">
              {activeBanner.title}
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-[#6E635E] sm:text-base">
              {activeBanner.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigate('/skincare')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#743E49] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#5C2E38]"
              >
                {activeBanner.ctaPrimary}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/makeup')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#765747]/40 bg-white px-6 py-3.5 text-sm font-semibold text-[#302A28] transition-colors hover:border-[#743E49] hover:text-[#743E49]"
              >
                {activeBanner.ctaSecondary}
              </button>
              <button
                type="button"
                onClick={() => navigate('/beauty-guide')}
                className="inline-flex items-center gap-1.5 px-3 py-3 text-xs font-semibold text-[#765747] hover:text-[#743E49]"
              >
                Ikuti Skin Type Quiz &rarr;
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-[#E5D9CC] pt-5 sm:max-w-xl">
              <div>
                <div className="tnum text-lg font-bold text-[#302A28]">10 Kategori</div>
                <div className="text-[11.5px] text-[#6E635E]">Toko Skincare Khusus</div>
              </div>
              <div>
                <div className="tnum text-lg font-bold text-[#302A28]">Shade Finder</div>
                <div className="text-[11.5px] text-[#6E635E]">Swatch Kulit Indonesia</div>
              </div>
              <div>
                <div className="tnum text-lg font-bold text-[#302A28]">4 Konsultan</div>
                <div className="text-[11.5px] text-[#6E635E]">Live Chat Real-Time</div>
              </div>
            </div>
          </div>

          <div className="animate-hero-reveal flex justify-center lg:col-span-5 lg:justify-end">
            <div className="relative w-full max-w-[440px]">
              <div className="overflow-hidden rounded-t-[220px] rounded-b-[24px] border-2 border-[#D7C0A8]/70 bg-[#E8DCCE] shadow-sm">
                <img
                  src="/images/hero-editorial.webp"
                  alt="RANUM Skincare & Make Up Editorial"
                  fetchPriority="high"
                  width={440}
                  height={510}
                  className="h-[360px] w-full object-cover sm:h-[430px]"
                />
              </div>
              <div className="mt-3 flex items-center justify-between rounded-2xl border border-[#E5D9CC] bg-white/95 px-4 py-3 text-xs">
                <div>
                  <div className="font-semibold text-[#302A28]">Ceramide Barrier &amp; Silk Cushion</div>
                  <div className="text-[11px] text-[#6E635E]">Terdaftar BPOM · Transparan INCI &amp; PAO</div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F4EAEC] px-2.5 py-1 text-[11px] font-bold text-[#743E49]">
                  <Star className="h-3 w-3 fill-[#743E49]" /> 4.9
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Separate Storefront Entry Split: Toko Skincare vs Toko Make Up (PRD §1.1 & §7.1) */}
      <section className="ranum-container">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#765747]">
              Dua Pengalaman Belanja Terpisah
            </div>
            <h2 className="font-editorial text-3xl font-semibold text-[#302A28] sm:text-4xl">
              Eksplorasi Ekosistem RANUM
            </h2>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {/* Toko Skincare */}
          <div
            onClick={() => navigate('/skincare')}
            className="group grid cursor-pointer items-center gap-5 overflow-hidden rounded-2xl border border-[#DFD1C2] bg-[#E8DCCE]/65 p-6 transition-colors hover:border-[#743E49] sm:grid-cols-12 sm:p-7"
          >
            <div className="space-y-2.5 sm:col-span-7">
              <span className="inline-block rounded-full bg-white/80 px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-[#765747]">
                Halaman Khusus Skincare
              </span>
              <h3 className="font-editorial text-3xl font-semibold text-[#302A28]">Toko Skincare</h3>
              <p className="text-xs leading-relaxed text-[#5C514B]">
                10 kategori wajib dari Facial Cleanser hingga Acne Spot Treatment, Skin Concern Finder, Skincare Sets, dan Routine Builder Pagi &amp; Malam.
              </p>
              <div className="pt-1 text-xs font-bold text-[#743E49] group-hover:underline">
                Lihat 10 Kategori Skincare &rarr;
              </div>
            </div>
            <div className="overflow-hidden rounded-xl bg-white/70 sm:col-span-5">
              <img
                src="/images/banner-skincare.webp"
                alt="Toko Skincare RANUM"
                loading="lazy"
                className="h-40 w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          </div>

          {/* Toko Make Up */}
          <div
            onClick={() => navigate('/makeup')}
            className="group grid cursor-pointer items-center gap-5 overflow-hidden rounded-2xl border border-[#DFD1C2] bg-[#E8DCCE]/85 p-6 transition-colors hover:border-[#743E49] sm:grid-cols-12 sm:p-7"
          >
            <div className="space-y-2.5 sm:col-span-7">
              <span className="inline-block rounded-full bg-[#743E49]/12 px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-[#743E49]">
                Halaman Khusus Make Up
              </span>
              <h3 className="font-editorial text-3xl font-semibold text-[#302A28]">Toko Make Up</h3>
              <p className="text-xs leading-relaxed text-[#5C514B]">
                Kategori Face, Eyes, &amp; Lips terstruktur, Virtual Shade Finder berdasarkan undertone, Swatch Gallery kulit Indonesia, dan Look Inspiration.
              </p>
              <div className="pt-1 text-xs font-bold text-[#743E49] group-hover:underline">
                Temukan Shade &amp; Look-mu &rarr;
              </div>
            </div>
            <div className="overflow-hidden rounded-xl bg-white/70 sm:col-span-5">
              <img
                src="/images/banner-makeup.webp"
                alt="Toko Make Up RANUM"
                loading="lazy"
                className="h-40 w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Best Seller & Pilihan Utama */}
      <section className="ranum-container">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#765747]">Favorit Pelanggan</div>
            <h2 className="font-editorial text-3xl font-semibold text-[#302A28] sm:text-4xl">
              Best Seller &amp; Pilihan Utama
            </h2>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => navigate('/skincare')}
              className="rounded-lg border border-[#E5D9CC] bg-white px-3.5 py-2 text-xs font-semibold text-[#302A28] hover:border-[#743E49]"
            >
              Semua Skincare
            </button>
            <button
              type="button"
              onClick={() => navigate('/makeup')}
              className="rounded-lg border border-[#E5D9CC] bg-white px-3.5 py-2 text-xs font-semibold text-[#302A28] hover:border-[#743E49]"
            >
              Semua Make Up
            </button>
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {bestSellers.map((prod) => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      </section>

      {/* Beauty Consultant & Membership Dual Highlight Strip */}
      <section className="ranum-container">
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Beauty Consultant Highlight */}
          <div className="flex flex-col justify-between gap-5 rounded-2xl border border-[#E5D9CC] bg-white p-6 sm:flex-row sm:items-center lg:col-span-7">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF5EF] px-3 py-1 text-[11px] font-semibold text-[#1F6B43]">
                <span className="h-2 w-2 rounded-full bg-[#1F6B43]" />
                2 Beauty Consultant Online Sekarang
              </div>
              <h3 className="font-editorial text-3xl font-semibold text-[#302A28]">
                Konsultasi Beauty Consultant Perempuan
              </h3>
              <p className="max-w-lg text-xs leading-relaxed text-[#6E635E]">
                Bingung memilih shade cushion atau urutan skincare malam? Chat langsung dengan konsultan tersertifikasi kami dan terima kartu produk terkurasi langsung di dalam obrolan.
              </p>
              <button
                type="button"
                onClick={() => navigate('/consultant')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#743E49] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#5C2E38]"
              >
                <MessageCircle className="h-4 w-4" />
                Mulai Live Chat Konsultasi
              </button>
            </div>
            <div className="flex shrink-0 -space-x-3">
              {consultants.map((c) => (
                <div
                  key={c.id}
                  title={c.name}
                  className="overflow-hidden rounded-2xl border-2 border-white shadow-sm"
                >
                  <ConsultantAvatar avatarKey={c.avatarKey} size={64} />
                </div>
              ))}
            </div>
          </div>

          {/* Membership Highlight */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-br from-[#302A28] via-[#59353C] to-[#743E49] p-6 text-[#F8F4EE] lg:col-span-5">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#D7C0A8]">
                <Award className="h-4 w-4" />
                RANUM Membership &amp; Points
              </div>
              <h3 className="font-editorial text-3xl font-semibold">
                Bronze, Silver &amp; Gold Rewards
              </h3>
              <p className="text-xs leading-relaxed text-[#E8DCCE]">
                Setiap Rp10.000 belanja bersih menghasilkan 1 poin dengan multiplier hingga 1,5× untuk Gold Member. Tukarkan mulai dari 100 poin menjadi voucher belanja &amp; gratis ongkir.
              </p>
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-[11px] text-[#D7C0A8]">Transparan berbasis Points Ledger</span>
              <button
                type="button"
                onClick={() => navigate('/account')}
                className="rounded-xl bg-[#F8F4EE] px-4 py-2 text-xs font-bold text-[#302A28] hover:bg-white"
              >
                Lihat Manfaat Tier &rarr;
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* New Arrivals + Skincare Sets */}
      <section className="ranum-container">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#765747]">Koleksi Terbaru</div>
            <h2 className="font-editorial text-3xl font-semibold text-[#302A28] sm:text-4xl">
              New Arrivals &amp; Paket Hemat
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/promo')}
            className="text-xs font-bold text-[#743E49] hover:underline"
          >
            Lihat Semua Promo &amp; Bundel &rarr;
          </button>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {newArrivals.map((prod) => (
            <ProductCard key={prod.id} product={prod} compact />
          ))}
        </div>

        {/* Featured Skincare Sets Strip */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {skincareSets.slice(0, 4).map((set) => (
            <button
              key={set.id}
              type="button"
              onClick={() => navigate('/skincare')}
              className="flex items-center gap-4 rounded-2xl border border-[#E5D9CC] bg-white p-4 text-left transition-colors hover:border-[#743E49]"
            >
              <img
                src={set.image}
                alt={set.name}
                loading="lazy"
                className="h-16 w-16 shrink-0 rounded-xl bg-[#FAF6F0] object-cover"
              />
              <div className="min-w-0 flex-1">
                <span className="inline-block rounded-full bg-[#743E49] px-2 py-0.5 text-[10px] font-bold text-white">
                  Hemat {set.savePercent}%
                </span>
                <div className="mt-1 truncate text-sm font-bold text-[#302A28]">{set.name}</div>
                <div className="tnum text-xs font-semibold text-[#743E49]">
                  Rp{set.bundlePrice.toLocaleString('id-ID')}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Beauty Journal & Brand Promise */}
      <section className="ranum-container">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="mb-4 flex items-end justify-between">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#765747]">Beauty Journal</div>
                <h2 className="font-editorial text-3xl font-semibold text-[#302A28]">Artikel &amp; Edukasi Pilihan</h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/beauty-guide')}
                className="text-xs font-bold text-[#743E49] hover:underline"
              >
                Buka Beauty Guide &rarr;
              </button>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {publishedArticles.map((art) => (
                <article
                  key={art.id}
                  onClick={() => navigate('/beauty-guide')}
                  className="flex cursor-pointer flex-col justify-between rounded-2xl border border-[#E5D9CC] bg-white p-5 transition-colors hover:border-[#B99A83]"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-[#765747]">
                      <span className="font-semibold">{art.category}</span>
                      <span>{art.readMinutes} mnt baca</span>
                    </div>
                    <h3 className="mt-2 font-editorial text-xl font-semibold leading-snug text-[#302A28]">
                      {art.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#6E635E]">{art.excerpt}</p>
                  </div>
                  <div className="mt-4 text-[11.5px] font-semibold text-[#743E49]">Baca Selengkapnya &rarr;</div>
                </article>
              ))}
            </div>
          </div>

          {/* Brand Story Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E5D9CC] bg-[#EFE6DC]/80 p-6 lg:col-span-4">
            <div className="space-y-3">
              <ShieldCheck className="h-7 w-7 text-[#743E49]" />
              <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#765747]">Prinsip RANUM</div>
              <h3 className="font-editorial text-3xl font-semibold leading-tight text-[#302A28]">
                Transparan, Ramah, &amp; Bebas Klaim Berlebihan
              </h3>
              <p className="text-xs leading-relaxed text-[#5C514B]">
                Setiap produk RANUM mencantumkan daftar komposisi lengkap, cara pakai, PAO, dan nomor notifikasi yang terverifikasi. Stok hingga tingkat shade dan batch FEFO dipantau real-time untuk menjaga kualitas hingga sampai di tanganmu.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigate('/beauty-guide')}
                className="rounded-lg bg-[#302A28] px-4 py-2 text-xs font-semibold text-[#F8F4EE]"
              >
                Susun Rutinitas Kulit
              </button>
              <button
                type="button"
                onClick={() => navigate('/makeup')}
                className="rounded-lg border border-[#302A28]/25 bg-white px-4 py-2 text-xs font-semibold text-[#302A28]"
              >
                Coba Shade Finder
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
