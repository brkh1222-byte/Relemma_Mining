"use client";
import { Card, H2 } from "@/components/ui/Card";
import { ExtLink } from "@/components/ui/ExtLink";
import { dateTime, txUrl } from "@/lib/format";
import { mn } from "@/lib/mn";
import { readLog } from "@/lib/tx-log";
import type { ManifestItem } from "@/types/manifest";
import type { LedgerState } from "@/types/state";

const SHOWN = 6;

export function RecordedList({ items, s }: { items: ManifestItem[]; s: LedgerState }) {
  const log = readLog();
  const latest = [...items].reverse().slice(0, SHOWN);
  return (
    <Card>
      <H2>{mn.mine} ({items.length})</H2>
      <ul className="space-y-1 text-base">
        {latest.map((i) => {
          const rec = log[i.id];
          return (
            <li key={i.id} className="flex flex-wrap gap-x-4">
              <ExtLink href={i.file}>{i.title}</ExtLink>
              {rec && <ExtLink href={txUrl(s.chain.explorer, rec.hash)}>{mn.tx} {rec.hash.slice(0, 10)}…</ExtLink>}
              {rec && <span className="text-slate-600">{dateTime(rec.time)}</span>}
            </li>
          );
        })}
      </ul>
      {items.length > SHOWN && <p className="mt-2 text-slate-600">{mn.showMore(items.length - SHOWN)}</p>}
    </Card>
  );
}
