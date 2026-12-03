import { fail, ok } from "@/server/http";
import { runAttempt } from "@/server/services/attempt.service";
import { BadInput, parseAttempt, readJson } from "@/server/validators/tx.schema";

export async function POST(req: Request) {
  try {
    const result = await runAttempt(parseAttempt(await readJson(req)).attempt);
    return result ? ok(result) : fail("UnknownAttempt", "unknown attempt", 404);
  } catch (e) {
    if (e instanceof BadInput) return fail("BadInput", e.message, 400);
    return fail("ServerError", e instanceof Error ? e.message : "error", 500);
  }
}
