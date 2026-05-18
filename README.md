# ShelfPilot

ShelfPilot is a multi-tenant retail pickup SaaS starter that targets static storefront deployments, a Cloudflare Worker API, Stripe Connect-ready payment boundaries, and a React Native companion app for iOS and Android.

## What is implemented

- Shared TypeScript domain model for tenants, catalog, stock, orders, substitutions, floor-plan zones, receipts, and role permissions.
- Static customer storefront with search, dietary/category filters, stock status, substitution choices, pickup authorization flow, and floor-plan product location.
- Store admin/reseller console with onboarding, brand/module setup, inventory actions, order fulfillment, barcode pairing, low-stock/audit views, and receipt preview.
- Cloudflare Worker API with public catalog, order authorization, staff inventory sync, Stripe Connect onboarding placeholder, Terminal token boundary, and webhook signature guard.
- Expo companion app shell for cashier, stocking, barcode pairing, offline inventory queue, and pickup fulfillment.
- Unit tests for pricing, stock visibility, permissions, substitutions, tenant isolation, and offline conflict detection.

## Run locally

```bash
npm install
npm test
npm run build
npm run dev:storefront
npm run dev:admin
```

The static storefront is designed to deploy to GitHub Pages or Cloudflare Pages. The API deploys to Cloudflare Workers and keeps Stripe secrets server-side.
