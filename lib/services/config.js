import {
  SecretsManagerClient,
  GetSecretValueCommand,
} from "@aws-sdk/client-secrets-manager";
import { randomBytes } from "node:crypto";
import { connect } from "../database/connect.js";
import { BusinessSettings } from "../../models/index.js";
let secretCache,
  secretExpiry = 0;
const demoSecret =
  globalThis.__clgDemoSecret ??
  (globalThis.__clgDemoSecret = randomBytes(32).toString("hex"));
export async function config() {
  const demo =
    process.env.APP_MODE === "demo" ||
    (!process.env.APP_MODE && process.env.NODE_ENV === "development");
  if (
    process.env.APP_MODE &&
    !["demo", "production"].includes(process.env.APP_MODE)
  )
    throw Error("Invalid APP_MODE");
  let secret = {};
  const arn = process.env.BUSINESS_SECRET_ARN;
  if (!demo && arn) {
    if (!secretCache || Date.now() > secretExpiry) {
      const client = new SecretsManagerClient({
        region: process.env.AWS_REGION,
      });
      const out = await client.send(
        new GetSecretValueCommand({ SecretId: arn }),
      );
      secretCache = JSON.parse(out.SecretString);
      secretExpiry = Date.now() + 300000;
    }
    secret = secretCache;
  }
  const get = (k) => secret[k] ?? process.env[k];
  if (
    !demo &&
    (!get("MONGODB_URI") || String(get("QUOTE_TOKEN_SECRET") || "").length < 32)
  )
    throw Error("Production configuration is incomplete");
  const cents = (k) => {
    const raw = get(k);
    if (raw === undefined || raw === null || raw === "") return null;
    const n = Number(raw);
    if (!Number.isSafeInteger(n) || n < 0)
      throw Error("Invalid configured fee");
    return n;
  };
  let settings = {};
  if (!demo) {
    await connect(get("MONGODB_URI"));
    settings =
      (await BusinessSettings.findOne({ key: "default" }).lean()) || {};
  }
  const owner = settings.business || {};
  const phone = demo
    ? "+1 240-353-0958"
    : get("BUSINESS_PHONE") || owner.phone || null;
  const verifiedPayments = demo ? null : settings.payment;
  // Verified QR images are owner-uploaded PNG base64 in private settings. Never fall back to a demo code.
  const officialQr = {};
  for (const key of ["zelle", "cashapp"]) {
    const p = verifiedPayments?.[key];
    if (
      p?.verified === true &&
      typeof p.recipient === "string" &&
      p.recipient.trim() &&
      p.recipient.length <= 90 &&
      typeof p.pngBase64 === "string" &&
      p.pngBase64.length <= 500000
    ) {
      const b = Buffer.from(p.pngBase64, "base64");
      if (
        b
          .subarray(0, 8)
          .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) &&
        b.length >= 24 &&
        b.readUInt32BE(16) <= 2048 &&
        b.readUInt32BE(20) <= 2048
      )
        officialQr[key] = { recipient: p.recipient, buffer: b };
    }
  }
  const fee =
    cents("DELIVERY_FEE_CENTS") ?? settings.delivery?.feeCents ?? null;
  const tax = cents("TAX_CENTS") ?? settings.delivery?.taxCents ?? null;

  return {
    demo,
    mongodbUri: get("MONGODB_URI"),
    tokenSecret: demo ? demoSecret : get("QUOTE_TOKEN_SECRET"),
    region: get("AWS_REGION"),
    from: get("SES_FROM_EMAIL"),
    notificationEmail: get("BUSINESS_NOTIFICATION_EMAIL"),
    demoQr: demo && get("DEMO_PAYMENT_QR_ENABLED") !== "false",
    officialQr,
    business: {
      name: "Claire Leader Global Group",
      phone,
      whatsapp: demo
        ? "+1 240-353-0958"
        : get("BUSINESS_WHATSAPP") || owner.whatsapp || null,
      publicEmail: get("BUSINESS_PUBLIC_EMAIL") || owner.email || null,
      showGiftConcept: owner.showGiftConcept === true,
    },
    deliveryFeeCents: demo ? null : fee,
    taxCents: demo ? null : tax,
    siteUrl: get("NEXT_PUBLIC_SITE_URL"),
    retentionDays: Math.max(
      1,
      Math.min(3650, Number(get("QUOTE_RETENTION_DAYS")) || 90),
    ),
  };
}
