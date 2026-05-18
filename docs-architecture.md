# ShelfPilot Architecture Notes

## Deployment Model

- Storefront builds to static files and can be published to GitHub Pages or Cloudflare Pages.
- Cloudflare Workers own runtime APIs, tenant isolation, payment intent creation, Stripe Terminal connection tokens, receipt dispatch, and inventory sync.
- D1 is the relational source of truth, R2 stores images/floor plans/brand assets, and Queues handle receipt/email/order events off the critical path.

## Stripe Boundaries

- Stripe Connect is represented by `stripeAccountId` on each tenant.
- Online orders follow authorize-then-confirm. Staff picking may reduce or substitute lines before capture.
- Mobile in-person checkout requests a short-lived Terminal connection token from the Worker. No Stripe secret is used in static or mobile code.

## Tenant And Module Model

- Core entities are tenant-neutral: products, orders, inventory, locations, floor zones, staff, receipts, audit logs.
- Grocery and general retail behavior is expressed as module metadata and product attributes so future verticals can be added without forking the platform.

## Production Follow-Ups

- Replace seed data with D1 repositories and migrations.
- Replace mock Stripe IDs with Stripe SDK calls in the Worker.
- Add magic-link email provider integration and signed staff/customer sessions.
- Add persistent mobile offline storage and background sync retries.
- Add real image upload to R2 and CSV import/export workflows.
