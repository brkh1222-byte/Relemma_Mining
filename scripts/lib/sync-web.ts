import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./files.js";

/** Copy runtime data into web/data so the deployed app is self-contained (no repo-root reads). */
export function syncWeb() {
  const out = join(ROOT, "web/data");
  mkdirSync(out, { recursive: true });
  cpSync(join(ROOT, "data/manifest.json"), join(out, "manifest.json"));
  if (existsSync(join(ROOT, "data/trees"))) cpSync(join(ROOT, "data/trees"), join(out, "trees"), { recursive: true });
  const dir = join(ROOT, "deployments");
  const all: Record<string, unknown> = {};
  for (const f of existsSync(dir) ? readdirSync(dir) : [])
    if (f.endsWith(".json")) all[f.replace(".json", "")] = JSON.parse(readFileSync(join(dir, f), "utf8"));
  writeFileSync(join(out, "deployments.json"), JSON.stringify(all, null, 2) + "\n");
  console.log("synced web/data (manifest, trees, deployments)");
}
