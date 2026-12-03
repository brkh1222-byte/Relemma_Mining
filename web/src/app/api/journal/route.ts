import { fail, ok } from "@/server/http";
import { getJournalAll } from "@/server/services/journal.service";

export async function GET() {
  try {
    return ok(await getJournalAll());
  } catch (e) {
    return fail("JournalError", e instanceof Error ? e.message : "read failed", 500);
  }
}
