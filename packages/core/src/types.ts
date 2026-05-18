export type ModuleKey = "grocery" | "general-retail";

export type Role =
  | "platform-owner"
  | "store-admin"
  | "manager"
  | "cashier"
  | "stocker";

export type StockMode = "exact" | "threshold" | "status";
export type StockStatus = "available" | "limited" | "call-to-confirm" | "out";
export type SubstitutionPreference = "allow-similar" | "contact-me" | "no-substitute";
export type OrderStatus = "authorized" | "picking" | "ready" | "captured" | "cancelled";

export interface BrandTheme {
  name: string;
  logoMark: string;
  primary: string;
  accent: string;
  background: string;
  text: string;
  radius: number;
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  domain: string;
  modules: ModuleKey[];
  stripeAccountId: string;
  theme: BrandTheme;
}

export interface Location {
  id: string;
  tenantId: string;
  name: string;
  address: string;
  pickupWindows: string[];
}

export interface FloorZone {
  id: string;
  tenantId: string;
  label: string;
  aisle: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Product {
  id: string;
  tenantId: string;
  name: string;
  description: string;
  priceCents: number;
  category: string;
  module: ModuleKey;
  image: string;
  dietaryTags: string[];
  attributes: Record<string, string>;
  barcode?: string;
  floorZoneId: string;
  stockMode: StockMode;
  stockOnHand?: number;
  lowStockThreshold?: number;
  stockStatus?: StockStatus;
  recentlyVerifiedAt: string;
  allowSubstitutions: boolean;
}

export interface CartItem {
  productId: string;
  quantity: number;
  substitution: SubstitutionPreference;
}

export interface OrderLine {
  productId: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
  substitution: SubstitutionPreference;
  pickedQuantity?: number;
  substitutionProductId?: string;
}

export interface Order {
  id: string;
  tenantId: string;
  locationId: string;
  status: OrderStatus;
  customerEmail?: string;
  pickupWindow: string;
  lines: OrderLine[];
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
  stripePaymentIntentId: string;
  createdAt: string;
}

export interface StaffUser {
  id: string;
  tenantId: string;
  email: string;
  name: string;
  role: Role;
}

export interface OfflineInventoryDraft {
  id: string;
  tenantId: string;
  productId: string;
  previousVersion: number;
  newQuantity?: number;
  newStatus?: StockStatus;
  note: string;
  createdAt: string;
}

export interface InventoryRecord {
  productId: string;
  version: number;
  quantity?: number;
  status?: StockStatus;
  updatedAt: string;
}

export interface Receipt {
  id: string;
  orderId: string;
  tenantName: string;
  lines: OrderLine[];
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
  paymentLabel: string;
  createdAt: string;
}

