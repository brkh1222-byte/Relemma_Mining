import { readFileSync } from "node:fs";
import { join } from "node:path";
import { keccak256 } from "viem";
import { artifact, type Deployment } from "./artifacts.js";
import { publicClient } from "./env.js";
import { ROOT } from "./files.js";
import { manifest, seedItems } from "./manifest.js";

// Expected start state, derived from the manifest so any seeded dataset is checked.
const SHIFTS = seedItems("recordShifts");
const SIGNED = SHIFTS.reduce((a, i) => a + Number(i.args.toCm) - Number(i.args.fromCm), 0);
const REQUIRED_CM = manifest.meta.requiredCm;
const BATCHES = manifest.meta.batches.map((b) => b.sampleTo - b.sampleFrom + 1);
const SAMPLES = BATCHES.reduce((a, n) => a + n, 0);
const LAST = BATCHES[BATCHES.length - 1];
const FIRST_SHIFT = SHIFTS[0].file.split("/").pop();

const read = (d: Deployment, fn: string, args: unknown[] = []) =>
  publicClient.readContract({ address: d.ledger, abi: artifact("MilestoneLedger").abi, functionName: fn, args }) as Promise<any>;

/** Section 8 start-state table. Throws on any mismatch. */
export async function assertStartState(d: Deployment) {
  const s = await read(d, "summary");
  const c = await read(d, "conditions");
  const rows: [string, unknown, unknown][] = [
    [`signed cm (${SIGNED / 100} m)`, s.totalSignedCm, SIGNED], ["required cm", s.requiredCm, REQUIRED_CM],
    ["samples dispatched", s.samplesDispatched, SAMPLES], ["samples received", s.samplesReceived, SAMPLES],
    ["samples certified", s.samplesCertified, SAMPLES - LAST], ["batches passing", s.batchesPassing, 5],
    ["batch count", s.batchCount, 6], ["status UnderReview", s.status, 1], ["escrow funded", s.escrowFunded, true],
    ["cond metres", c.metres, false], ["cond received", c.received, true], ["cond assayed", c.assayed, false],
    ["cond qc", c.qc, false], ["cond accepted", c.accepted, false],
  ];
  for (const [name, got, want] of rows) {
    const ok = got === want;
    console.log(`${ok ? "OK  " : "FAIL"} ${name}: ${got} (expected ${want})`);
    if (!ok) throw new Error(`Seed assertion failed: ${name}`);
  }
  const file = readFileSync(join(ROOT, `web/public/docs/shifts/${FIRST_SHIFT}`));
  const onchain = (await read(d, "getShifts", [0n, 1n]))[0].docHash;
  if (keccak256(file) !== onchain) throw new Error(`Doc hash mismatch: ${FIRST_SHIFT}`);
  console.log(`OK   doc hash: keccak256(${FIRST_SHIFT}) == on-chain Shift.docHash ${onchain}`);
}
