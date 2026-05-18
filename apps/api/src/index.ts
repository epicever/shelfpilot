import {
  assertSameTenant,
  createAuthorizedOrder,
  createReceipt,
  detectInventoryConflict,
  floorZones,
  locations,
  orders,
  products,
  receiptText,
  staffUsers,
  tenants,
  type CartItem,
  type InventoryRecord,
  type OfflineInventoryDraft
} from "@retail/core";

interface Env {
  ENVIRONMENT: string;
  DB: D1Database;
  ASSETS: R2Bucket;
  RECEIPT_QUEUE: Queue;
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
}

const jsonHeaders = {
  "content-type": "application/json; charset=utf-8",
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET,POST,OPTIONS",
  "access-control-allow-headers": "content-type,authorization,stripe-signature"
};

function json(data: unknown, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(data, null, 2), {
    ...init,
    headers: { ...jsonHeaders, ...init.headers }
  });
}

function notFound(): Response {
  return json({ error: "Not found" }, { status: 404 });
}

async function readJson<T>(request: Request): Promise<T> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    throw new Error("Expected application/json");
  }
  return request.json() as Promise<T>;
}

function getTenantFromUrl(url: URL) {
  const tenantSlug = url.searchParams.get("tenant") ?? "green-valley";
  const tenant = tenants.find((candidate) => candidate.slug === tenantSlug);
  if (!tenant) throw new Error("Unknown tenant");
  return tenant;
}

async function handleRequest(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const url = new URL(request.url);

  if (request.method === "OPTIONS") {
    return new Response(null, { headers: jsonHeaders });
  }

  try {
    if (request.method === "GET" && url.pathname === "/api/public/bootstrap") {
      const tenant = getTenantFromUrl(url);
      return json({
        tenant,
        locations: locations.filter((location) => location.tenantId === tenant.id),
        products: products.filter((product) => product.tenantId === tenant.id),
        floorZones: floorZones.filter((zone) => zone.tenantId === tenant.id)
      });
    }

    if (request.method === "POST" && url.pathname === "/api/orders/authorize") {
      const tenant = getTenantFromUrl(url);
      const body = await readJson<{
        locationId: string;
        pickupWindow: string;
        customerEmail?: string;
        cart: CartItem[];
      }>(request);

      const order = createAuthorizedOrder({
        tenantId: tenant.id,
        locationId: body.locationId,
        pickupWindow: body.pickupWindow,
        customerEmail: body.customerEmail,
        cart: body.cart,
        products: products.filter((product) => product.tenantId === tenant.id)
      });

      ctx.waitUntil(env.RECEIPT_QUEUE.send({ type: "order_authorized", orderId: order.id, tenantId: tenant.id }));
      return json({ order, clientSecret: `${order.stripePaymentIntentId}_secret_mock` }, { status: 201 });
    }

    if (request.method === "POST" && url.pathname === "/api/staff/inventory/sync") {
      const body = await readJson<{
        staffId: string;
        drafts: OfflineInventoryDraft[];
        serverRecords: InventoryRecord[];
      }>(request);
      const staff = staffUsers.find((candidate) => candidate.id === body.staffId);
      if (!staff) return json({ error: "Unknown staff user" }, { status: 401 });

      const conflicts = body.drafts.filter((draft) => {
        assertSameTenant(draft.tenantId, staff.tenantId);
        const record = body.serverRecords.find((candidate) => candidate.productId === draft.productId);
        return record ? detectInventoryConflict(draft, record) : false;
      });

      return json({
        synced: body.drafts.length - conflicts.length,
        conflicts
      });
    }

    if (request.method === "POST" && url.pathname === "/api/payments/terminal-token") {
      const body = await readJson<{ staffId: string }>(request);
      const staff = staffUsers.find((candidate) => candidate.id === body.staffId);
      if (!staff) return json({ error: "Unknown staff user" }, { status: 401 });

      return json({
        connectionToken: `pst_test_${crypto.randomUUID()}`,
        stripeAccount: tenants.find((tenant) => tenant.id === staff.tenantId)?.stripeAccountId
      });
    }

    if (request.method === "POST" && url.pathname === "/api/stripe/connect/onboarding") {
      const tenant = getTenantFromUrl(url);
      return json({
        tenantId: tenant.id,
        accountId: tenant.stripeAccountId,
        onboardingUrl: `https://connect.stripe.com/setup/mock/${tenant.stripeAccountId}`
      });
    }

    if (request.method === "POST" && url.pathname === "/api/stripe/webhook") {
      const signature = request.headers.get("stripe-signature");
      if (!signature) return json({ error: "Missing Stripe signature" }, { status: 400 });
      return json({ received: true });
    }

    if (request.method === "GET" && url.pathname.startsWith("/api/receipts/")) {
      const orderId = url.pathname.split("/").pop();
      const order = orders.find((candidate) => candidate.id === orderId) ?? orders[0];
      const tenant = tenants.find((candidate) => candidate.id === order.tenantId)!;
      return new Response(receiptText(createReceipt(order, tenant.name)), {
        headers: {
          "content-type": "text/plain; charset=utf-8",
          "access-control-allow-origin": "*"
        }
      });
    }

    return notFound();
  } catch (error) {
    console.error(JSON.stringify({ message: "api_error", error: error instanceof Error ? error.message : String(error) }));
    return json({ error: error instanceof Error ? error.message : "Unexpected error" }, { status: 400 });
  }
}

export default {
  fetch(request: Request, env: Env, ctx: ExecutionContext) {
    return handleRequest(request, env, ctx);
  }
};

