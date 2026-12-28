import { config } from "@/lib/services/config";
import { findQuotation, pdfBytes } from "@/lib/services/quotation";
import { checkToken } from "@/lib/security/token";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(req, { params }) {
  const missing = () =>
    new Response("Quotation not found or link expired.", {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  try {
    const { reference } = await params;
    if (!/^CLG-\d{4}-\d{6,}$/.test(reference)) return missing();
    const token = new URL(req.url).searchParams.get("token");
    if (!token || !/^\d{10,12}\.[A-Za-z0-9_-]{43}$/.test(token))
      return missing();
    const c = await config();
    const q = await findQuotation(reference, c);
    if (!q || !checkToken(token, reference, q.idempotencyKey, c.tokenSecret))
      return missing();
    return new Response(new Uint8Array(pdfBytes(q)), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="' + reference + '.pdf"',
        "Cache-Control": "private, no-store",
        "Referrer-Policy": "no-referrer",
      },
    });
  } catch {
    return missing();
  }
}
