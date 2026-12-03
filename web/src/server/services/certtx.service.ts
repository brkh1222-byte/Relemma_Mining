import { parseAbiItem } from "viem";
import { publicClient } from "@/lib/chain";
import { loadDeployment } from "@/server/deployment";

const event = parseAbiItem(
  "event CertificateIssued(uint16 indexed batchId, address indexed actor, uint8 version, bool qcPass, bytes32 docHash)",
);
const CHUNK = BigInt(5000); // public RPCs cap eth_getLogs ranges
const MAX_CHUNKS = 40;

/** version -> tx hash for one batch. Chunked, bounded, and never throws (empty on RPC limits). */
export async function certTxs(batchId: number): Promise<Record<number, string>> {
  const d = loadDeployment();
  const out: Record<number, string> = {};
  try {
    const head = await publicClient.getBlockNumber();
    let from = BigInt(d.deployBlock);
    for (let n = 0; n < MAX_CHUNKS && from <= head; n++, from += CHUNK) {
      const to = from + CHUNK - BigInt(1) < head ? from + CHUNK - BigInt(1) : head;
      const logs = await publicClient.getLogs({ address: d.ledger, event, args: { batchId }, fromBlock: from, toBlock: to });
      for (const l of logs) out[l.args.version as number] = l.transactionHash;
    }
  } catch {
    return out;
  }
  return out;
}
