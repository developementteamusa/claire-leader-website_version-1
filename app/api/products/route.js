import { config } from "@/lib/services/config";
import { getCatalog } from "@/lib/services/catalog";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    return Response.json(await getCatalog(await config()), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json({ error: "Catalog unavailable" }, { status: 503 });
  }
}
