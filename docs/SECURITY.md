# Security and readiness checklist

## Implemented controls
- Strict Zod input with unknown-key rejection, quantity bounds and required consent; bounded 16 KiB request body; same-origin JSON submissions; basic honeypot.
- Server reads active catalog and approved variants, ignores no client-provided price (rejects such fields); all currency values in integer cents. Unknown delivery/tax represented by null.
- Unique quotation reference and idempotency key enforced using MongoDB indexes; request hash detects attempts to reuse a key with a changed payload.
- PDF exact snapshot persisted before emails; emails use that same buffer. HMAC token incorporates reference, idempotency key and expiry (15 minutes); no unauthenticated listing or retrieval. PDF and API responses are no-store.
- Private server-only database URI, SES credentials via SDK role chain, Secrets Manager integration. No banking credentials requested.
- Rate limiting: MongoDB atomic increments per 10-minute window (15 requests); default shared bucket avoids trusting spoofable headers, can be adjusted after verified trusted-proxy setup. Demo rate limits are local-memory only.
- React text rendering, strict schema to resist injection, basic CSP, no framing, nosniff and referrer controls. CSP requires inline script for Next hydration and should be hardened with nonce strategy during review.
- TTL retention of database quotations, logs and rate-limit records. Demo records expire on later demo activity and are excluded from Git.
- Business contact, terms, gift concept and payment instructions need owner review. Official QR authorization is a private configuration field, not an unauthenticated upload endpoint.

## Before production
- Complete functional testing with an actual MongoDB staging cluster (including indexes, concurrent duplicate requests/sequence generation, TTL, backup/restore and failure modes) and AWS SES sandbox/production. Test Amplify SSR build and artifact limits.
- Verify IAM role permissions, secrets rotation, public domain, production origin configuration, verified sender and recipients, official packaging/logo and actual product/variant data. Review privacy, retention, tax/delivery details and consumer terms with the owner.
- Set upstream WAF, bot mitigation, proxy-header security, monitoring and alerting. The built-in rate limiter is not a substitute for managed abuse protection. Test cache behavior to ensure quote responses/tokens never leak to shared caches or log aggregation. Redact query strings at infrastructure logging where possible.
- Review email failure recovery, handling of pending notifications after process interruption, potential provider duplicate delivery, lead reconciliation and backup deletion. Implement an authenticated worker/retry mechanism in a future iteration if required.
- Conduct independent security/accessibility review and performance measurements (Lighthouse), test on real handsets, review dependency advisories and pin lockfile. No production penetration testing or cloud cost verification was performed.
- PDF supports multiple pages; typical two-item demo validated. Production product names and variant sizes should remain concise. Validate lengthy combinations in staging.
