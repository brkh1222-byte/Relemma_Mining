import { Card } from "@/components/ui/Card";
import { ExtLink } from "@/components/ui/ExtLink";
import { addrUrl, dateTime, shortAddr } from "@/lib/format";
import { mnRecord } from "@/lib/mn-pages";
import type { LedgerState } from "@/types/state";

export function RecordFooter({ s }: { s: LedgerState }) {
  const { record, addresses, summary, chain } = s;
  return (
    <Card className="space-y-1 text-base">
      <p>{mnRecord.stateHash}: <span className="break-all font-mono">{record.stateHash}</span></p>
      <p>{mnRecord.tokenId}: 1 · RWR → {record.owner ? shortAddr(record.owner) : "—"}</p>
      <p>
        {mnRecord.contract}: <ExtLink href={addrUrl(chain.explorer, addresses.ledger)}>{addresses.ledger}</ExtLink>
      </p>
      <p>Токен: <ExtLink href={addrUrl(chain.explorer, record.address)}>{record.address}</ExtLink></p>
      <p>{mnRecord.funded}: {dateTime(summary.fundedAt)}</p>
    </Card>
  );
}
