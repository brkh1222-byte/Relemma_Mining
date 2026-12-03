import { parseEther } from "viem";
import { artifact, loadDeployment } from "./lib/artifacts.js";
import { CHAIN_NAME, ROLES, account, isLocal, publicClient, wallet } from "./lib/env.js";
import { callArgs, manifest, seedItems } from "./lib/manifest.js";
import { assertStartState } from "./lib/seed-assert.js";
import { send } from "./lib/tx.js";

export async function seed() {
  const d = loadDeployment(CHAIN_NAME);
  const { abi } = artifact("MilestoneLedger");
  const tokenAbi = artifact("MockMNT").abi;
  const amount = BigInt(manifest.meta.amount);
  const step = (name: string) => console.log(`seed: ${name}`);

  step("mint mMNT, fund gas");
  await send("deployer", d.token, tokenAbi, "mint", [account("investor").address, amount]);
  if (!isLocal) {
    for (const r of ROLES.filter((x) => x !== "deployer")) {
      if ((await publicClient.getBalance({ address: account(r).address })) < parseEther("0.005"))
        await wallet("deployer").sendTransaction({ to: account(r).address, value: parseEther("0.01") });
    }
  }
  step("registerHoles");
  await send("geologist", d.ledger, abi, "registerHoles", [manifest.meta.holes.map((h) => h.name)]);
  step("recordShifts (20 per tx)");
  const shifts = seedItems("recordShifts");
  for (let i = 0; i < shifts.length; i += 20) {
    const batch = shifts.slice(i, i + 20).map((s) => (callArgs(s)[0] as unknown[])[0]);
    await send("contractor", d.ledger, abi, "recordShifts", [batch]);
  }
  for (const [action, role] of [["dispatchBatch", "geologist"], ["receiveBatch", "lab"], ["issueCertificate", "lab"], ["claimDepth", "geologist"]] as const) {
    step(action);
    for (const i of seedItems(action)) await send(role, d.ledger, abi, action, callArgs(i));
  }
  step("approve + fundEscrow");
  await send("investor", d.token, tokenAbi, "approve", [d.ledger, amount]);
  await send("investor", d.ledger, abi, "fundEscrow");
  step("submitForReview");
  await send("geologist", d.ledger, abi, "submitForReview", callArgs(seedItems("submitForReview")[0]));
  await assertStartState(d);
}
