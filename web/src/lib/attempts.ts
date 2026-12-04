import type { RoleName } from "@/config/env";

/** Live chain values, so the attempts fit whatever dataset is seeded. */
interface Ctx { accept: `0x${string}`; revision: bigint; signed: number[] }
const last = (c: Ctx) => c.signed.length - 1;

export interface Attempt {
  id: string; role: RoleName; fn: string; expect: string; args: (ctx: Ctx) => unknown[];
}

const H = "0x" + "00".repeat(32);
const shift = (holeId: number, fromCm: number, toCm: number) =>
  [[{ holeId, date: 20200720, shiftNo: 1, fromCm, toCm, docHash: H }]];

/** Fixed whitelist with hard-coded arguments (spec 10.9). Simulated only, never sent. */
export const ATTEMPTS: Attempt[] = [
  { id: "company-records-metres", role: "geologist", fn: "recordShifts", expect: "NotRole",
    args: (c) => shift(last(c), c.signed[last(c)], c.signed[last(c)] + 3000) },
  { id: "dispatch-undrilled", role: "geologist", fn: "dispatchBatch", expect: "SamplesBeyondSignedDepth",
    args: (c) => [{ batchNo: "B-X", holeId: last(c), fromCm: c.signed[last(c)] + 500, toCm: c.signed[last(c)] + 1500, dispatched: 10,
      samplesRoot: H, dispatchDocHash: H }] },
  { id: "double-report", role: "contractor", fn: "recordShifts", expect: "NotContiguous",
    args: (c) => shift(0, c.signed[0] - 1000, c.signed[0]) },
  { id: "cert-no-reason", role: "lab", fn: "issueCertificate", expect: "ReasonRequired",
    args: () => [0, { certNo: "CERT-0001", sampleCount: 1, resultsRoot: H, docHash: H,
      qcStandards: 4, qcBlanks: 2, qcDuplicates: 4, qcFailures: 0, qcPass: true, reason: "" }] },
  { id: "sign-early", role: "qp", fn: "acceptMilestone", expect: "ConditionsNotMet",
    args: (c) => [c.revision, c.accept] },
];
