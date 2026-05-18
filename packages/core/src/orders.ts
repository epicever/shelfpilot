import type { CartItem, Order, OrderLine, Product, Receipt } from "./types";
import { isPurchasable } from "./stock";

export const TAX_RATE = 0.0725;

export function formatMoney(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(cents / 100);
}

export function buildOrderLines(cart: CartItem[], products: Product[]): OrderLine[] {
  return cart.map((item) => {
    const product = products.find((candidate) => candidate.id === item.productId);
    if (!product) throw new Error(`Unknown product ${item.productId}`);
    if (!isPurchasable(product)) throw new Error(`${product.name} is currently out of stock`);
    return {
      productId: product.id,
      name: product.name,
      quantity: item.quantity,
      unitPriceCents: product.priceCents,
      substitution: item.substitution
    };
  });
}

export function calculateTotals(lines: OrderLine[]): Pick<Order, "subtotalCents" | "taxCents" | "totalCents"> {
  const subtotalCents = lines.reduce(
    (sum, line) => sum + line.unitPriceCents * line.quantity,
    0
  );
  const taxCents = Math.round(subtotalCents * TAX_RATE);
  return {
    subtotalCents,
    taxCents,
    totalCents: subtotalCents + taxCents
  };
}

export function createAuthorizedOrder(input: {
  tenantId: string;
  locationId: string;
  pickupWindow: string;
  customerEmail?: string;
  cart: CartItem[];
  products: Product[];
}): Order {
  const lines = buildOrderLines(input.cart, input.products);
  const totals = calculateTotals(lines);

  return {
    id: crypto.randomUUID(),
    tenantId: input.tenantId,
    locationId: input.locationId,
    status: "authorized",
    customerEmail: input.customerEmail,
    pickupWindow: input.pickupWindow,
    lines,
    ...totals,
    stripePaymentIntentId: `pi_mock_${crypto.randomUUID()}`,
    createdAt: new Date().toISOString()
  };
}

export function resolvePickedOrder(order: Order, picked: Record<string, number>): Order {
  const lines = order.lines.map((line) => ({
    ...line,
    pickedQuantity: picked[line.productId] ?? line.quantity
  }));
  const totals = calculateTotals(
    lines
      .filter((line) => (line.pickedQuantity ?? 0) > 0)
      .map((line) => ({ ...line, quantity: line.pickedQuantity ?? line.quantity }))
  );

  return {
    ...order,
    lines,
    status: "ready",
    ...totals
  };
}

export function createReceipt(order: Order, tenantName: string): Receipt {
  return {
    id: `rcpt_${order.id}`,
    orderId: order.id,
    tenantName,
    lines: order.lines,
    subtotalCents: order.subtotalCents,
    taxCents: order.taxCents,
    totalCents: order.totalCents,
    paymentLabel: order.stripePaymentIntentId.startsWith("pi_mock_")
      ? "Stripe authorization"
      : "Stripe",
    createdAt: new Date().toISOString()
  };
}

export function receiptText(receipt: Receipt): string {
  const rows = receipt.lines
    .map((line) => `${line.quantity} x ${line.name} ${formatMoney(line.unitPriceCents * line.quantity)}`)
    .join("\n");

  return [
    receipt.tenantName,
    "Pickup Receipt",
    `Receipt: ${receipt.id}`,
    "",
    rows,
    "",
    `Subtotal ${formatMoney(receipt.subtotalCents)}`,
    `Tax ${formatMoney(receipt.taxCents)}`,
    `Total ${formatMoney(receipt.totalCents)}`,
    receipt.paymentLabel
  ].join("\n");
}

