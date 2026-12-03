import { fail, ok } from "@/server/http";
import { certTxs } from "@/server/services/certtx.service";

export async function GET(req: Request) {
  const batchId = Number(new URL(req.url).searchParams.get("batchId"));
  if (!Number.isInteger(batchId) || batchId < 0) return fail("BadInput", "batchId", 400);
  try {
    return ok(await certTxs(batchId));
  } catch (e) {
    return fail("LogsError", e instanceof Error ? e.message : "logs failed", 500);
  }
}
