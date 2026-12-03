import { fail, ok } from "@/server/http";
import { getState } from "@/server/services/state.service";

export async function GET() {
  try {
    return ok(await getState());
  } catch (e) {
    return fail("StateError", e instanceof Error ? e.message : "read failed", 500);
  }
}
