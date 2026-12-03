import { join } from "node:path";
import { AMOUNT, HOLES, LICENCE, REQUIRED_CM, batches } from "./lib/dataset.js";
import { ROOT, writeAbs } from "./lib/files.js";
import { syncWeb } from "./lib/sync-web.js";
import { genAct, genClaims, genSubmission } from "./lib/gen-docs.js";
import { genSamples } from "./lib/gen-samples.js";
import { genShifts } from "./lib/gen-shifts.js";
import type { Manifest } from "./lib/types.js";

async function main() {
  const items = [
    ...genShifts(), ...(await genSamples()), ...genClaims(),
    await genSubmission(), await genAct(),
  ];
  const manifest: Manifest = {
    meta: {
      licenceNo: LICENCE, requiredCm: REQUIRED_CM, amount: AMOUNT,
      holes: HOLES.map((h) => ({ name: h.name, claimedCm: h.claimedCm })),
      batches: batches().map((b) => ({ batchNo: b.batchNo, holeId: b.holeId, sampleFrom: b.sampleFrom, sampleTo: b.sampleTo })),
    },
    items,
  };
  writeAbs(join(ROOT, "data/manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  syncWeb();
  const shifts = items.filter((i) => i.action === "recordShifts");
  console.log(`items=${items.length} shifts=${shifts.length} live=${items.filter((i) => i.phase === "live").length}`);
}

main();
