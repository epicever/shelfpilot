import { describe, expect, it } from "vitest";
import {
  assertSameTenant,
  buildOrderLines,
  calculateTotals,
  can,
  createAuthorizedOrder,
  detectInventoryConflict,
  getCustomerStockStatus,
  products,
  resolvePickedOrder,
  type OfflineInventoryDraft
} from "@retail/core";

describe("stock status", () => {
  it("uses honest customer-facing labels for mixed stock modes", () => {
    expect(getCustomerStockStatus(products.find((product) => product.id === "prod-apples")!)).toBe("available");
    expect(getCustomerStockStatus(products.find((product) => product.id === "prod-oat-milk")!)).toBe("limited");
    expect(getCustomerStockStatus(products.find((product) => product.id === "prod-sourdough")!)).toBe("call-to-confirm");
  });
});

describe("orders", () => {
  it("calculates pickup authorization totals before final capture", () => {
    const lines = buildOrderLines(
      [
        { productId: "prod-apples", quantity: 1, substitution: "allow-similar" },
        { productId: "prod-oat-milk", quantity: 2, substitution: "contact-me" }
      ],
      products
    );

    expect(calculateTotals(lines)).toEqual({
      subtotalCents: 1497,
      taxCents: 109,
      totalCents: 1606
    });
  });

  it("recalculates final amount when staff picks fewer units", () => {
    const order = createAuthorizedOrder({
      tenantId: "tenant-green-valley",
      locationId: "loc-main",
      pickupWindow: "Today",
      cart: [{ productId: "prod-oat-milk", quantity: 2, substitution: "contact-me" }],
      products
    });

    const ready = resolvePickedOrder(order, { "prod-oat-milk": 1 });
    expect(ready.status).toBe("ready");
    expect(ready.subtotalCents).toBe(549);
  });
});

describe("permissions and tenant isolation", () => {
  it("limits cashier permissions", () => {
    expect(can("cashier", "payments:checkout")).toBe(true);
    expect(can("cashier", "inventory:write")).toBe(false);
    expect(can("stocker", "inventory:write")).toBe(true);
  });

  it("throws on cross-tenant access", () => {
    expect(() => assertSameTenant("tenant-a", "tenant-b")).toThrow("Tenant isolation");
  });
});

describe("offline inventory sync", () => {
  it("detects conflicts when server version changed while offline", () => {
    const draft: OfflineInventoryDraft = {
      id: "draft-1",
      tenantId: "tenant-green-valley",
      productId: "prod-oat-milk",
      previousVersion: 3,
      newQuantity: 4,
      note: "Back room count",
      createdAt: new Date().toISOString()
    };

    expect(
      detectInventoryConflict(draft, {
        productId: "prod-oat-milk",
        version: 4,
        quantity: 2,
        updatedAt: new Date().toISOString()
      })
    ).toBe(true);
  });
});

