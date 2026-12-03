import { fail, ok } from "@/server/http";
import { TxFailure, sendTx } from "@/server/services/tx.service";
import { BadInput, parseTx, readJson } from "@/server/validators/tx.schema";

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    return ok(await sendTx(parseTx(await readJson(req))));
  } catch (e) {
    if (e instanceof BadInput) return fail("BadInput", e.message, 400);
    if (e instanceof TxFailure) return fail(e.code, e.message, ["NotAllowed", "BadToken"].includes(e.code) ? 403 : 422);
    return fail("ServerError", e instanceof Error ? e.message : "error", 500);
  }
}
