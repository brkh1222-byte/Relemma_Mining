import type { RoleName } from "@/config/env";

interface Ctx { accept: `0x${string}`; revision: bigint }

export interface Attempt {
  id: string; role: RoleName; fn: string; expect: string; args: (ctx: Ctx) => unknown[];
}

const H = "0x" + "00".repeat(32);
const shift = (holeId: number, fromCm: number, toCm: number) =>
  [[{ holeId, date: 20260920, shiftNo: 1, fromCm, toCm, docHash: H }]];

/** Fixed whitelist with hard-coded arguments (spec 10.9). Simulated only, never sent. */
export const ATTEMPTS: Attempt[] = [
  { id: "company-records-metres", role: "geologist", fn: "recordShifts", expect: "NotRole",
    args: () => shift(5, 33000, 51000) },
  { id: "dispatch-undrilled", role: "geologist", fn: "dispatchBatch", expect: "SamplesBeyondSignedDepth",
    args: () => [{ batchNo: "B-X", holeId: 5, fromCm: 40000, toCm: 45000, dispatched: 10,
      samplesRoot: H, dispatchDocHash: H }] },
  { id: "double-report", role: "contractor", fn: "recordShifts", expect: "NotContiguous",
    args: () => shift(0, 49000, 52000) },
  { id: "cert-no-reason", role: "lab", fn: "issueCertificate", expect: "ReasonRequired",
    args: () => [0, { certNo: "RL-2026-0001", sampleCount: 82, resultsRoot: H, docHash: H,
      qcStandards: 4, qcBlanks: 2, qcDuplicates: 4, qcFailures: 0, qcPass: true, reason: "" }] },
  { id: "sign-early", role: "qp", fn: "acceptMilestone", expect: "ConditionsNotMet",
    args: (c) => [c.revision, c.accept] },
];
