import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Barcode, Boxes, Building2, CreditCard, Map, ReceiptText, ShieldCheck, Truck } from "lucide-react";
import {
  can,
  createReceipt,
  floorZones,
  formatMoney,
  getCustomerStockStatus,
  orders,
  products,
  receiptText,
  staffUsers,
  stockStatusLabel,
  tenants,
  type Product,
  type Role
} from "@retail/core";
import "./styles.css";

const tenant = tenants[0];

function App() {
  const [role, setRole] = useState<Role>("store-admin");
  const [selectedProduct, setSelectedProduct] = useState(products[0]);
  const activeOrder = orders[0];
  const receipt = createReceipt(activeOrder, tenant.name);
  const lowStock = products.filter((product) => ["limited", "call-to-confirm"].includes(getCustomerStockStatus(product)));
  const pickPath = useMemo(() => {
    return [...activeOrder.lines].sort((a, b) => {
      const productA = products.find((product) => product.id === a.productId)!;
      const productB = products.find((product) => product.id === b.productId)!;
      return productA.floorZoneId.localeCompare(productB.floorZoneId);
    });
  }, [activeOrder.lines]);

  return (
    <main className="admin-shell">
      <aside className="sidebar">
        <div className="platform-mark">RP</div>
        <strong>Retail Platform</strong>
        <button className="nav-active"><Building2 size={18} /> Tenant setup</button>
        <button><Boxes size={18} /> Inventory</button>
        <button><Truck size={18} /> Pickup orders</button>
        <button><CreditCard size={18} /> Payments</button>
        <button><Map size={18} /> Floor plan</button>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <h1>{tenant.name}</h1>
            <p>Hybrid GitHub Pages / Cloudflare deployment kit with Stripe Connect account {tenant.stripeAccountId}.</p>
          </div>
          <label>
            Simulated role
            <select value={role} onChange={(event) => setRole(event.target.value as Role)}>
              <option value="platform-owner">Platform owner</option>
              <option value="store-admin">Store admin</option>
              <option value="manager">Manager</option>
              <option value="cashier">Cashier</option>
              <option value="stocker">Stocker</option>
            </select>
          </label>
        </header>

        <section className="status-grid">
          <Metric icon={<ShieldCheck />} label="Enabled modules" value={tenant.modules.join(" + ")} />
          <Metric icon={<Boxes />} label="Low-confidence stock" value={`${lowStock.length} items`} />
          <Metric icon={<ReceiptText />} label="Authorized pickup" value={formatMoney(activeOrder.totalCents)} />
          <Metric icon={<Barcode />} label="Barcode coverage" value={`${products.filter((product) => product.barcode).length}/${products.length}`} />
        </section>

        <section className="split">
          <div className="panel">
            <div className="panel-heading">
              <h2>Inventory control</h2>
              <button disabled={!can(role, "inventory:write")}>Sync queued edits</button>
            </div>
            <div className="inventory-table">
              {products.map((product) => (
                <button className={selectedProduct.id === product.id ? "row selected" : "row"} key={product.id} onClick={() => setSelectedProduct(product)}>
                  <span>
                    <strong>{product.name}</strong>
                    <small>{product.category} / {product.module}</small>
                  </span>
                  <StockPill product={product} />
                  <span>{product.stockMode === "status" ? "status" : `${product.stockOnHand ?? 0} on hand`}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="panel product-editor">
            <h2>{selectedProduct.name}</h2>
            <p>{selectedProduct.description}</p>
            <div className="form-grid">
              <label>Barcode <input value={selectedProduct.barcode ?? "Needs pairing"} readOnly /></label>
              <label>Floor zone <input value={floorZones.find((zone) => zone.id === selectedProduct.floorZoneId)?.label} readOnly /></label>
              <label>Price <input value={formatMoney(selectedProduct.priceCents)} readOnly /></label>
              <label>Verified <input value={new Date(selectedProduct.recentlyVerifiedAt).toLocaleString()} readOnly /></label>
            </div>
            <div className="action-row">
              <button disabled={!can(role, "catalog:write")}><Barcode size={16} /> Pair barcode</button>
              <button disabled={!can(role, "catalog:write")}>Edit catalog info</button>
              <button disabled={!can(role, "inventory:write")}>Cycle count</button>
            </div>
          </div>
        </section>

        <section className="split">
          <div className="panel">
            <h2>Pickup fulfillment</h2>
            <p>Pick path sorted by floor-plan zones to reduce walking and missing-item drift.</p>
            {pickPath.map((line) => {
              const product = products.find((candidate) => candidate.id === line.productId)!;
              const zone = floorZones.find((candidate) => candidate.id === product.floorZoneId)!;
              return (
                <div className="pick-line" key={line.productId}>
                  <strong>{line.quantity} x {line.name}</strong>
                  <span>{zone.aisle} / {zone.label}</span>
                  <small>{line.substitution.replaceAll("-", " ")}</small>
                </div>
              );
            })}
          </div>

          <div className="receipt panel">
            <h2>Receipt preview</h2>
            <pre>{receiptText(receipt)}</pre>
            <div className="action-row">
              <button disabled={!can(role, "payments:checkout")}>Email receipt</button>
              <button>Print receipt</button>
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <article className="metric">
      {icon}
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function StockPill({ product }: { product: Product }) {
  const status = getCustomerStockStatus(product);
  return <span className={`stock-pill ${status}`}>{stockStatusLabel(status)}</span>;
}

createRoot(document.getElementById("root")!).render(<App />);

