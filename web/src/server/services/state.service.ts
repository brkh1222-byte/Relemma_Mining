import { ledgerAbi, recordAbi, tokenAbi } from "@/lib/abi";
import { active, explorerUrl, publicClient, roleAccount } from "@/lib/chain";
import { env, type RoleName } from "@/config/env";
import { loadDeployment } from "@/server/deployment";

const ROLES: RoleName[] = ["contractor", "geologist", "lab", "qp", "investor"];
let cache: { at: number; data: unknown } | null = null;

export const invalidateState = () => { cache = null; };

async function read() {
  const d = loadDeployment();
  const c = { address: d.ledger, abi: ledgerAbi } as const;
  const [summary, conditions, holes, batches] = await Promise.all([
    publicClient.readContract({ ...c, functionName: "summary" }),
    publicClient.readContract({ ...c, functionName: "conditions" }),
    publicClient.readContract({ ...c, functionName: "getHoles" }),
    publicClient.readContract({ ...c, functionName: "getBatches" }),
  ]);
  const certs = await Promise.all(batches.map((_, i) =>
    publicClient.readContract({ ...c, functionName: "getCertificates", args: [i] })));
  const bal = (a: `0x${string}`) => publicClient.readContract({
    address: d.token, abi: tokenAbi, functionName: "balanceOf", args: [a] });
  const [escrow, company] = await Promise.all([bal(d.ledger), bal(summary.parties.company)]);
  const recordAddr = await publicClient.readContract({ ...c, functionName: "record" });
  const record = {
    address: recordAddr,
    stateHash: await publicClient.readContract({ ...c, functionName: "recordStateHash" }),
    owner: summary.status === 3
      ? await publicClient.readContract({ address: recordAddr, abi: recordAbi, functionName: "ownerOf", args: [1n] })
      : null,
  };
  return {
    chain: { name: env.chain, label: active.label, explorer: explorerUrl },
    addresses: {
      ledger: d.ledger, token: d.token,
      roles: Object.fromEntries(ROLES.map((r) => [r, roleAccount(r).address])),
    },
    summary, conditions, holes, batches, certs, balances: { escrow, company }, record,
  };
}

/** One-second cache so many pollers cost one set of RPC calls. */
export async function getState() {
  if (cache && Date.now() - cache.at < 1000) return cache.data;
  const data = await read();
  cache = { at: Date.now(), data };
  return data;
}
