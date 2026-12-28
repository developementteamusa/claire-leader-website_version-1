import { connect } from "../database/connect.js";
import { Counter, Quotation } from "../../models/index.js";
import { getCatalog } from "./catalog.js";
import { calculateTotals, priceItems } from "./pricing.js";
import { requestHash } from "../security/token.js";
import { generatePdf } from "../pdf/quotation.js";
import { sendQuoteEmails } from "../email/ses.js";
import fs from "node:fs/promises";
import path from "node:path";
const demoDir = () => path.join(process.cwd(), ".demo-quotes");
const demoPath = (key) => path.join(demoDir(), key + ".json");
let pending = globalThis.__clgPending ?? (globalThis.__clgPending = new Map());
export class QuoteConflict extends Error {}
export class ProductUnavailable extends Error {}
async function cleanupDemo() {
  await fs.mkdir(demoDir(), { recursive: true, mode: 0o700 });
  const names = await fs.readdir(demoDir());
  await Promise.all(
    names
      .filter((n) => n.endsWith(".json"))
      .map(async (n) => {
        const file = path.join(demoDir(), n);
        try {
          const st = await fs.stat(file);
          if (Date.now() - st.mtimeMs > 86400000) await fs.unlink(file);
        } catch {}
      }),
  );
}
async function getDemo(key) {
  try {
    const data = JSON.parse(await fs.readFile(demoPath(key), "utf8"));
    if (Date.parse(data.expiresAt) < Date.now()) {
      await fs.unlink(demoPath(key));
      return null;
    }
    return { ...data, pdf: Buffer.from(data.pdf, "base64") };
  } catch (e) {
    if (e.code === "ENOENT") return null;
    throw e;
  }
}
async function saveDemo(q) {
  await cleanupDemo();
  const dest = demoPath(q.idempotencyKey),
    tmp = dest + ".tmp";
  await fs.writeFile(
    tmp,
    JSON.stringify({ ...q, pdf: q.pdf.toString("base64") }),
    { mode: 0o600 },
  );
  await fs.rename(tmp, dest);
}
async function sequence(c, year) {
  if (c.demo) {
    await fs.mkdir(demoDir(), { recursive: true, mode: 0o700 });
    const file = path.join(demoDir(), "counter-" + year);
    let n;
    try {
      n = Number(await fs.readFile(file, "utf8"));
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
      n = 0;
    }
    n++;
    await fs.writeFile(file, String(n), { mode: 0o600 });
    return n;
  }
  const counter = await Counter.findOneAndUpdate(
    { _id: "quotation-" + year },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: "after" },
  );
  return counter.seq;
}
function existingResult(existing, hash) {
  if (existing.requestHash !== hash)
    throw new QuoteConflict(
      "This request key was already used for a different quote.",
    );
  return existing;
}
export async function createQuotation(payload, idempotencyKey, c) {
  const hash = requestHash(payload);
  if (c.demo) {
    // Single-process preview lock: demo is not intended for concurrent hosted production.
    const previous = pending.get("demo") || Promise.resolve();
    let release;
    const lock = new Promise((r) => (release = r));
    pending.set(
      "demo",
      previous.then(() => lock),
    );
    await previous;
    try {
      return await create(payload, idempotencyKey, c, hash);
    } finally {
      release();
    }
  }
  return create(payload, idempotencyKey, c, hash);
}
async function create(payload, key, c, hash) {
  if (!c.demo) await connect(c.mongodbUri);
  const existing = c.demo
    ? await getDemo(key)
    : await Quotation.findOne({ idempotencyKey: key }).lean();
  if (existing) return existingResult(existing, hash);
  const catalog = await getCatalog(c);
  let items;
  try {
    items = priceItems(payload.items, catalog.products, c.demo);
  } catch (e) {
    throw new ProductUnavailable(e.message);
  }
  const now = new Date(),
    year = now.getUTCFullYear();
  const reference =
    "CLG-" + year + "-" + String(await sequence(c, year)).padStart(6, "0");
  const q = {
    reference,
    customer: payload.customer,
    deliveryAddress: payload.deliveryAddress,
    items,
    ...calculateTotals(items, c.deliveryFeeCents, c.taxCents),
    preferredPaymentMethod: payload.preferredPaymentMethod,
    customerComments: payload.customerComments,
    quotationStatus: "PENDING_REVIEW",
    pdfStatus: "READY",
    customerEmailStatus: c.demo ? "DEMO_NOT_SENT" : "PENDING",
    businessEmailStatus: c.demo ? "DEMO_NOT_SENT" : "PENDING",
    idempotencyKey: key,
    requestHash: hash,
    business: c.business,
    demo: c.demo,
    createdAt: now,
    expiresAt: new Date(
      now.getTime() + (c.demo ? 1 : c.retentionDays) * 86400000,
    ),
  };
  q.pdf = await generatePdf(q, c);
  if (c.demo) {
    await saveDemo(q);
    return q;
  }
  try {
    await Quotation.create(q);
  } catch (e) {
    if (e.code === 11000) {
      const duplicate = await Quotation.findOne({ idempotencyKey: key }).lean();
      if (duplicate) return existingResult(duplicate, hash);
    }
    throw e;
  }
  // Only the process that inserted the record sends email. PDF persists before email.
  const status = await sendQuoteEmails(q, c, q.pdf);
  Object.assign(q, status);
  try {
    await Quotation.updateOne({ idempotencyKey: key }, { $set: status });
  } catch {
    console.error("Quotation email status update failed");
  }
  return q;
}
export async function findQuotation(reference, c) {
  if (!c.demo) {
    await connect(c.mongodbUri);
    return Quotation.findOne({
      reference,
      expiresAt: { $gt: new Date() },
    }).lean();
  }
  await cleanupDemo();
  for (const name of await fs.readdir(demoDir()))
    if (name.endsWith(".json")) {
      const q = await getDemo(name.slice(0, -5));
      if (q?.reference === reference) return q;
    }
  return null;
}
export function pdfBytes(q) {
  if (Buffer.isBuffer(q.pdf)) return q.pdf;
  if (q.pdf?.buffer) return Buffer.from(q.pdf.buffer);
  return Buffer.from(q.pdf);
}
