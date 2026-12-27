import React, { useMemo, useState } from 'react';
import { Palette, ShoppingBag, Sparkles, ZoomIn } from 'lucide-react';
import { MAKEUP_CATEGORY_MAP, SWATCH_GALLERY_ITEMS } from '../data/seedData';
import { useRanum } from '../context/RanumStore';
import type { MakeupFinish, MakeupGroup, SkinTone, Undertone } from '../types';
import { ProductCard } from '../components/ProductCard';
import { ModalDialog } from '../components/ModalDialog';
import { formatIDR } from '../utils/format';

const SKIN_TONES: { id: SkinTone; hex: string }[] = [
  { id: 'Fair', hex: '#F5E1D3' },
  { id: 'Light', hex: '#EAD0B8' },
  { id: 'Medium', hex: '#D8AC86' },
  { id: 'Tan', hex: '#BA855C' },
  { id: 'Deep', hex: '#7D4F37' },
];

export const MakeupStorePage: React.FC = () => {
  const { products, makeupLooks, addToCart, navigate, pushToast } = useRanum();

  const [selectedGroup, setSelectedGroup] = useState<'Semua' | MakeupGroup>('Semua');
  const [selectedSubCat, setSelectedSubCat] = useState<string>('Semua');

  // Virtual Shade Finder State (PRD §8.3)
  const [finderTone, setFinderTone] = useState<SkinTone>('Medium');
  const [finderUndertone, setFinderUndertone] = useState<Undertone>('Warm');
  const [finderFinish, setFinderFinish] = useState<MakeupFinish>('Natural');
  const [previousShadeNote, setPreviousShadeNote] = useState<string>('');

  // Swatch Zoom Modal State (PRD §8.4)
  const [zoomSwatch, setZoomSwatch] = useState<(typeof SWATCH_GALLERY_ITEMS)[number] | null>(null);

  // Makeup Look Filter (PRD §8.5)
  const [lookFilter, setLookFilter] = useState<string>('Semua');

  const makeupProducts = useMemo(
    () => products.filter((p) => p.published && p.storeLine === 'makeup'),
    [products]
  );

  const filteredCatalog = useMemo(() => {
    return makeupProducts.filter((p) => {
      if (selectedGroup !== 'Semua' && p.makeupGroup !== selectedGroup) return false;
      if (selectedSubCat !== 'Semua' && p.category !== selectedSubCat) return false;
      return true;
    });
  }, [makeupProducts, selectedGroup, selectedSubCat]);

  const shadeMatches = useMemo(() => {
    const cushion = makeupProducts.find((p) => p.id === 'mk-cushion');
    const lip = makeupProducts.find((p) => p.id === 'mk-lipcream');
    const matchedCushion =
      cushion?.variants.find(
        (v) => v.skinTones?.includes(finderTone) && v.undertone === finderUndertone
      ) ??
      cushion?.variants.find((v) => v.skinTones?.includes(finderTone)) ??
      cushion?.variants[2];

    const matchedLip =
      lip?.variants.find((v) => v.undertone === finderUndertone) ?? lip?.variants[0];

    return { cushion, matchedCushion, lip, matchedLip };
  }, [makeupProducts, finderTone, finderUndertone]);

  const visibleLooks = useMemo(
    () => (lookFilter === 'Semua' ? makeupLooks : makeupLooks.filter((l) => l.category === lookFilter)),
    [makeupLooks, lookFilter]
  );

  const shopFullLook = (productIds: string[], lookTitle: string) => {
    productIds.forEach((pid) => {
      const p = products.find((x) => x.id === pid);
      const v = p?.variants.find((vr) => vr.active && vr.stockAvailable > 0) ?? p?.variants[0];
      if (p && v) addToCart(p.id, v.id, 1);
    });
    pushToast('success', `Seluruh produk pada look "${lookTitle}" ditambahkan ke tas.`);
  };

  return (
    <div className="ranum-container space-y-10 py-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5D9CC] pb-5">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#743E49]">
            Toko Khusus Make Up · Terpisah dari Skincare
          </div>
          <h1 className="font-editorial text-4xl font-semibold text-[#302A28] sm:text-5xl">Toko Make Up RANUM</h1>
          <p className="mt-1 text-xs text-[#6E635E] sm:text-sm">
            Eksplorasi Face, Eyes, dan Lips dengan manajemen varian shade, Virtual Shade Finder, Swatch Gallery kulit Indonesia, dan Look Inspiration.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/skincare')}
          className="rounded-xl border border-[#D7C0A8] bg-white px-4 py-2.5 text-xs font-semibold text-[#302A28] hover:border-[#743E49]"
        >
          &larr; Pindah ke Toko Skincare
        </button>
      </div>

      {/* Structured Face / Eyes / Lips Category Directory (PRD §8.1) */}
      <section className="rounded-2xl border border-[#E5D9CC] bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {(['Semua', 'Face', 'Eyes', 'Lips'] as const).map((grp) => (
              <button
                key={grp}
                type="button"
                onClick={() => {
                  setSelectedGroup(grp);
                  setSelectedSubCat('Semua');
                }}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  selectedGroup === grp
                    ? 'bg-[#743E49] text-white'
                    : 'bg-[#F8F4EE] text-[#5C514B] hover:bg-[#E8DCCE]'
                }`}
              >
                {grp === 'Semua' ? 'Semua Make Up' : `${grp} Make Up`}
              </button>
            ))}
          </div>
          {selectedSubCat !== 'Semua' && (
            <button
              type="button"
              onClick={() => setSelectedSubCat('Semua')}
              className="text-xs font-semibold text-[#743E49] underline"
            >
              Reset Subkategori ({selectedSubCat})
            </button>
          )}
        </div>

        <div className="grid gap-4 border-t border-[#EFE6DC] pt-4 md:grid-cols-3">
          {(Object.keys(MAKEUP_CATEGORY_MAP) as MakeupGroup[]).map((group) => (
            <div key={group}>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#765747]">{group} Make Up</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {MAKEUP_CATEGORY_MAP[group].map((cat) => {
                  const active = selectedSubCat === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setSelectedGroup(group);
                        setSelectedSubCat(active ? 'Semua' : cat);
                      }}
                      className={`rounded-md border px-2 py-0.5 text-[11px] transition-colors ${
                        active
                          ? 'border-[#743E49] bg-[#F4EAEC] font-semibold text-[#743E49]'
                          : 'border-[#EFE6DC] bg-[#FAF8F5] text-[#5C514B] hover:border-[#B99A83]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Virtual Shade Finder (PRD §8.3) */}
      <section className="grid gap-6 rounded-2xl border border-[#DFD1C2] bg-white p-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#743E49]">
              <Palette className="h-3.5 w-3.5" /> Virtual Shade Finder
            </div>
            <h2 className="font-editorial text-3xl font-semibold text-[#302A28]">
              Temukan Shade Terbaik untuk Undertone-mu
            </h2>
          </div>

          {/* 1. Skin Tone */}
          <div>
            <div className="mb-2 text-xs font-bold text-[#302A28]">1. Pilih Rona Kulit (Skin Tone)</div>
            <div className="flex flex-wrap gap-3">
              {SKIN_TONES.map((st) => {
                const active = finderTone === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setFinderTone(st.id)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border px-3 py-2 transition-colors ${
                      active ? 'border-[#743E49] bg-[#F4EAEC]' : 'border-[#EFE6DC] bg-[#FAF8F5]'
                    }`}
                  >
                    <span
                      className="h-8 w-8 rounded-full border border-black/15"
                      style={{ backgroundColor: st.hex }}
                    />
                    <span className="text-[11px] font-semibold text-[#302A28]">{st.id}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Undertone & 3. Finish */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-2 text-xs font-bold text-[#302A28]">2. Undertone</div>
              <div className="flex gap-2">
                {(['Cool', 'Warm', 'Neutral'] as Undertone[]).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setFinderUndertone(u)}
                    className={`flex-1 rounded-lg border py-2 text-xs font-semibold ${
                      finderUndertone === u
                        ? 'border-[#743E49] bg-[#743E49] text-white'
                        : 'border-[#E5D9CC] bg-white text-[#302A28]'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="mb-2 text-xs font-bold text-[#302A28]">3. Preferensi Hasil Akhir</div>
              <div className="flex gap-2">
                {(['Matte', 'Natural', 'Dewy'] as MakeupFinish[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFinderFinish(f)}
                    className={`flex-1 rounded-lg border py-2 text-xs font-semibold ${
                      finderFinish === f
                        ? 'border-[#302A28] bg-[#302A28] text-white'
                        : 'border-[#E5D9CC] bg-white text-[#302A28]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="prev-shade" className="mb-1 block text-xs font-semibold text-[#5C514B]">
              Shade produk yang pernah digunakan (Opsional)
            </label>
            <input
              id="prev-shade"
              type="text"
              value={previousShadeNote}
              onChange={(e) => setPreviousShadeNote(e.target.value)}
              placeholder="Contoh: Natural Beige / Warm Sand / 220"
              className="w-full rounded-xl border border-[#E5D9CC] bg-[#FAF8F5] px-3.5 py-2 text-xs outline-none focus:border-[#743E49]"
            />
          </div>
        </div>

        {/* Matched Recommendation Output */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E5D9CC] bg-[#F8F4EE] p-5 lg:col-span-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-editorial text-2xl font-semibold text-[#302A28]">
                Rekomendasi Shade Untukmu
              </span>
              <span className="rounded-full bg-[#EBF5EF] px-3 py-1 text-[11px] font-semibold text-[#1F6B43]">
                {finderTone} · {finderUndertone} · {finderFinish}
              </span>
            </div>

            {shadeMatches.cushion && shadeMatches.matchedCushion && (
              <div className="flex flex-col gap-4 rounded-xl border border-[#E5D9CC] bg-white p-4 sm:flex-row sm:items-center">
                <img
                  src="/images/prod-cushion.webp"
                  alt={shadeMatches.cushion.name}
                  className="h-24 w-24 shrink-0 rounded-xl bg-[#FAF6F0] object-contain p-2"
                />
                <div className="flex-1 space-y-1">
                  <div className="text-[11px] font-bold uppercase text-[#765747]">Complexion Utama</div>
                  <div className="text-sm font-bold text-[#302A28]">{shadeMatches.cushion.name}</div>
                  <div className="flex items-center gap-2 text-xs">
                    <span
                      className="h-4 w-4 rounded-full border border-black/15"
                      style={{ backgroundColor: shadeMatches.matchedCushion.swatchHex }}
                    />
                    <strong>{shadeMatches.matchedCushion.label}</strong>
                    <span className="font-mono text-[11px] text-[#6E635E]">
                      ({shadeMatches.matchedCushion.sku})
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1.5">
                    <span className="tnum text-sm font-bold text-[#743E49]">
                      {formatIDR(shadeMatches.matchedCushion.price)}
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/product/${shadeMatches.cushion!.slug}`)}
                        className="rounded-lg border border-[#E5D9CC] px-3 py-1.5 text-xs font-semibold"
                      >
                        Detail
                      </button>
                      <button
                        type="button"
                        onClick={() => addToCart(shadeMatches.cushion!.id, shadeMatches.matchedCushion!.id, 1)}
                        className="rounded-lg bg-[#743E49] px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        + Tas
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {shadeMatches.lip && shadeMatches.matchedLip && (
              <div className="flex items-center gap-4 rounded-xl border border-[#E5D9CC] bg-white p-3.5">
                <img
                  src="/images/prod-lipcream.webp"
                  alt={shadeMatches.lip.name}
                  className="h-16 w-16 shrink-0 rounded-lg bg-[#FAF6F0] object-contain p-1.5"
                />
                <div className="flex-1">
                  <div className="text-xs font-bold text-[#302A28]">
                    Pasangan Bibir: {shadeMatches.lip.name} — {shadeMatches.matchedLip.label}
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[#6E635E]">
                    <span
                      className="h-3.5 w-3.5 rounded-full"
                      style={{ backgroundColor: shadeMatches.matchedLip.swatchHex }}
                    />
                    SKU: {shadeMatches.matchedLip.sku} · Stok {shadeMatches.matchedLip.stockAvailable} pcs
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => addToCart(shadeMatches.lip!.id, shadeMatches.matchedLip!.id, 1)}
                  className="rounded-lg border border-[#743E49] px-3 py-1.5 text-xs font-semibold text-[#743E49] hover:bg-[#F4EAEC]"
                >
                  + Tas
                </button>
              </div>
            )}
          </div>

          <p className="mt-4 rounded-lg border border-[#E5D9CC] bg-white/80 px-3 py-2 text-[11px] text-[#6E635E]">
            <strong>Catatan Akurasi Warna (PRD &sect;8.3):</strong> Tampilan warna dapat berbeda karena pencahayaan ruangan, kalibrasi layar perangkat, dan kondisi kulit masing-masing.
          </p>
        </div>
      </section>

      {/* Makeup Swatch Gallery (PRD §8.4) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#765747]">Swatch Nyata Kulit Indonesia</div>
            <h2 className="font-editorial text-3xl font-semibold text-[#302A28]">Makeup Swatch Gallery</h2>
          </div>
          <span className="text-xs text-[#6E635E]">Klik gambar swatch untuk memperbesar detail warna</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SWATCH_GALLERY_ITEMS.map((sw) => (
            <button
              key={sw.id}
              type="button"
              onClick={() => setZoomSwatch(sw)}
              className="group overflow-hidden rounded-2xl border border-[#E5D9CC] bg-white p-3 text-left transition-colors hover:border-[#743E49]"
            >
              <div className="relative overflow-hidden rounded-xl bg-[#FAF6F0]">
                <img
                  src={sw.image}
                  alt={`Swatch ${sw.toneLabel}`}
                  loading="lazy"
                  className="h-44 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute bottom-2.5 right-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#302A28] shadow-sm">
                  <ZoomIn className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <strong className="text-sm text-[#302A28]">{sw.toneLabel}</strong>
                <span className="text-[11px] font-medium text-[#743E49]">{sw.undertone}</span>
              </div>
              <div className="mt-0.5 text-xs text-[#6E635E]">{sw.shades}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Make Up Catalog Grid */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#765747]">Katalog Make Up</div>
            <h2 className="font-editorial text-3xl font-semibold text-[#302A28]">
              Produk Make Up ({filteredCatalog.length})
            </h2>
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredCatalog.map((prod) => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      </section>

      {/* Makeup Look Inspiration (PRD §8.5) */}
      <section className="space-y-4 rounded-2xl border border-[#DFD1C2] bg-[#E8DCCE]/50 p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#743E49]">
              <Sparkles className="h-3.5 w-3.5" /> Editorial Lookbook
            </div>
            <h2 className="font-editorial text-3xl font-semibold text-[#302A28]">Makeup Look Inspiration</h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['Semua', 'Natural Makeup', 'Korean Makeup', 'Soft Glam', 'Daily Makeup', 'Office Makeup', 'Bold Makeup', 'Party Makeup'].map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setLookFilter(cat)}
                  className={`rounded-full px-3 py-1 text-[11.5px] font-semibold ${
                    lookFilter === cat ? 'bg-[#302A28] text-white' : 'bg-white text-[#5C514B]'
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visibleLooks.map((look) => {
            const lookProducts = look.productIds
              .map((pid) => products.find((p) => p.id === pid))
              .filter((p): p is NonNullable<typeof p> => Boolean(p));
            return (
              <article key={look.id} className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E5D9CC] bg-white">
                <div>
                  <img src={look.image} alt={look.title} loading="lazy" className="h-52 w-full object-cover object-top" />
                  <div className="p-4">
                    <span className="rounded-full bg-[#F4EAEC] px-2.5 py-0.5 text-[10.5px] font-bold text-[#743E49]">
                      {look.category}
                    </span>
                    <h3 className="mt-2 font-editorial text-2xl font-semibold text-[#302A28]">{look.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#6E635E]">{look.description}</p>
                    <ul className="mt-3 space-y-1 border-t border-[#F1EAE1] pt-2.5 text-[11.5px] text-[#5C514B]">
                      {lookProducts.map((lp) => (
                        <li key={lp.id} className="flex justify-between gap-2">
                          <span className="truncate">&bull; {lp.name}</span>
                          <span className="tnum shrink-0 font-semibold">{formatIDR(lp.variants[0].price)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="p-4 pt-0">
                  <button
                    type="button"
                    onClick={() => shopFullLook(look.productIds, look.title)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#743E49] py-2.5 text-xs font-semibold text-white hover:bg-[#5C2E38]"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" /> Belanja Look Ini ({lookProducts.length} Produk)
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Zoom Swatch Lightbox Dialog */}
      <ModalDialog
        open={Boolean(zoomSwatch)}
        onClose={() => setZoomSwatch(null)}
        title={zoomSwatch ? `Zoom Swatch — ${zoomSwatch.toneLabel}` : 'Zoom Swatch'}
        subtitle={zoomSwatch ? `${zoomSwatch.shades} · Undertone ${zoomSwatch.undertone}` : ''}
      >
        {zoomSwatch && (
          <div className="space-y-3">
            <img
              src={zoomSwatch.image}
              alt={zoomSwatch.toneLabel}
              className="w-full rounded-xl border border-[#E5D9CC] object-cover"
            />
            <p className="text-xs text-[#6E635E]">
              Foto swatch resmi RANUM. Tampilan warna aktual dapat sedikit berbeda bergantung pada pencahayaan dan kalibrasi layar.
            </p>
          </div>
        )}
      </ModalDialog>
    </div>
  );
};
