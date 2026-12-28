import type {
  BatchAllocationRecord,
  FefoBatchStatus,
  FefoConfig,
  InventoryBatch,
  Product,
  SkincareSet,
  StockMovement,
} from '../types';
import { nowTimestampID } from './format';

/**
 * RANUM AUTOMATIC FEFO (First Expired, First Out) INVENTORY ENGINE
 * ----------------------------------------------------------------
 * Strict Rules:
 * 1. FEFO is the ONLY stock-issue priority rule (NEVER FIFO).
 * 2. Batches are ALWAYS sorted by expiryDate ASC (earliest expiration first).
 * 3. receivedDate is recorded for administration & ONLY used as a deterministic
 *    tie-breaker when two batches share the EXACT same expiryDate.
 * 4. Expired batches (expiryDate <= referenceDate) are automatically excluded
 *    from sellable stock and NEVER allocated to normal orders.
 * 5. Multi-item & Bundle allocations run atomically: if any component lacks
 *    sellable FEFO stock, zero stock is deducted.
 */

export const DEFAULT_FEFO_CONFIG: FefoConfig = {
  nearExpiryDays: 90,
  urgentExpiryDays: 30,
  lowStockThreshold: 12,
};

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function todayISO(refDate?: string): string {
  if (refDate && ISO_DATE_RE.test(refDate)) return refDate;
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function isValidIsoDate(val: string): boolean {
  if (!ISO_DATE_RE.test(val)) return false;
  const [y, m, d] = val.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function daysUntilDate(expiryDate: string, refDate?: string): number {
  const base = todayISO(refDate);
  const t1 = Date.parse(`${base}T00:00:00Z`);
  const t2 = Date.parse(`${expiryDate}T00:00:00Z`);
  return Math.round((t2 - t1) / 86_400_000);
}

export function isBatchExpired(expiryDate: string, refDate?: string): boolean {
  return daysUntilDate(expiryDate, refDate) <= 0;
}

export function isBatchSellable(batch: InventoryBatch, refDate?: string): boolean {
  if (batch.blockedForSale) return false;
  if (batch.qtyAvailable <= 0) return false;
  if (isBatchExpired(batch.expiryDate, refDate)) return false;
  return true;
}

export function getBatchFefoStatus(
  batch: InventoryBatch,
  cfg: FefoConfig = DEFAULT_FEFO_CONFIG,
  refDate?: string
): { status: FefoBatchStatus; daysLeft: number; tone: 'ok' | 'warn' | 'err' } {
  const daysLeft = daysUntilDate(batch.expiryDate, refDate);
  if (daysLeft <= 0) {
    return { status: 'Kedaluwarsa', daysLeft, tone: 'err' };
  }
  if (batch.blockedForSale) {
    return { status: 'Karantina', daysLeft, tone: 'err' };
  }
  if (daysLeft <= cfg.urgentExpiryDays) {
    return { status: 'Segera Kedaluwarsa', daysLeft, tone: 'err' };
  }
  if (daysLeft <= cfg.nearExpiryDays) {
    return { status: 'Mendekati Kedaluwarsa', daysLeft, tone: 'warn' };
  }
  if (batch.qtyAvailable <= Math.min(batch.reorderThreshold, cfg.lowStockThreshold)) {
    return { status: 'Stok Menipis', daysLeft, tone: 'warn' };
  }
  return { status: 'Aman', daysLeft, tone: 'ok' };
}

/**
 * Pure FEFO Comparator:
 * 1. expiryDate ASC (earliest expiration FIRST — strictly FEFO, NEVER FIFO!)
 * 2. receivedDate ASC (only when two batches have identical expiryDate)
 * 3. batchNumber ASC (deterministic fallback)
 */
export function compareBatchesFEFO(a: InventoryBatch, b: InventoryBatch): number {
  if (a.expiryDate !== b.expiryDate) {
    return a.expiryDate < b.expiryDate ? -1 : 1;
  }
  const recA = a.receivedDate ?? a.manufactureDate;
  const recB = b.receivedDate ?? b.manufactureDate;
  if (recA !== recB) {
    return recA < recB ? -1 : 1;
  }
  return a.batchNumber.localeCompare(b.batchNumber);
}

export function getSellableBatchesFEFO(
  batches: InventoryBatch[],
  skuOrVariant: { sku?: string; variantId?: string },
  refDate?: string
): InventoryBatch[] {
  return batches
    .filter((b) => {
      const match = skuOrVariant.variantId
        ? b.variantId === skuOrVariant.variantId
        : skuOrVariant.sku
          ? b.sku === skuOrVariant.sku
          : false;
      return match && isBatchSellable(b, refDate);
    })
    .sort(compareBatchesFEFO);
}

export function getSellableStockForVariant(
  batches: InventoryBatch[],
  variantId: string,
  refDate?: string
): number {
  return getSellableBatchesFEFO(batches, { variantId }, refDate).reduce((sum, b) => sum + b.qtyAvailable, 0);
}

export interface NewBatchValidationInput {
  batchNumber: string;
  sku: string;
  productId: string;
  variantId: string;
  productName: string;
  variantLabel: string;
  receivedDate: string;
  expiryDate: string;
  qtyInitial: number;
  unitCost: number;
  supplierRef: string;
  reorderThreshold?: number;
}

export function validateNewBatch(
  input: NewBatchValidationInput,
  existingBatches: InventoryBatch[],
  refDate?: string
): { valid: boolean; error?: string } {
  const bn = input.batchNumber.trim().toUpperCase();
  if (!bn || bn.length < 3) {
    return { valid: false, error: 'Nomor batch wajib diisi (minimal 3 karakter).' };
  }
  if (existingBatches.some((b) => b.batchNumber.toUpperCase() === bn)) {
    return { valid: false, error: `Nomor batch "${bn}" sudah terdaftar. Gunakan nomor batch unik.` };
  }
  if (!input.receivedDate || !isValidIsoDate(input.receivedDate)) {
    return { valid: false, error: 'Tanggal barang masuk tidak valid (format YYYY-MM-DD).' };
  }
  if (!input.expiryDate || !isValidIsoDate(input.expiryDate)) {
    return { valid: false, error: 'Tanggal kedaluwarsa wajib diisi dan valid (format YYYY-MM-DD).' };
  }
  if (input.expiryDate <= input.receivedDate) {
    return {
      valid: false,
      error: 'Tanggal kedaluwarsa harus lebih lambat dari tanggal barang masuk.',
    };
  }
  if (isBatchExpired(input.expiryDate, refDate)) {
    return {
      valid: false,
      error: 'Batch yang sudah melewati tanggal kedaluwarsa tidak boleh dimasukkan sebagai stok layak jual.',
    };
  }
  if (!Number.isInteger(input.qtyInitial) || input.qtyInitial <= 0) {
    return { valid: false, error: 'Jumlah barang masuk harus bilangan bulat positif (> 0).' };
  }
  if (!input.supplierRef.trim()) {
    return { valid: false, error: 'Nama / kode supplier wajib diisi.' };
  }
  return { valid: true };
}

export interface FefoAllocationRequest {
  productId: string;
  variantId: string;
  sku: string;
  productName: string;
  variantLabel: string;
  qty: number;
}

export interface FefoAllocationResult {
  ok: boolean;
  error?: string;
  updatedBatches: InventoryBatch[];
  allocations: BatchAllocationRecord[];
  movements: StockMovement[];
}

/**
 * Atomic FEFO Stock Allocation:
 * - Pre-validates all items & prevents overselling, expired allocation, or duplicate idempotency keys.
 * - Deducts sequentially from earliest-expiring sellable batch, spilling to next batches automatically.
 * - Never mutates caller arrays; returns fresh cloned updatedBatches + granular movement logs.
 */
export function allocateStockFEFO(params: {
  batches: InventoryBatch[];
  requests: FefoAllocationRequest[];
  orderId: string;
  actor: string;
  refDate?: string;
  idempotencyKey?: string;
  processedKeys?: Set<string>;
  reasonPrefix?: string;
}): FefoAllocationResult {
  const { batches, requests, orderId, actor, refDate, idempotencyKey, processedKeys, reasonPrefix } = params;

  if (idempotencyKey && processedKeys?.has(idempotencyKey)) {
    return {
      ok: false,
      error: `Transaksi duplikat terdeteksi (${idempotencyKey}). Pengurangan stok ganda diblokir otomatis.`,
      updatedBatches: batches,
      allocations: [],
      movements: [],
    };
  }

  if (requests.length === 0) {
    return {
      ok: false,
      error: 'Daftar item pesanan kosong.',
      updatedBatches: batches,
      allocations: [],
      movements: [],
    };
  }

  // Merge duplicate variantId lines so combined demand is validated atomically
  const merged = new Map<string, FefoAllocationRequest>();
  for (const r of requests) {
    if (!Number.isInteger(r.qty) || r.qty <= 0) {
      return {
        ok: false,
        error: `Jumlah pesanan untuk ${r.productName} harus > 0.`,
        updatedBatches: batches,
        allocations: [],
        movements: [],
      };
    }
    const prev = merged.get(r.variantId);
    if (prev) prev.qty += r.qty;
    else merged.set(r.variantId, { ...r });
  }

  // Clone batches & enforce expired auto-block before allocation
  const working: InventoryBatch[] = batches.map((b) => {
    if (isBatchExpired(b.expiryDate, refDate) && !b.blockedForSale) {
      return {
        ...b,
        qtyQuarantine: b.qtyQuarantine + b.qtyAvailable,
        qtyAvailable: 0,
        blockedForSale: true,
      };
    }
    return { ...b };
  });

  // Pre-validate EVERY requested item has sufficient non-expired sellable FEFO stock
  for (const req of merged.values()) {
    const avail = getSellableStockForVariant(working, req.variantId, refDate);
    if (avail < req.qty) {
      return {
        ok: false,
        error:
          avail === 0
            ? `Stok layak jual (FEFO non-kedaluwarsa) untuk ${req.productName} (${req.variantLabel}) sedang habis.`
            : `Stok layak jual ${req.productName} (${req.variantLabel}) tidak mencukupi (diminta ${req.qty}, tersedia ${avail} unit).`,
        updatedBatches: batches,
        allocations: [],
        movements: [],
      };
    }
  }

  const allocations: BatchAllocationRecord[] = [];
  const movements: StockMovement[] = [];
  const ts = nowTimestampID();

  // Deduct atomically following STRICT FEFO order (expiryDate ASC)
  for (const req of merged.values()) {
    let remaining = req.qty;
    const candidates = working
      .filter((b) => b.variantId === req.variantId && isBatchSellable(b, refDate))
      .sort(compareBatchesFEFO);

    for (const batch of candidates) {
      if (remaining <= 0) break;
      const take = Math.min(batch.qtyAvailable, remaining);
      if (take <= 0) continue;

      batch.qtyAvailable -= take;
      batch.qtyReserved += take;
      remaining -= take;

      allocations.push({
        batchId: batch.id,
        batchNumber: batch.batchNumber,
        sku: batch.sku,
        productId: batch.productId,
        variantId: batch.variantId,
        productName: batch.productName,
        variantLabel: batch.variantLabel,
        receivedDate: batch.receivedDate ?? batch.manufactureDate,
        expiryDate: batch.expiryDate,
        qty: take,
      });

      movements.push({
        id: `mv-fefo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: ts,
        batchNumber: batch.batchNumber,
        sku: batch.sku,
        productName: batch.productName,
        receivedDate: batch.receivedDate ?? batch.manufactureDate,
        expiryDate: batch.expiryDate,
        type: 'OUT_FEFO',
        qtyDelta: -take,
        remainingBatchQty: batch.qtyAvailable,
        orderId,
        actor,
        reason: `${reasonPrefix ?? 'Alokasi otomatis FEFO'} #${orderId} (Exp ${batch.expiryDate})`,
      });
    }

    if (remaining > 0) {
      // Defensive guard: never allow partial allocation
      return {
        ok: false,
        error: `Konflik alokasi FEFO pada ${req.productName}. Transaksi dibatalkan secara atomik.`,
        updatedBatches: batches,
        allocations: [],
        movements: [],
      };
    }
  }

  if (idempotencyKey && processedKeys) {
    processedKeys.add(idempotencyKey);
  }

  return {
    ok: true,
    updatedBatches: working,
    allocations,
    movements,
  };
}

/**
 * Cancel Order -> Automatically restore allocated quantities back to their EXACT originating batches
 * (unless the batch has since expired, in which case route safely to quarantine).
 */
export function cancelOrderRestoreFEFO(params: {
  batches: InventoryBatch[];
  allocations: BatchAllocationRecord[];
  orderId: string;
  actor: string;
  refDate?: string;
}): { updatedBatches: InventoryBatch[]; movements: StockMovement[] } {
  const { batches, allocations, orderId, actor, refDate } = params;
  const working = batches.map((b) => ({ ...b }));
  const movements: StockMovement[] = [];
  const ts = nowTimestampID();

  for (const alloc of allocations) {
    const target = working.find((b) => b.id === alloc.batchId || b.batchNumber === alloc.batchNumber);
    if (!target) continue;
    const expiredNow = isBatchExpired(target.expiryDate, refDate);
    target.qtyReserved = Math.max(0, target.qtyReserved - alloc.qty);
    if (expiredNow) {
      target.qtyQuarantine += alloc.qty;
      target.blockedForSale = true;
    } else {
      target.qtyAvailable += alloc.qty;
      target.blockedForSale = false;
    }

    movements.push({
      id: `mv-can-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: ts,
      batchNumber: target.batchNumber,
      sku: target.sku,
      productName: target.productName,
      receivedDate: target.receivedDate ?? target.manufactureDate,
      expiryDate: target.expiryDate,
      type: expiredNow ? 'QUARANTINE' : 'RETURN_CANCEL',
      qtyDelta: expiredNow ? 0 : alloc.qty,
      remainingBatchQty: target.qtyAvailable,
      orderId,
      actor,
      reason: expiredNow
        ? `Pembatalan #${orderId} — batch asal ${target.batchNumber} sudah kedaluwarsa, masuk karantina`
        : `Pembatalan #${orderId} — pengembalian otomatis ke batch asal ${target.batchNumber}`,
    });
  }

  return { updatedBatches: working, movements };
}

/**
 * Return Inspection Gate (Section 11.E):
 * Returned goods NEVER go directly to sellable stock without Admin inspection
 * verifying physical condition, expiryDate > today, and original batch traceability.
 */
export function inspectReturnedOrderFEFO(params: {
  batches: InventoryBatch[];
  allocations: BatchAllocationRecord[];
  orderId: string;
  actor: string;
  sellableApproved: boolean;
  inspectionNote: string;
  refDate?: string;
}): { updatedBatches: InventoryBatch[]; movements: StockMovement[] } {
  const { batches, allocations, orderId, actor, sellableApproved, inspectionNote, refDate } = params;
  const working = batches.map((b) => ({ ...b }));
  const movements: StockMovement[] = [];
  const ts = nowTimestampID();

  for (const alloc of allocations) {
    const target = working.find((b) => b.id === alloc.batchId || b.batchNumber === alloc.batchNumber);
    if (!target) continue;
    const expiredNow = isBatchExpired(target.expiryDate, refDate);
    const canRestock = sellableApproved && !expiredNow && !target.blockedForSale;

    if (canRestock) {
      target.qtyAvailable += alloc.qty;
    } else {
      target.qtyQuarantine += alloc.qty;
    }

    movements.push({
      id: `mv-ret-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: ts,
      batchNumber: target.batchNumber,
      sku: target.sku,
      productName: target.productName,
      receivedDate: target.receivedDate ?? target.manufactureDate,
      expiryDate: target.expiryDate,
      type: canRestock ? 'RETURN_RESTOCK' : 'QUARANTINE',
      qtyDelta: canRestock ? alloc.qty : 0,
      remainingBatchQty: target.qtyAvailable,
      orderId,
      actor,
      reason: canRestock
        ? `Retur #${orderId} lolos inspeksi QC & belum kedaluwarsa → kembali ke batch ${target.batchNumber} (${inspectionNote})`
        : `Retur #${orderId} ditahan di karantina (${expiredNow ? 'kedaluwarsa' : inspectionNote})`,
    });
  }

  return { updatedBatches: working, movements };
}

/**
 * Automatically hydrate complete FEFO batch records for ALL product variants in catalog,
 * preserving every custom seed batch (including near-expiry, expired-quarantined, and
 * out-of-arrival-order expiry batches that prove FEFO overrides FIFO).
 */
export function ensureCompleteFefoBatches(
  products: Product[],
  seedBatches: InventoryBatch[],
  refDate?: string
): InventoryBatch[] {
  const result: InventoryBatch[] = seedBatches.map((b) => {
    const expired = isBatchExpired(b.expiryDate, refDate);
    return {
      ...b,
      receivedDate: b.receivedDate ?? b.manufactureDate,
      qtyInitial: b.qtyInitial ?? b.qtyAvailable + b.qtyReserved + b.qtyQuarantine + b.qtyDamaged,
      blockedForSale: expired ? true : b.blockedForSale,
      qtyQuarantine: expired && !b.blockedForSale ? b.qtyQuarantine + b.qtyAvailable : b.qtyQuarantine,
      qtyAvailable: expired ? 0 : b.qtyAvailable,
    };
  });

  const existingByVariant = new Set(result.map((b) => b.variantId));

  let seq = 100;
  for (const prod of products) {
    for (let vi = 0; vi < prod.variants.length; vi++) {
      const v = prod.variants[vi];
      if (existingByVariant.has(v.id)) continue;

      seq++;
      const total = Math.max(8, v.stockAvailable);
      // Create 2 distinct FEFO batches for primary variants so Admin can see automatic FEFO ordering across catalog
      if (vi === 0 && total >= 16) {
        const earlyQty = Math.round(total * 0.4);
        const laterQty = total - earlyQty;
        const earlyMonth = String(((seq % 6) + 3)).padStart(2, '0'); // Mar–Aug 2027
        const laterMonth = String(((seq % 5) + 4)).padStart(2, '0'); // Apr–Aug 2028
        // Deliberately make Batch #2 arrive LATER (2026-11) yet expire EARLIER (2027) for key SKUs to showcase pure FEFO!
        result.push({
          id: `bat-auto-${v.id}-a`,
          batchNumber: `B26-${seq}A`,
          sku: v.sku,
          productId: prod.id,
          variantId: v.id,
          productName: prod.name,
          variantLabel: v.label,
          manufactureDate: '2026-08-10',
          receivedDate: '2026-09-05',
          expiryDate: `2028-${laterMonth}-20`,
          qtyInitial: laterQty + 4,
          qtyAvailable: laterQty,
          qtyReserved: Math.min(2, v.stockReserved),
          qtyDamaged: 0,
          qtyQuarantine: 0,
          unitCost: v.cogs,
          reorderThreshold: 12,
          supplierRef: prod.storeLine === 'skincare' ? 'SUP-NAT-01' : 'SUP-KOS-04',
          blockedForSale: false,
        });
        result.push({
          id: `bat-auto-${v.id}-b`,
          batchNumber: `B26-${seq}B`,
          sku: v.sku,
          productId: prod.id,
          variantId: v.id,
          productName: prod.name,
          variantLabel: v.label,
          manufactureDate: '2026-05-12',
          receivedDate: '2026-11-02',
          expiryDate: `2027-${earlyMonth}-18`,
          qtyInitial: earlyQty + 2,
          qtyAvailable: earlyQty,
          qtyReserved: Math.max(0, v.stockReserved - 2),
          qtyDamaged: 0,
          qtyQuarantine: 0,
          unitCost: v.cogs,
          reorderThreshold: 12,
          supplierRef: prod.storeLine === 'skincare' ? 'SUP-NAT-01' : 'SUP-KOS-04',
          blockedForSale: false,
        });
      } else {
        const expMonth = String(((seq % 9) + 3)).padStart(2, '0');
        result.push({
          id: `bat-auto-${v.id}`,
          batchNumber: `B26-${seq}M`,
          sku: v.sku,
          productId: prod.id,
          variantId: v.id,
          productName: prod.name,
          variantLabel: v.label,
          manufactureDate: '2026-09-15',
          receivedDate: '2026-10-08',
          expiryDate: `2028-${expMonth}-25`,
          qtyInitial: total + v.stockReserved,
          qtyAvailable: total,
          qtyReserved: v.stockReserved,
          qtyDamaged: 0,
          qtyQuarantine: 0,
          unitCost: v.cogs,
          reorderThreshold: 10,
          supplierRef: prod.storeLine === 'skincare' ? 'SUP-NAT-02' : 'SUP-LIP-02',
          blockedForSale: false,
        });
      }
    }
  }

  return result.sort(compareBatchesFEFO);
}

/**
 * Reconcile Product Variant stock & Bundle stock strictly from live FEFO non-expired batches.
 * Ensures 0 mismatch between total product stock and sum of its sellable FEFO batches!
 */
export function syncCatalogFromBatches(
  products: Product[],
  batches: InventoryBatch[],
  bundles: SkincareSet[],
  refDate?: string
): { products: Product[]; bundles: SkincareSet[] } {
  const syncedProducts = products.map((p) => ({
    ...p,
    variants: p.variants.map((v) => {
      const variantBatches = batches.filter((b) => b.variantId === v.id);
      if (variantBatches.length === 0) return v;
      const avail = variantBatches
        .filter((b) => isBatchSellable(b, refDate))
        .reduce((s, b) => s + b.qtyAvailable, 0);
      const reserved = variantBatches.reduce((s, b) => s + b.qtyReserved, 0);
      return { ...v, stockAvailable: avail, stockReserved: reserved };
    }),
  }));

  const syncedBundles = bundles.map((bundle) => {
    const componentStocks = bundle.productIds.map((pid) => {
      const p = syncedProducts.find((x) => x.id === pid);
      if (!p) return 0;
      const primaryVar = p.variants.find((v) => v.active && v.stockAvailable > 0) ?? p.variants[0];
      return primaryVar?.stockAvailable ?? 0;
    });
    const maxBundleQty = componentStocks.length > 0 ? Math.min(...componentStocks) : 0;
    return {
      ...bundle,
      stock: Math.min(bundle.stock > 0 ? bundle.stock : maxBundleQty, maxBundleQty),
    };
  });

  return { products: syncedProducts, bundles: syncedBundles };
}
