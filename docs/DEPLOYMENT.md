# Deploy to AWS Amplify Hosting (SSR)

This repository follows the existing Amplify Hosting SSR workflow using the Next.js 15 App Router and the `amplify.yml` build specification. The newer Gen 3 adapter has a different setup; use the console's compatible Hosting compute workflow for this repo. No cloud resources were provisioned in this task.

## 1. Create the database and initialize schema

- Create MongoDB Atlas cluster in an appropriate region. Create a scoped app database user with read/write access to the app database, for example `claire_leader`; do not grant cluster-admin privileges.
- Configure network connectivity from SSR compute. Do not assume the server has a stable public IP. Prefer a controlled private/static-egress arrangement if supported by your deployment; otherwise explicitly assess the network risk, use TLS and strong credentials, and follow your organization's security requirements. Never disable TLS.
- Copy the connection URI into a local, untracked `.env.local` for seeding, with `APP_MODE=production`, `QUOTE_TOKEN_SECRET` (at least 32 random bytes encoded as hex), `MONGODB_URI`. Use a setup identity allowed to create indexes.
- Run `npm run seed`. It is non-destructive: creates indexes and two inactive unapproved placeholders only. No demo prices are written as approved prices. Confirm unique indexes on products.slug, quotations.reference/idempotencyKey, and TTL on expiresAt for quotations, email_logs and quote_rate_limits.
- Using Atlas Data Explorer, update each product document with verified values. Set `variants` to an array of objects containing a stable lowercase ID (e.g. owner-approved SKU), actual `size`, actual verified integer `priceCents`, `available: true` only if available, `approved: true` after owner approval. Set `isActive: true` only when the actual product is ready. Review description, image labels and origin. Do not use demonstration values merely because they appear in the demo.
- Edit private business_settings default document if desired: `business.phone`, `business.whatsapp`, `business.email`, `business.showGiftConcept` (false by default), `delivery.feeCents` and `delivery.taxCents` (null when unconfirmed). Configuration supports fixed verified fees only, not automated jurisdiction-specific tax calculation; leave tax null unless the owner has validated its use. Environment/secret settings override DB contact/fee values.
- Configure retention in days. Owner must also address emailed PDF copies, logs/backups and deletion requests.

## 2. SES sender and notifications

- Open Amazon SES in the intended region and choose Verified identities. Create a domain or email identity; follow DNS validation (DKIM, SPF/DMARC according to the domain configuration). 
- Verify the owner/test recipient during sandbox testing. Request production sending access before emailing arbitrary customer recipients. Approval is not automatic.
- Store the actual verified sender email as SES_FROM_EMAIL and owner address as BUSINESS_NOTIFICATION_EMAIL. Keep public contact email separate.
- Test a small quotation that goes to your controlled customer test email and the owner. Check both PDF attachments match the exact saved PDF and status is SENT in MongoDB. SENT denotes SES acceptance, not proof of delivery; configure SES event publishing/bounce monitoring separately.
- Negative test: revoke test sending permission temporarily or use an invalid test recipient; quotation remains stored and its download works. Restore settings. This code does not automatically retry pending/failed notifications; owner can follow up manually from the stored quotation using their secured DB access.

## 3. Secrets Manager

In AWS Secrets Manager, create a JSON secret. Example keys (replace placeholders, never use these as actual credentials):

```json
{
  "MONGODB_URI": "<atlas-connection-string>",
  "QUOTE_TOKEN_SECRET": "<at-least-32-random-bytes-hex>",
  "AWS_REGION": "us-east-1",
  "SES_FROM_EMAIL": "<verified-sender>",
  "BUSINESS_NOTIFICATION_EMAIL": "<owner-email>",
  "BUSINESS_PUBLIC_EMAIL": "<public-contact-email>",
  "BUSINESS_PHONE": "<confirmed-telephone>",
  "BUSINESS_WHATSAPP": "<confirmed-WhatsApp-number>",
  "QUOTE_RETENTION_DAYS": "90"
}
```

Generate a token secret locally, for example `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` and store securely. Copy the secret ARN (not the contents). Keep the secret in the Amplify region or configure the Secrets Manager client's ambient region accordingly. The SDK reads Secrets Manager using the SSR compute role and caches the value for five minutes in each process. Plan a token rotation window (existing links may expire early).

## 4. Create IAM SSR compute role

Use this trust principal for Amplify, then constrain the trust policy to your AWS account/app as applicable. Example trust policy:
```json
{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"amplify.amazonaws.com"},"Action":"sts:AssumeRole"}]}
```
Example permissions (replace region, account, identity and full secret ARN):
```json
{"Version":"2012-10-17","Statement":[
 {"Effect":"Allow","Action":"secretsmanager:GetSecretValue","Resource":"<exact-secret-ARN>"},
 {"Effect":"Allow","Action":"ses:SendEmail","Resource":"arn:aws:ses:<region>:<account-id>:identity/<verified-identity>"}
]}
```
If using a customer-managed KMS key for the secret, grant the appropriate constrained kms:Decrypt access on that key. Use Amplify's SSR **compute** role, not only the build/service role. Do not add access keys to environment variables.

## 5. Amplify deployment

1. Extract this ZIP, create a private Git repository, check in the files, and push. Exclude local .env files, demo data, node_modules and .next. Avoid committing production credentials or official payment QR data.
2. In Amplify Hosting choose Create new app, connect the Git provider, select the repo and branch. Choose Next.js SSR/Hosting compute rather than static site. If detected settings differ, verify the checked-in amplify.yml uses `npm ci`, `npm run build`, baseDirectory .next.
3. Choose Node.js 22 build/runtime where supported. Attach the SSR compute role in your app's IAM/hosting settings.
4. In environment variables set BUSINESS_SECRET_ARN to the exact secret ARN and NEXT_PUBLIC_SITE_URL to the HTTPS URL you intend to use. Do not set a custom AWS_REGION variable in the console (AWS prefix is reserved; the runtime ordinarily supplies it). If the URL changes, adjust the environment variable and redeploy. TRUST_PROXY stays false unless you verify the proxy overwrites and sanitizes its client address header. The build script writes a whitelist of non-sensitive variables only into .env.production and forces APP_MODE=production.
5. Deploy and examine build logs; test `/api/health` (production mode). Verify real catalog and quotation flow after actual credentials, owner-approved variants and SES have been configured. Test from the exact canonical HTTPS hostname.
6. Confirm no demonstration banner, demo prices, gift availability, or sample QR appears in production. Confirm missing configuration fails closed.

## 6. Custom domain

Amplify Console → your app → Hosting → Custom domains → Add domain. Enter the root domain, choose branch/subdomain (for example www), and use the supplied ACM/DNS validation instructions. For Route 53, follow the console-managed DNS process. For external DNS providers, create the specified records and wait for certificate validation. Follow the displayed exact records, not guessed targets. Set NEXT_PUBLIC_SITE_URL to the chosen canonical HTTPS origin and redeploy. Configure redirects for secondary hostnames as needed.

## 7. Official payment QR configuration (optional)

Keep payment disabled until the owner confirms the final amount. Do not upload demo codes to production. In the private business_settings document, store under payment.zelle and/or payment.cashapp an object with `verified: true`, verified `recipient` and `pngBase64` (base64 of the owner-provided PNG; max 500 KB encoded, dimensions ≤2048×2048). Independently scan and check recipient on a trusted device before enabling. Never store app passwords, banking details or fake payment links. Without verified configuration, PDFs display instructions to wait for owner confirmation. Even configured payment cards say to pay only after confirmation. Production will never fall back to sample QR codes.

## AWS official references (checked 2026-12-28)

- Amplify Hosting support for Next.js SSR: https://docs.aws.amazon.com/amplify/hosting/userguide/ssr-amplify-support.html
- SSR runtime environment variables: https://docs.aws.amazon.com/amplify/hosting/userguide/ssr-environment-variables.html
- Reserved Amplify environment variables: https://docs.aws.amazon.com/amplify/hosting/userguide/environment-variables.html
- SSR compute IAM roles: https://docs.aws.amazon.com/amplify/hosting/userguide/amplify-SSR-compute-role.html
- SES sandbox and production access: https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html
- Custom domain external DNS: https://docs.aws.amazon.com/amplify/hosting/userguide/to-add-a-custom-domain-managed-by-a-third-party-dns-provider.html
