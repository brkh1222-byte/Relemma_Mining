import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./files.js";
import type { Manifest, ManifestItem } from "./types.js";

export const manifest: Manifest = JSON.parse(
  readFileSync(join(ROOT, "data/manifest.json"), "utf8"),
);

export const seedItems = (action: string): ManifestItem[] =>
  manifest.items.filter((i) => i.action === action && i.phase === "seed");

/** Contract arguments for a manifest item (the tuple shapes in LedgerTypes.sol). */
export function callArgs(i: ManifestItem): unknown[] {
  const a = i.args as Record<string, any>;
  switch (i.action) {
    case "recordShifts":
      return [[{ holeId: a.holeId, date: a.date, shiftNo: a.shiftNo, fromCm: a.fromCm, toCm: a.toCm, docHash: i.docHash }]];
    case "claimDepth":
      return [a.holeId, a.claimedCm, i.docHash];
    case "dispatchBatch":
      return [{ batchNo: a.batchNo, holeId: a.holeId, fromCm: a.fromCm, toCm: a.toCm,
        dispatched: a.dispatched, samplesRoot: a.samplesRoot, dispatchDocHash: i.docHash }];
    case "receiveBatch":
      return [a.batchId, a.received, i.docHash];
    case "issueCertificate":
      return [a.batchId, { certNo: a.certNo, sampleCount: a.sampleCount, resultsRoot: a.resultsRoot,
        docHash: i.docHash, qcStandards: a.qcStandards, qcBlanks: a.qcBlanks, qcDuplicates: a.qcDuplicates,
        qcFailures: a.qcFailures, qcPass: a.qcPass, reason: a.reason }];
    case "submitForReview":
      return [i.docHash];
    default:
      throw new Error(`No arg builder for ${i.action}`);
  }
}
