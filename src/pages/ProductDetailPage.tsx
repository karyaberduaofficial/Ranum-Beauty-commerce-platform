import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Heart,
  MessageSquare,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  ZoomIn,
} from 'lucide-react';
import { useRanum } from '../context/RanumStore';
import { formatIDR } from '../utils/format';
import { ModalDialog } from '../components/ModalDialog';
import { ProductCard } from '../components/ProductCard';
import { BrandLogo } from '../components/BrandLogo';
import { Reveal, SmoothAccordion } from '../components/MotionPrimitives';

interface ProductDetailPageProps {
  slug: string;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ slug }) => {
  const {
    products,
    navigate,
    addToCart,
    wishlist,
    toggleWishlist,
    reviews,
    questions,
    addVerifiedReview,
    addProductQuestion,
    overloadConfig,
    role,
    pushToast,
  } = useRanum();

  const product = useMemo(
    () => products.find((p) => p.slug === slug) ?? products[0],
    [products, slug]
  );

  const [selectedVariantId, setSelectedVariantId] = useState<string>(product.variants[0].id);
  const [variantSwapTick, setVariantSwapTick] = useState<number>(0);
  const [activeImgIdx, setActiveImgIdx] = useState<number>(0);
  const [qty, setQty] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'desc' | 'ingredients' | 'reviews' | 'qa'>('ingredients');
  const [zoomOpen, setZoomOpen] = useState<boolean>(false);

  // Complete Your Look / Frequently Bought Together selection
  const complementary = useMemo(
    () =>
      product.relatedIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [product, products]
  );
  const [selectedBundleIds, setSelectedBundleIds] = useState<string[]>(() =>
    product.relatedIds.slice(0, 3)
  );

  // Sync active variant & gallery whenever user navigates to a different product slug
  useEffect(() => {
    setSelectedVariantId(product.variants[0].id);
    setActiveImgIdx(0);
    setQty(1);
    setSelectedBundleIds(product.relatedIds.slice(0, 3));
  }, [product.id]);

  // Review & Q&A inputs
  const [revRating, setRevRating] = useState<number>(5);
  const [revComment, setRevComment] = useState<string>('');
  const [newQuestion, setNewQuestion] = useState<string>('');

  const variant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const isWished = wishlist.includes(product.id);

  const productReviews = useMemo(
    () => reviews.filter((r) => r.productId === product.id && r.moderatedStatus === 'published'),
    [reviews, product.id]
  );
  const productQuestions = useMemo(
    () => questions.filter((q) => q.productId === product.id),
    [questions, product.id]
  );

  const bundleTotal = useMemo(() => {
    return complementary
      .filter((p) => selectedBundleIds.includes(p.id))
      .reduce((acc, p) => acc + p.variants[0].price, 0);
  }, [complementary, selectedBundleIds]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => undefined);
    }
    pushToast('info', `Tautan ${product.name} berhasil disalin.`);
  };

  return (
    <div className="ranum-container space-y-10 py-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#7A655E]">
        <button type="button" onClick={() => navigate('/')} className="hover:text-[#B86B78]">
          Beranda
        </button>
        <span>/</span>
        <button
          type="button"
          onClick={() => navigate(product.storeLine === 'skincare' ? '/skincare' : '/makeup')}
          className="hover:text-[#B86B78]"
        >
          {product.storeLine === 'skincare' ? 'Toko Skincare' : 'Toko Make Up'}
        </button>
        <span>/</span>
        <span>{product.category}</span>
        <span>/</span>
        <span className="font-semibold text-[#3A2623]">{product.name}</span>
      </nav>

      {/* Main Split Product Showcase */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Gallery */}
        <Reveal variant="mask" className="space-y-3 lg:col-span-6">
          <div className="relative overflow-hidden rounded-[26px] border border-[#EADCD1] bg-[#FBF7F2]">
            {variant.swatchHex && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-12 left-1/2 h-36 w-56 -translate-x-1/2 rounded-full opacity-30 blur-3xl transition-colors duration-300"
                style={{ backgroundColor: variant.swatchHex }}
              />
            )}
            <div className="absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-[#EADCD1] bg-white/92 px-3 py-1 text-[10.5px] font-semibold text-[#9E727F]">
              <BrandLogo variant="symbol" className="h-4 w-4 object-contain" alt="RANUM Official Packaging" />
              Original RANUM Packaging
            </div>
            <img
              key={`${product.id}-${variantSwapTick}-${activeImgIdx}`}
              src={variant.image || product.images[activeImgIdx] || product.images[0]}
              alt={product.name}
              fetchPriority="high"
              className="ranum-variant-swap relative z-[1] h-[360px] w-full object-contain p-6 transition-transform duration-500 hover:scale-[1.03] sm:h-[460px]"
            />
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label="Perbesar gambar produk"
              className="absolute bottom-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#EADCD1] bg-white/95 text-[#3A2623] shadow-sm hover:border-[#B86B78]"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={img + idx}
                  type="button"
                  onClick={() => setActiveImgIdx(idx)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border bg-white p-1 ${
                    activeImgIdx === idx ? 'border-[#B86B78] ring-2 ring-[#B86B78]/20' : 'border-[#EADCD1]'
                  }`}
                >
                  <img src={img} alt={`${product.name} ${idx + 1}`} className="h-full w-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </Reveal>

        {/* Right Purchase & Variant Specs */}
        <div className="space-y-5 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#E8DCCE] px-3 py-1 text-[11px] font-bold text-[#9E727F]">
              {product.storeLine === 'skincare' ? 'Skincare' : `Make Up · ${product.makeupGroup}`} · {product.category}
            </span>
            {product.isBestSeller && (
              <span className="rounded-full bg-[#B86B78] px-3 py-1 text-[11px] font-bold text-white">Terlaris</span>
            )}
          </div>

          <div>
            <h1 className="font-editorial text-4xl font-semibold leading-tight text-[#3A2623]">{product.name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#7A655E]">
              <span className="inline-flex items-center gap-1 font-bold text-[#3A2623] tnum">
                <Star className="h-4 w-4 fill-[#D99B43] text-[#D99B43]" /> {product.rating.toFixed(1)}
              </span>
              <span>({product.reviewCount} Ulasan Terverifikasi)</span>
              <span>&middot;</span>
              <span>Ukuran: {product.sizeLabel}</span>
              <span>&middot;</span>
              <span className="font-mono text-[11px] text-[#1F6B43]">BPOM {product.bpomCode}</span>
              <span>&middot;</span>
              <span>PAO {product.pao}</span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="tnum text-3xl font-bold text-[#3A2623]">{formatIDR(variant.price)}</span>
            {variant.compareAtPrice && (
              <>
                <span className="tnum text-base text-[#8E827B] line-through">
                  {formatIDR(variant.compareAtPrice)}
                </span>
                <span className="rounded-full bg-[#B86B78] px-2.5 py-0.5 text-xs font-bold text-white">
                  -{Math.round(((variant.compareAtPrice - variant.price) / variant.compareAtPrice) * 100)}%
                </span>
              </>
            )}
          </div>

          {/* Shade / Variant Selector (PRD §8.2 & §9.1) */}
          <div className="space-y-2.5 rounded-2xl border border-[#EADCD1] bg-white p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#3A2623]">
                Pilih {variant.swatchHex ? 'Shade (Undertone & Stok per Varian)' : 'Ukuran / Varian'}
              </span>
              <span className="font-mono text-[11px] text-[#7A655E]">SKU: {variant.sku}</span>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {product.variants.map((v) => {
                const selected = v.id === variant.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setSelectedVariantId(v.id);
                      setVariantSwapTick((t) => t + 1);
                      setQty(1);
                    }}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                      selected
                        ? 'border-[#B86B78] bg-[#FCF3F5] font-semibold text-[#B86B78]'
                        : 'border-[#EADCD1] bg-[#FBF7F2] text-[#3A2623] hover:border-[#B99A83]'
                    }`}
                  >
                    {v.swatchHex && (
                      <span
                        className="h-5 w-5 shrink-0 rounded-full border border-black/15"
                        style={{ backgroundColor: v.swatchHex }}
                      />
                    )}
                    <div>
                      <div>{v.label}</div>
                      {v.undertone && (
                        <div className="text-[10px] font-normal text-[#7A655E]">{v.undertone} Undertone</div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
              <span className="text-[#7A655E]">
                Varian aktif: <strong>{variant.label}</strong>
                {variant.undertone ? ` (${variant.undertone} Undertone)` : ''}
              </span>
              <span
                className={`font-semibold ${
                  variant.stockAvailable > 10
                    ? 'text-[#1F6B43]'
                    : variant.stockAvailable > 0
                      ? 'text-[#9A5B13]'
                      : 'text-[#A32A38]'
                }`}
              >
                {variant.stockAvailable > 0
                  ? `Tersedia ${variant.stockAvailable} pcs (FEFO Tervalidasi)`
                  : 'Stok Varian Habis'}
              </span>
            </div>
          </div>

          {/* Quantity & Primary Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-xl border border-[#EADCD1] bg-white">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-3.5 py-2.5 text-sm font-bold text-[#3A2623]"
              >
                &minus;
              </button>
              <span className="tnum min-w-10 text-center text-sm font-bold">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(variant.stockAvailable || 1, q + 1))}
                className="px-3.5 py-2.5 text-sm font-bold text-[#3A2623]"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={variant.stockAvailable === 0}
              onClick={() => addToCart(product.id, variant.id, qty)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#B86B78] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#9B515F] disabled:opacity-45"
            >
              <ShoppingBag className="h-4 w-4" /> Tambah ke Keranjang
            </button>

            <button
              type="button"
              disabled={variant.stockAvailable === 0}
              onClick={() => {
                addToCart(product.id, variant.id, qty);
                navigate('/checkout');
              }}
              className="rounded-xl border border-[#B86B78] bg-white px-5 py-3 text-sm font-semibold text-[#B86B78] hover:bg-[#FCF3F5] disabled:opacity-45"
            >
              Beli Sekarang
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Simpan Wishlist"
              className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${
                isWished ? 'border-[#B86B78] bg-[#FCF3F5] text-[#B86B78]' : 'border-[#EADCD1] bg-white text-[#3A2623]'
              }`}
            >
              <Heart className="h-4 w-4" fill={isWished ? 'currentColor' : 'none'} />
            </button>

            <button
              type="button"
              onClick={handleShare}
              aria-label="Bagikan produk"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#EADCD1] bg-white text-[#3A2623] hover:border-[#B86B78]"
            >
              <Share2 className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-[#EADCD1] bg-[#FBF7F2] p-3.5 text-xs text-[#7A655E]">
            <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#B86B78]" />
            <div>
              <div className="font-semibold text-[#3A2623]">
                Pengiriman dari Jakarta &middot; Berat {product.weightGrams}g &middot; JNE, SiCepat, J&amp;T, AnterAja
              </div>
              <div className="mt-0.5">
                {overloadConfig.active
                  ? `Status Overload aktif (${overloadConfig.startDate}–${overloadConfig.endDate}): estimasi Regular maks. ${overloadConfig.maxRegularDays} hari kerja.`
                  : 'Estimasi target Regular 2 hari kerja · Express & Same Day tersedia.'}
              </div>
            </div>
          </div>

          {/* Native Smooth Expand/Collapse Accordion for Quick Specs (Section 3.1) */}
          <SmoothAccordion
            items={[
              {
                id: 'acc-howto',
                title: 'Cara Pemakaian & Frekuensi',
                badge: product.pao,
                defaultOpen: true,
                content: (
                  <div className="space-y-1.5">
                    <p>{product.howToUse}</p>
                    <p className="font-semibold text-[#B86B78]">Frekuensi: {product.frequency}</p>
                  </div>
                ),
              },
              {
                id: 'acc-inci',
                title: 'Daftar Komposisi Lengkap (INCI) & Peringatan',
                badge: product.bpomCode,
                content: (
                  <div className="space-y-2">
                    <p>{product.fullInci}</p>
                    <p className="text-[#9A5B13]">{product.warnings}</p>
                  </div>
                ),
              },
            ]}
          />
        </div>
      </div>

      {/* Tabbed Specifications, Ingredients, Reviews & Q&A */}
      <section className="rounded-2xl border border-[#EADCD1] bg-white p-6">
        <div className="flex flex-wrap gap-2 border-b border-[#F3E9E1] pb-3">
          {[
            { id: 'desc', label: 'Deskripsi & Manfaat' },
            { id: 'ingredients', label: 'Key Ingredients, INCI & Cara Pakai' },
            { id: 'reviews', label: `Ulasan Terverifikasi (${productReviews.length})` },
            { id: 'qa', label: `Tanya Jawab (${productQuestions.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#B86B78] text-white'
                  : 'bg-[#FBF7F2] text-[#7A655E] hover:text-[#3A2623]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="pt-5">
          {activeTab === 'desc' && (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3">
                <h3 className="font-editorial text-2xl font-semibold">Tentang Produk</h3>
                <p className="text-sm leading-relaxed text-[#7A655E]">{product.description}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {product.skinTypes.map((st) => (
                    <span key={st} className="rounded-full bg-[#E8DCCE] px-3 py-1 text-xs font-semibold text-[#9E727F]">
                      Cocok: {st}
                    </span>
                  ))}
                </div>
              </div>
              <div className="space-y-2.5">
                <h3 className="font-editorial text-2xl font-semibold">Manfaat Utama</h3>
                <ul className="space-y-2 text-sm text-[#7A655E]">
                  {product.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1F6B43]" />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'ingredients' && (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-[#3A2623]">Key Ingredients</h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {product.keyIngredients.map((ing) => (
                      <span
                        key={ing}
                        className="rounded-full border border-[#DFC8B2] bg-[#FBF7F2] px-3 py-1 text-xs font-semibold text-[#B86B78]"
                      >
                        {ing}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#3A2623]">Daftar Komposisi Lengkap (INCI)</h3>
                  <p className="mt-1.5 rounded-xl bg-[#FBF7F2] p-3.5 text-xs leading-relaxed text-[#7A655E]">
                    {product.fullInci}
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-xs leading-relaxed text-[#7A655E]">
                <div>
                  <h3 className="text-sm font-bold text-[#3A2623]">Cara Penggunaan</h3>
                  <p className="mt-1">{product.howToUse}</p>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#3A2623]">Frekuensi Pemakaian</h3>
                  <p className="mt-1">{product.frequency}</p>
                </div>
                <div className="rounded-xl border border-[#EBC687] bg-[#FEF5E6] p-3.5 text-[#74420A]">
                  <strong>Peringatan &amp; Penyimpanan:</strong> {product.warnings} (PAO: {product.pao} · Notifikasi BPOM: {product.bpomCode})
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                {productReviews.length === 0 ? (
                  <p className="text-xs text-[#7A655E]">Belum ada ulasan untuk produk ini.</p>
                ) : (
                  productReviews.map((rev) => (
                    <div key={rev.id} className="rounded-xl border border-[#F3E9E1] bg-[#FBF7F2] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs">
                          <strong className="text-[#3A2623]">{rev.customerName}</strong>
                          {rev.verifiedPurchase && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#EBF5EF] px-2 py-0.5 text-[10px] font-semibold text-[#1F6B43]">
                              <ShieldCheck className="h-3 w-3" /> Verified Purchase
                            </span>
                          )}
                          <span className="text-[#7A655E]">&middot; {rev.variantLabel}</span>
                        </div>
                        <span className="text-[11px] text-[#7A655E]">{rev.createdAt}</span>
                      </div>
                      <div className="mt-1 text-xs text-[#D99B43]">{'★'.repeat(rev.rating)}</div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#3A2623]">{rev.comment}</p>
                      {rev.ranumReply && (
                        <div className="mt-3 rounded-lg border border-[#EADCD1] bg-white p-3 text-xs">
                          <div className="font-bold text-[#B86B78]">Balasan Resmi RANUM:</div>
                          <p className="mt-0.5 text-[#7A655E]">{rev.ranumReply}</p>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Submit Verified Review Form */}
              <div className="rounded-xl border border-[#EADCD1] bg-[#FBF7F2] p-4 lg:col-span-5">
                <h3 className="text-sm font-bold text-[#3A2623]">Tulis Ulasan Pembeli Terverifikasi</h3>
                <p className="mt-0.5 text-[11px] text-[#7A655E]">
                  Hanya customer dengan transaksi produk yang memenuhi syarat dapat menerbitkan ulasan.
                </p>
                {role === 'visitor' ? (
                  <p className="mt-3 text-xs font-semibold text-[#B86B78]">
                    Silakan masuk sebagai Customer melalui menu Portal di kanan atas untuk menulis ulasan.
                  </p>
                ) : (
                  <form
                    className="mt-3 space-y-3"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!revComment.trim()) return;
                      addVerifiedReview(product.id, variant.label, revRating, revComment.trim());
                      setRevComment('');
                    }}
                  >
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setRevRating(n)}
                          className={`text-lg ${n <= revRating ? 'text-[#D99B43]' : 'text-[#DFC8B2]'}`}
                        >
                          ★
                        </button>
                      ))}
                      <span className="ml-1 text-xs font-semibold text-[#3A2623]">{revRating}/5</span>
                    </div>
                    <textarea
                      rows={3}
                      value={revComment}
                      onChange={(e) => setRevComment(e.target.value)}
                      placeholder="Ceritakan pengalamanmu memakai varian ini..."
                      className="w-full rounded-xl border border-[#EADCD1] bg-white p-3 text-xs outline-none focus:border-[#B86B78]"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-[#B86B78] py-2.5 text-xs font-semibold text-white hover:bg-[#9B515F]"
                    >
                      Kirim Ulasan Terverifikasi
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}

          {activeTab === 'qa' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-7">
                {productQuestions.map((qa) => (
                  <div key={qa.id} className="rounded-xl border border-[#F3E9E1] bg-[#FBF7F2] p-4 text-xs">
                    <div className="flex justify-between text-[#7A655E]">
                      <strong>Q: {qa.customerName}</strong>
                      <span>{qa.createdAt}</span>
                    </div>
                    <p className="mt-1 font-semibold text-[#3A2623]">{qa.question}</p>
                    {qa.answer && (
                      <div className="mt-2.5 rounded-lg bg-white p-3">
                        <div className="font-bold text-[#B86B78]">A ({qa.answeredBy}):</div>
                        <p className="mt-0.5 text-[#7A655E]">{qa.answer}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div className="rounded-xl border border-[#EADCD1] bg-[#FBF7F2] p-4 lg:col-span-5">
                <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-[#3A2623]">
                  <MessageSquare className="h-4 w-4 text-[#B86B78]" /> Ajukan Pertanyaan Produk
                </h3>
                <form
                  className="mt-3 space-y-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newQuestion.trim()) return;
                    addProductQuestion(product.id, newQuestion.trim());
                    setNewQuestion('');
                  }}
                >
                  <textarea
                    rows={3}
                    value={newQuestion}
                    onChange={(e) => setNewQuestion(e.target.value)}
                    placeholder="Tanyakan kecocokan shade, bahan aktif, atau cara pakai..."
                    className="w-full rounded-xl border border-[#EADCD1] bg-white p-3 text-xs outline-none focus:border-[#B86B78]"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#3A2623] py-2.5 text-xs font-semibold text-white"
                  >
                    Kirim Pertanyaan
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Complete Your Look / Frequently Bought Together (PRD §8.6 & §9.1) */}
      {complementary.length > 0 && (
        <section className="rounded-2xl border border-[#EADCD1] bg-white p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-editorial text-3xl font-semibold text-[#3A2623]">
                Complete Your Look / Sering Dibeli Bersama
              </h2>
              <p className="text-xs text-[#7A655E]">
                Pilih produk pelengkap satu per satu atau tambahkan sekaligus ke keranjang.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-[11px] text-[#7A655E]">Total Pelengkap Terpilih</div>
                <div className="tnum text-lg font-bold text-[#B86B78]">{formatIDR(bundleTotal)}</div>
              </div>
              <button
                type="button"
                disabled={selectedBundleIds.length === 0}
                onClick={() => {
                  complementary
                    .filter((p) => selectedBundleIds.includes(p.id))
                    .forEach((p) => addToCart(p.id, p.variants[0].id, 1));
                }}
                className="rounded-xl bg-[#B86B78] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#9B515F] disabled:opacity-45"
              >
                Tambah {selectedBundleIds.length} Produk ke Tas
              </button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {complementary.map((cp) => {
              const checked = selectedBundleIds.includes(cp.id);
              return (
                <label
                  key={cp.id}
                  className={`flex cursor-pointer items-center gap-3.5 rounded-xl border p-3.5 transition-colors ${
                    checked ? 'border-[#B86B78] bg-[#FCF3F5]/45' : 'border-[#EADCD1] bg-[#FBF7F2]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setSelectedBundleIds((prev) =>
                        prev.includes(cp.id) ? prev.filter((id) => id !== cp.id) : [...prev, cp.id]
                      )
                    }
                    className="h-4 w-4 accent-[#B86B78]"
                  />
                  <img
                    src={cp.images[0]}
                    alt={cp.name}
                    className="h-16 w-16 shrink-0 rounded-lg bg-white object-contain p-1.5"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-bold text-[#3A2623]">{cp.name}</div>
                    <div className="text-[11px] text-[#7A655E]">{cp.variants[0].label}</div>
                    <div className="tnum mt-1 text-xs font-bold text-[#B86B78]">
                      {formatIDR(cp.variants[0].price)}
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
        </section>
      )}

      {/* Related Products */}
      <section className="space-y-4">
        <h2 className="font-editorial text-3xl font-semibold text-[#3A2623]">Produk Terkait Lainnya</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products
            .filter((p) => p.published && p.id !== product.id && p.storeLine === product.storeLine)
            .slice(0, 4)
            .map((p) => (
              <ProductCard key={p.id} product={p} compact />
            ))}
        </div>
      </section>

      <ModalDialog
        open={zoomOpen}
        onClose={() => setZoomOpen(false)}
        title={product.name}
        subtitle={`Varian: ${variant.label} · SKU ${variant.sku}`}
      >
        <img
          src={product.images[activeImgIdx] ?? product.images[0]}
          alt={product.name}
          className="mx-auto max-h-[65vh] w-full rounded-xl bg-[#FBF7F2] object-contain p-4"
        />
      </ModalDialog>
    </div>
  );
};
