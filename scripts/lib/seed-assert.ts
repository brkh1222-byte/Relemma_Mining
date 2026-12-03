import { readFileSync } from "node:fs";
import { join } from "node:path";
import { keccak256 } from "viem";
import { artifact, type Deployment } from "./artifacts.js";
import { publicClient } from "./env.js";
import { ROOT } from "./files.js";

const read = (d: Deployment, fn: string, args: unknown[] = []) =>
  publicClient.readContract({ address: d.ledger, abi: artifact("MilestoneLedger").abi, functionName: fn, args }) as Promise<any>;

/** Section 8 start-state table. Throws on any mismatch. */
export async function assertStartState(d: Deployment) {
  const s = await read(d, "summary");
  const c = await read(d, "conditions");
  const rows: [string, unknown, unknown][] = [
    ["signed cm (2,870 m)", s.totalSignedCm, 287000], ["required cm", s.requiredCm, 300000],
    ["samples dispatched", s.samplesDispatched, 450], ["samples received", s.samplesReceived, 450],
    ["samples certified", s.samplesCertified, 410], ["batches passing", s.batchesPassing, 5],
    ["batch count", s.batchCount, 6], ["status UnderReview", s.status, 1], ["escrow funded", s.escrowFunded, true],
    ["cond metres", c.metres, false], ["cond received", c.received, true], ["cond assayed", c.assayed, false],
    ["cond qc", c.qc, false], ["cond accepted", c.accepted, false],
  ];
  for (const [name, got, want] of rows) {
    const ok = got === want;
    console.log(`${ok ? "OK  " : "FAIL"} ${name}: ${got} (expected ${want})`);
    if (!ok) throw new Error(`Seed assertion failed: ${name}`);
  }
  const file = readFileSync(join(ROOT, "web/public/docs/shifts/DH-01-0001.csv"));
  const onchain = (await read(d, "getShifts", [0n, 1n]))[0].docHash;
  if (keccak256(file) !== onchain) throw new Error("Doc hash mismatch: DH-01-0001.csv");
  console.log(`OK   doc hash: keccak256(DH-01-0001.csv) == on-chain Shift.docHash ${onchain}`);
}
