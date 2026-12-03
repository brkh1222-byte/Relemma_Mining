import type { ManifestItem } from "@/types/manifest";

type Args = Record<string, unknown>;

export const shiftInput = (i: ManifestItem) => {
  const a = i.args as Args;
  return { holeId: a.holeId, date: a.date, shiftNo: a.shiftNo, fromCm: a.fromCm, toCm: a.toCm, docHash: i.docHash };
};

export function certArgs(i: ManifestItem): [number, Record<string, unknown>] {
  const a = i.args as Args;
  return [a.batchId as number, {
    certNo: a.certNo, sampleCount: a.sampleCount, resultsRoot: a.resultsRoot, docHash: i.docHash,
    qcStandards: a.qcStandards, qcBlanks: a.qcBlanks, qcDuplicates: a.qcDuplicates,
    qcFailures: a.qcFailures, qcPass: a.qcPass, reason: a.reason,
  }];
}
