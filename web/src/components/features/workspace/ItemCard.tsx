"use client";
import { Banner } from "@/components/ui/Banner";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ExtLink } from "@/components/ui/ExtLink";
import type { RoleName } from "@/config/env";
import { useTx } from "@/hooks/useTx";
import { shortHash } from "@/lib/format";
import { fields } from "@/lib/inbox";
import { mn } from "@/lib/mn";
import { errorMn } from "@/lib/mn-errors";
import type { ManifestItem } from "@/types/manifest";
import type { LedgerState } from "@/types/state";

interface Props { items: ManifestItem[]; s: LedgerState; role: RoleName; blocked?: string }

export function ItemCard({ items, s, role, blocked }: Props) {
  const tx = useTx(role);
  const first = items[0];
  const many = items.length > 1;
  const sign = () =>
    tx.send(many ? { action: "sign", group: first.group } : { action: "sign", id: first.id }, items.map((i) => i.id));
  return (
    <Card className="space-y-3">
      <div className="text-xl font-semibold">{many ? `${items.length} ${first.title.split("·")[0]}· ${first.title.split("·")[1]}` : first.title}</div>
      <ul className="space-y-1 text-base">
        {items.map((i) => (
          <li key={i.id} className="flex flex-wrap items-center gap-x-4 text-slate-700">
            <ExtLink href={i.file}>{mn.openFile}</ExtLink>
            {fields(i, s).map(([k, v]) => <span key={k}>{k}: <b>{v}</b></span>)}
            <span className="font-mono text-sm">{mn.hash}: {shortHash(i.docHash)}</span>
          </li>
        ))}
      </ul>
      <Button disabled={tx.pending || !!blocked} onClick={sign}>
        {tx.pending ? mn.signing : many ? mn.signMany(items.length) : mn.sign}
      </Button>
      {blocked && <p className="text-lg text-amber-800">{blocked}</p>}
      {tx.error && <Banner tone="red">{errorMn(tx.error.code)}</Banner>}
    </Card>
  );
}
