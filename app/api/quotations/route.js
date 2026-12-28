import { config } from "@/lib/services/config";
import { quoteSchema, idempotencySchema } from "@/lib/validation/quote";
import {
  createQuotation,
  QuoteConflict,
  ProductUnavailable,
} from "@/lib/services/quotation";
import { tokenFor } from "@/lib/security/token";
import { allowRequest, limitedJson } from "@/lib/security/rate";
import { connect } from "@/lib/database/connect";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const response = (body, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
export async function POST(req) {
  try {
    const c = await config();
    const origin = req.headers.get("origin");
    const expected = c.siteUrl
      ? new URL(c.siteUrl).origin
      : new URL(req.url).origin;
    if (origin !== expected)
      return response({ error: "Invalid request origin." }, 403);
    if (!req.headers.get("content-type")?.startsWith("application/json"))
      return response({ error: "JSON required." }, 415);
    const key = idempotencySchema.safeParse(req.headers.get("idempotency-key"));
    if (!key.success) return response({ error: "Invalid request key." }, 400);
    if (!c.demo) await connect(c.mongodbUri);
    if (!(await allowRequest(req, c)))
      return response(
        { error: "Too many requests. Please try again later." },
        429,
      );
    let parsed;
    try {
      parsed = quoteSchema.safeParse(await limitedJson(req));
    } catch {
      return response({ error: "Invalid or oversized request." }, 400);
    }
    if (!parsed.success)
      return response(
        {
          error:
            "Check your contact information, address and product selections.",
        },
        400,
      );
    const q = await createQuotation(parsed.data, key.data, c);
    const token = tokenFor(q.reference, q.idempotencyKey, c.tokenSecret);
    return response(
      {
        reference: q.reference,
        demo: c.demo,
        customerEmailStatus: q.customerEmailStatus,
        businessEmailStatus: q.businessEmailStatus,
        downloadUrl:
          "/api/quotations/" +
          q.reference +
          "/pdf?token=" +
          encodeURIComponent(token),
      },
      201,
    );
  } catch (e) {
    if (e instanceof QuoteConflict) return response({ error: e.message }, 409);
    if (e instanceof ProductUnavailable)
      return response({ error: e.message }, 422);
    console.error("Quotation request failed", e.name);
    return response(
      { error: "Unable to create the quotation. Please try again." },
      503,
    );
  }
}
