/** Drives the web APIs through spec section 11 steps 1-7. Needs a fresh `pnpm demo:reset` and `pnpm dev`. */
import { readFileSync } from "node:fs";
import { keccak256 } from "viem";
const BASE = process.env.WEB_URL ?? "http://localhost:3000";

async function call(path: string, body?: unknown) {
  const res = await fetch(BASE + path, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : undefined);
  return { status: res.status, ...(await res.json()) };
}
const state = async () => (await call("/api/state")).data;
function check(name: string, ok: boolean, extra = "") {
  console.log(`${ok ? "PASS" : "FAIL"} ${name} ${extra}`);
  if (!ok) process.exit(1);
}
const cond = (s: any) => Object.values(s.conditions).map((v) => (v ? 1 : 0)).join("");

const doc = (p: string) => keccak256(readFileSync(p));
const journal = async () => (await call("/api/journal")).data as any[];
let s = await state();
check("record not minted before funding", s.record.owner === null);
for (const p of ["/", "/workspace", "/verify", "/record", "/decide?k=x"]) check(`page ${p} 200`, (await fetch(BASE + p)).status === 200);
let j = await journal();
const flagged = new Set(j.filter((e) => e.kind === 3 && e.refB === 1).map((e) => e.refA)).size;
const sup = s.batches.reduce((n: number, b: any) => n + Math.max(0, b.certVersions - 1), 0);
check("impact: 3 discrepancies caught before payment", flagged + (s.summary.snapshot.batches - s.summary.snapshot.passing) + sup === 3);
check("impact: documents reconciled > 100", j.filter((e) => /[1-9a-f]/.test(e.docHash.slice(2))).length > 100);
const real = doc("web/public/docs/certs/B-03-v2.pdf");
check("verify: real B-03 v2 PDF matches journal", j.some((e) => e.docHash === real));
check("verify: tampered PDF has no match", !j.some((e) => e.docHash === doc("demo/tampered/B-03-v2-tampered.pdf")));
check("step 1: status UnderReview, conditions 01000 (rows 1,3,4,5 unmet, 2 met)", s.summary.status === 1 && cond(s) === "01000", cond(s));
for (const [id, err] of [["company-records-metres", "NotRole"], ["dispatch-undrilled", "SamplesBeyondSignedDepth"],
  ["double-report", "NotContiguous"], ["cert-no-reason", "ReasonRequired"], ["sign-early", "ConditionsNotMet"]]) {
  const r = await call("/api/attempt", { attempt: id });
  check(`attempt ${id}`, r.data?.refused && r.data.error === err, r.data?.error);
}
const wrong = await call("/api/tx", { role: "lab", action: "sign", group: "dh06-final-shifts" });
check("lab cannot sign contractor group", wrong.status === 403, wrong.error?.code);
const approveEarly = await call("/api/tx", { role: "investor", action: "approveFunding" });
check("approve before ready reverts", approveEarly.error?.code === "WrongStatus", approveEarly.error?.code);

let r = await call("/api/tx", { role: "contractor", action: "sign", group: "dh06-final-shifts" });
s = await state();
check("step 3: six shifts in one tx", r.data?.status === "success" && s.summary.totalSignedCm === 305000 && cond(s) === "11000", cond(s));
r = await call("/api/tx", { role: "lab", action: "sign", id: "cert-B-06-v1" });
s = await state();
check("step 4/5: B-06 cert; rows 1-4 met, act pending", r.data?.status === "success" && cond(s) === "11110" && s.summary.status === 1, cond(s));
const early = await call("/api/attempt", { attempt: "sign-early" });
check("sign-early now allowed (neutral)", early.data?.refused === false);
r = await call("/api/tx", { role: "qp", action: "sign", id: "acceptance" });
s = await state();
check("step 6: act signed, ReadyToFund", r.data?.status === "success" && s.summary.status === 2 && cond(s) === "11111");
const before = s.balances;
const bad = await call("/api/tx", { role: "investor", action: "approveFunding", k: "wrong" });
check("decide: wrong token refused", bad.status === 403 && bad.error?.code === "BadToken");
const { token } = (await call("/api/decide-link")).data;
r = await call("/api/tx", { role: "investor", action: "approveFunding", k: token });
s = await state();
const amount = BigInt(s.summary.amount);
check("step 7: Funded, escrow -> company", r.data?.status === "success" && s.summary.status === 3 &&
  BigInt(before.escrow) - BigInt(s.balances.escrow) === amount && BigInt(s.balances.company) - BigInt(before.company) === amount);
check("WorkRecord token 1 minted to company", s.record.owner?.toLowerCase() === s.summary.parties.company.toLowerCase()
  && /[1-9a-f]/.test(s.record.stateHash.slice(2)), s.record.owner);
check("page /record 200 after funding", (await fetch(BASE + "/record")).status === 200);
