import type { FloorZone, Location, Order, Product, StaffUser, Tenant } from "./types";
import { createAuthorizedOrder } from "./orders";

export const tenants: Tenant[] = [
  {
    id: "tenant-green-valley",
    name: "Green Valley Market",
    slug: "green-valley",
    domain: "greenvalley.example.com",
    modules: ["grocery", "general-retail"],
    stripeAccountId: "acct_mock_green_valley",
    theme: {
      name: "Premium Utility",
      logoMark: "GV",
      primary: "#17483f",
      accent: "#f0b44c",
      background: "#fbfaf7",
      text: "#16211f",
      radius: 8
    }
  }
];

export const locations: Location[] = [
  {
    id: "loc-main",
    tenantId: "tenant-green-valley",
    name: "Main Street",
    address: "1812 Main Street, Vancouver, WA",
    pickupWindows: ["Today 3:00 PM - 4:00 PM", "Today 4:00 PM - 5:00 PM", "Tomorrow 9:00 AM - 10:00 AM"]
  }
];

export const floorZones: FloorZone[] = [
  { id: "zone-produce", tenantId: "tenant-green-valley", label: "Fresh Produce", aisle: "A1", x: 8, y: 12, width: 26, height: 28 },
  { id: "zone-pantry", tenantId: "tenant-green-valley", label: "Pantry Staples", aisle: "B4", x: 42, y: 12, width: 20, height: 62 },
  { id: "zone-home", tenantId: "tenant-green-valley", label: "Home Goods", aisle: "C2", x: 70, y: 22, width: 20, height: 42 },
  { id: "zone-register", tenantId: "tenant-green-valley", label: "Pickup Counter", aisle: "Front", x: 12, y: 78, width: 76, height: 12 }
];

export const products: Product[] = [
  {
    id: "prod-apples",
    tenantId: "tenant-green-valley",
    name: "Honeycrisp Apples",
    description: "Crisp Washington apples selected for pickup freshness.",
    priceCents: 399,
    category: "Produce",
    module: "grocery",
    image: "https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?auto=format&fit=crop&w=900&q=80",
    dietaryTags: ["vegan", "gluten-free"],
    attributes: { freshness: "Staff checks bruising during pick", unit: "3 lb bag" },
    barcode: "000111222333",
    floorZoneId: "zone-produce",
    stockMode: "threshold",
    stockOnHand: 8,
    lowStockThreshold: 5,
    recentlyVerifiedAt: "2026-05-18T15:20:00.000Z",
    allowSubstitutions: true
  },
  {
    id: "prod-oat-milk",
    tenantId: "tenant-green-valley",
    name: "Barista Oat Milk",
    description: "Shelf-stable oat milk that foams well for coffee.",
    priceCents: 549,
    category: "Dairy Alternatives",
    module: "grocery",
    image: "https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=900&q=80",
    dietaryTags: ["vegan", "dairy-free"],
    attributes: { size: "32 fl oz", substitutionGroup: "oat milk" },
    barcode: "000444555666",
    floorZoneId: "zone-pantry",
    stockMode: "exact",
    stockOnHand: 3,
    lowStockThreshold: 4,
    recentlyVerifiedAt: "2026-05-18T16:10:00.000Z",
    allowSubstitutions: true
  },
  {
    id: "prod-cast-iron",
    tenantId: "tenant-green-valley",
    name: "10 in Cast Iron Skillet",
    description: "Pre-seasoned skillet for stove, oven, grill, and camp cooking.",
    priceCents: 3299,
    category: "Kitchen",
    module: "general-retail",
    image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=900&q=80",
    dietaryTags: [],
    attributes: { warranty: "1 year", material: "Cast iron" },
    barcode: "000777888999",
    floorZoneId: "zone-home",
    stockMode: "exact",
    stockOnHand: 12,
    lowStockThreshold: 2,
    recentlyVerifiedAt: "2026-05-18T14:45:00.000Z",
    allowSubstitutions: false
  },
  {
    id: "prod-sourdough",
    tenantId: "tenant-green-valley",
    name: "Daily Sourdough Loaf",
    description: "Baked this morning. Staff confirms availability before final capture.",
    priceCents: 699,
    category: "Bakery",
    module: "grocery",
    image: "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=900&q=80",
    dietaryTags: ["vegetarian"],
    attributes: { freshness: "Baked daily", allergens: "wheat" },
    floorZoneId: "zone-produce",
    stockMode: "status",
    stockStatus: "call-to-confirm",
    recentlyVerifiedAt: "2026-05-18T11:30:00.000Z",
    allowSubstitutions: true
  }
];

export const staffUsers: StaffUser[] = [
  { id: "staff-owner", tenantId: "tenant-green-valley", email: "owner@greenvalley.example", name: "Maya Owner", role: "store-admin" },
  { id: "staff-cashier", tenantId: "tenant-green-valley", email: "cashier@greenvalley.example", name: "Jules Cashier", role: "cashier" },
  { id: "staff-stocker", tenantId: "tenant-green-valley", email: "stock@greenvalley.example", name: "Ren Stocker", role: "stocker" }
];

export const orders: Order[] = [
  createAuthorizedOrder({
    tenantId: "tenant-green-valley",
    locationId: "loc-main",
    pickupWindow: "Today 4:00 PM - 5:00 PM",
    customerEmail: "sam@example.com",
    cart: [
      { productId: "prod-apples", quantity: 1, substitution: "allow-similar" },
      { productId: "prod-oat-milk", quantity: 2, substitution: "contact-me" }
    ],
    products
  })
];
