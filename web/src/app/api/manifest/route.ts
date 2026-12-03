import { ok } from "@/server/http";
import { loadManifest } from "@/server/deployment";

export async function GET() {
  return ok(loadManifest());
}
