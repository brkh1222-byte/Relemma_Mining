import { ledgerAbi } from "@/lib/abi";
import { publicClient } from "@/lib/chain";
import { loadDeployment } from "@/server/deployment";

let cache: { at: number; data: unknown } | null = null;

/** The whole on-chain journal (one entry per recorded action), cached for one second. */
export async function getJournalAll() {
  if (cache && Date.now() - cache.at < 1000) return cache.data;
  const c = { address: loadDeployment().ledger, abi: ledgerAbi } as const;
  const n = await publicClient.readContract({ ...c, functionName: "journalLength" });
  const data = await publicClient.readContract({ ...c, functionName: "getJournal", args: [BigInt(0), n] });
  cache = { at: Date.now(), data };
  return data;
}
