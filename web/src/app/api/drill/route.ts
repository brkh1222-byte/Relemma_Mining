import { fail, ok } from "@/server/http";
import { planDrill, recordDrill } from "@/server/services/drill.service";
import { TxFailure } from "@/server/services/tx.service";

export const maxDuration = 30;
const MAX_BYTES = 10 * 1024 * 1024;

/** POST multipart { file, mode: "preview" | "record" }. Record signs as the drilling contractor. */
export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return fail("BadInput", "file required", 400);
    if (file.size > MAX_BYTES) return fail("BadInput", "file too large", 400);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const mode = form.get("mode") === "record" ? "record" : "preview";
    return ok(mode === "record" ? await recordDrill(file.name, bytes) : await planDrill(file.name, bytes));
  } catch (e) {
    if (e instanceof TxFailure) return fail(e.code, e.message, 422);
    return fail("BadFile", e instanceof Error ? e.message : "error", 400);
  }
}
