import { parseAbiItem } from "viem";
import { publicClient } from "@/lib/chain";
import { loadDeployment } from "@/server/deployment";

const event = parseAbiItem(
  "event CertificateIssued(uint16 indexed batchId, address indexed actor, uint8 version, bool qcPass, bytes32 docHash)",
);

/** version -> tx hash for one batch. Lazy: only called when the history opens. */
export async function certTxs(batchId: number) {
  const d = loadDeployment();
  const logs = await publicClient.getLogs({
    address: d.ledger, event, args: { batchId }, fromBlock: BigInt(d.deployBlock), toBlock: "latest",
  });
  return Object.fromEntries(logs.map((l) => [l.args.version as number, l.transactionHash]));
}
