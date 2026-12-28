# MVP V1.1 — test results (2026-12-28)

Environment: Node 24, Next.js 15.5.31 production build served locally in explicit APP_MODE=demo. Actual Playwright Chromium screenshots at 1440×1000 desktop, 820×1180 tablet, 390×844 smartphone. Deployment uses Node 22 or later.

| Test | Result |
|---|---|
| Next.js production build | PASS |
| 9 Node unit tests | PASS — 9/9 |
| GET health / products (demo) | PASS |
| POST valid demo quote; exact PDF download | PASS |
| Duplicate submission returns same quotation reference | PASS |
| Changed payload with reused idempotency key | PASS — 409 |
| Client-side price injection and quantity manipulation | PASS — rejected by validation |
| Cross-origin request | PASS — 403 |
| Missing/tampered PDF token and expiry | PASS |
| Select two products; update 2 × $12 + 1 × $10 = $34 | PASS |
| Browser refresh persists selection | PASS |
| Customer form, valid consent, automatic PDF download | PASS |
| Desktop, tablet, smartphone no horizontal overflow or runtime errors | PASS |
| Mobile menu and floating quote | PASS |
| Both standalone QR codes decode to required non-payment text | PASS |
| Both QR codes embedded in sample PDF decode after rasterization | PASS |
| Sample & API-generated PDF open and contain selected items and customer information | PASS |
| MongoDB Atlas live connection, index behavior, persistence and concurrency | NOT RUN — credentials/staging cluster not provided |
| SES live delivery and failure simulation | NOT RUN — verified identity and AWS credentials not provided |
| Amplify hosting/SSR deployment & custom domain | NOT RUN — account and target not provided |
| Lighthouse audit, real device tests, accessibility audit, penetration test | NOT RUN — launch follow-ups |

The sample PDF is a demonstration only: $34 subtotal, delivery and tax pending, no confirmed payment. It was rendered and visually inspected. Production should not be opened for customers until all pending integration and business approvals pass. Design uses the supplied images and a provisional wordmark.

Reproduce: npm ci; copy .env.example to .env.local; npm test; npm run build; start local demo with matching origin; npm run test:http; npm run test:browser. See README.
