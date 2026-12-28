import { config } from "@/lib/services/config";
import { connect } from "@/lib/database/connect";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const c = await config();
    if (!c.demo) await connect(c.mongodbUri);
    return Response.json(
      { status: "ok", mode: c.demo ? "demo" : "production" },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json({ status: "unavailable" }, { status: 503 });
  }
}
