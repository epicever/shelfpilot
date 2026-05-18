import type { InventoryRecord, OfflineInventoryDraft, Product, StockStatus } from "./types";

export function getCustomerStockStatus(product: Product): StockStatus {
  if (product.stockMode === "exact") {
    const quantity = product.stockOnHand ?? 0;
    if (quantity <= 0) return "out";
    if (quantity <= (product.lowStockThreshold ?? 3)) return "limited";
    return "available";
  }

  if (product.stockMode === "threshold") {
    const quantity = product.stockOnHand ?? 0;
    if (quantity <= 0) return "out";
    if (quantity <= (product.lowStockThreshold ?? 4)) return "call-to-confirm";
    return "available";
  }

  return product.stockStatus ?? "call-to-confirm";
}

export function stockStatusLabel(status: StockStatus): string {
  const labels: Record<StockStatus, string> = {
    available: "Available for pickup",
    limited: "Limited stock",
    "call-to-confirm": "Call to confirm",
    out: "Out of stock"
  };
  return labels[status];
}

export function isPurchasable(product: Product): boolean {
  return getCustomerStockStatus(product) !== "out";
}

export function detectInventoryConflict(
  draft: OfflineInventoryDraft,
  serverRecord: InventoryRecord
): boolean {
  return draft.productId === serverRecord.productId && draft.previousVersion !== serverRecord.version;
}

export function applyInventoryDraft(
  draft: OfflineInventoryDraft,
  product: Product,
  currentVersion: number
): Product {
  if (draft.previousVersion !== currentVersion) {
    throw new Error("Inventory conflict: product changed before this offline draft synced");
  }

  return {
    ...product,
    stockOnHand: draft.newQuantity ?? product.stockOnHand,
    stockStatus: draft.newStatus ?? product.stockStatus,
    recentlyVerifiedAt: draft.createdAt
  };
}

