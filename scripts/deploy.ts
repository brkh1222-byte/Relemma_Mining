import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { artifact, deploymentPath } from "./lib/artifacts.js";
import { CHAIN_NAME, account, chain, publicClient, wallet } from "./lib/env.js";
import { manifest } from "./lib/manifest.js";

export async function deploy() {
  const w = wallet("deployer");
  const wait = (hash: `0x${string}`) => publicClient.waitForTransactionReceipt({ hash });
  const t = artifact("MockMNT");
  const tr = await wait(await w.deployContract({ abi: t.abi, bytecode: t.bytecode }));
  const l = artifact("MilestoneLedger");
  const a = (r: Parameters<typeof account>[0]) => account(r).address;
  const parties = {
    contractor: a("contractor"), geologist: a("geologist"), lab: a("lab"),
    qp: a("qp"), investor: a("investor"), company: a("geologist"),
  };
  const terms = {
    licenceNo: manifest.meta.licenceNo, requiredCm: manifest.meta.requiredCm,
    token: tr.contractAddress!, amount: BigInt(manifest.meta.amount),
  };
  const lr = await wait(await w.deployContract({ abi: l.abi, bytecode: l.bytecode, args: [parties, terms, process.env.APP_URL ? `${process.env.APP_URL}/record` : "http://localhost:3000/record"] }));
  const dep = {
    chain: CHAIN_NAME, chainId: chain.id, ledger: lr.contractAddress!, token: tr.contractAddress!,
    deployBlock: Number(tr.blockNumber),
  };
  mkdirSync(dirname(deploymentPath(CHAIN_NAME)), { recursive: true });
  writeFileSync(deploymentPath(CHAIN_NAME), JSON.stringify(dep, null, 2) + "\n");
  console.log(`deployed on ${CHAIN_NAME}: ledger ${dep.ledger} token ${dep.token}`);
  return dep;
}
