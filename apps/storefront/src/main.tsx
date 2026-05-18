import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { MapPin, Search, ShoppingBag, Sparkles, UserRoundCheck } from "lucide-react";
import {
  floorZones,
  formatMoney,
  getCustomerStockStatus,
  locations,
  products,
  stockStatusLabel,
  tenants,
  type CartItem,
  type Product,
  type SubstitutionPreference
} from "@retail/core";
import "@retail/ui";
import "./styles.css";

const tenant = tenants[0];
const location = locations[0];

function App() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [pickupWindow, setPickupWindow] = useState(location.pickupWindows[0]);
  const [email, setEmail] = useState("");

  const categories = ["All", ...Array.from(new Set(products.map((product) => product.category)))];
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesFilter = filter === "All" || product.category === filter || product.dietaryTags.includes(filter.toLowerCase());
      const haystack = `${product.name} ${product.description} ${product.category} ${product.dietaryTags.join(" ")}`.toLowerCase();
      return matchesFilter && haystack.includes(query.toLowerCase());
    });
  }, [filter, query]);

  const cartProducts = cart.map((item) => ({
    item,
    product: products.find((product) => product.id === item.productId)!
  }));
  const subtotal = cartProducts.reduce((sum, row) => sum + row.product.priceCents * row.item.quantity, 0);

  function addToCart(product: Product) {
    setCart((items) => {
      const existing = items.find((item) => item.productId === product.id);
      if (existing) {
        return items.map((item) =>
          item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...items, { productId: product.id, quantity: 1, substitution: product.allowSubstitutions ? "allow-similar" : "no-substitute" }];
    });
  }

  function setSubstitution(productId: string, substitution: SubstitutionPreference) {
    setCart((items) => items.map((item) => (item.productId === productId ? { ...item, substitution } : item)));
  }

  return (
    <main>
      <header className="site-header">
        <div className="brand">
          <span>{tenant.theme.logoMark}</span>
          <strong>{tenant.name}</strong>
        </div>
        <nav>
          <a href="#shop">Shop</a>
          <a href="#map">Store map</a>
          <a href="#pickup">Pickup</a>
        </nav>
        <button className="quiet-button"><UserRoundCheck size={18} /> Email login</button>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <h1>Pickup shopping with honest stock and a map to the shelf.</h1>
          <p>
            Order grocery and retail essentials for pickup, approve substitutions before staff pick,
            and see exactly where each product lives in the store.
          </p>
          <div className="search-row">
            <Search size={19} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search oat milk, skillet, gluten-free..." />
          </div>
          <div className="category-row">
            {categories.map((category) => (
              <button className={category === filter ? "active" : ""} onClick={() => setFilter(category)} key={category}>
                {category}
              </button>
            ))}
            <button className={filter === "dairy-free" ? "active" : ""} onClick={() => setFilter("dairy-free")}>Dairy-free</button>
          </div>
        </div>
        <div className="pickup-card">
          <Sparkles size={22} />
          <h2>Authorize now, pay final when your order is picked.</h2>
          <p>Staff can adjust missing items or customer-approved substitutions before Stripe captures the final amount.</p>
          <div className="metric-grid">
            <span><strong>4</strong> live items</span>
            <span><strong>3</strong> pickup windows</span>
            <span><strong>2</strong> modules</span>
          </div>
        </div>
      </section>

      <section id="shop" className="product-grid">
        {filteredProducts.map((product) => (
          <article className="product-card" key={product.id}>
            <img src={product.image} alt="" />
            <div>
              <div className="product-title">
                <h2>{product.name}</h2>
                <strong>{formatMoney(product.priceCents)}</strong>
              </div>
              <p>{product.description}</p>
              <ProductMeta product={product} />
              <button className="primary-button" disabled={getCustomerStockStatus(product) === "out"} onClick={() => addToCart(product)}>
                <ShoppingBag size={18} /> Add for pickup
              </button>
            </div>
          </article>
        ))}
      </section>

      <section id="map" className="floor-plan-section">
        <div>
          <h2>Find it before you arrive.</h2>
          <p>Interactive zones power customer product pages and staff pick paths without unreliable indoor GPS.</p>
        </div>
        <FloorPlan selectedZoneId={filteredProducts[0]?.floorZoneId} />
      </section>

      <aside id="pickup" className="cart-panel">
        <h2>Pickup cart</h2>
        {cartProducts.length === 0 ? <p>Your cart is ready when you are.</p> : null}
        {cartProducts.map(({ item, product }) => (
          <div className="cart-line" key={product.id}>
            <div>
              <strong>{item.quantity} x {product.name}</strong>
              <select value={item.substitution} onChange={(event) => setSubstitution(product.id, event.target.value as SubstitutionPreference)}>
                <option value="allow-similar">Allow similar substitute</option>
                <option value="contact-me">Contact me first</option>
                <option value="no-substitute">No substitute</option>
              </select>
            </div>
            <span>{formatMoney(product.priceCents * item.quantity)}</span>
          </div>
        ))}
        <label>
          Pickup window
          <select value={pickupWindow} onChange={(event) => setPickupWindow(event.target.value)}>
            {location.pickupWindows.map((window) => <option key={window}>{window}</option>)}
          </select>
        </label>
        <label>
          Email for updates
          <input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
        </label>
        <div className="cart-total">
          <span>Estimated subtotal</span>
          <strong>{formatMoney(subtotal)}</strong>
        </div>
        <button className="primary-button checkout-button" disabled={cart.length === 0}>
          Authorize pickup order
        </button>
      </aside>
    </main>
  );
}

function ProductMeta({ product }: { product: Product }) {
  const status = getCustomerStockStatus(product);
  const zone = floorZones.find((candidate) => candidate.id === product.floorZoneId);
  return (
    <div className="meta-row">
      <span className={`status ${status}`}>{stockStatusLabel(status)}</span>
      <span><MapPin size={15} /> {zone?.aisle} {zone?.label}</span>
      <span>Verified {new Date(product.recentlyVerifiedAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span>
      {product.dietaryTags.map((tag) => <span key={tag}>{tag}</span>)}
    </div>
  );
}

function FloorPlan({ selectedZoneId }: { selectedZoneId?: string }) {
  return (
    <div className="floor-plan">
      {floorZones.map((zone) => (
        <div
          className={`floor-zone ${zone.id === selectedZoneId ? "selected" : ""}`}
          key={zone.id}
          style={{ left: `${zone.x}%`, top: `${zone.y}%`, width: `${zone.width}%`, height: `${zone.height}%` }}
        >
          <strong>{zone.aisle}</strong>
          <span>{zone.label}</span>
        </div>
      ))}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);

