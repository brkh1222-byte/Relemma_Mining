import { Banner } from "@/components/ui/Banner";
import { ExtLink } from "@/components/ui/ExtLink";
import { tokens, txUrl } from "@/lib/format";
import { mnDesk } from "@/lib/mn-desk";
import type { LedgerState } from "@/types/state";

export interface Balances { escrow: string; company: string }

export function ApproveResult({ s, before, hash }: { s: LedgerState; before: Balances; hash: string }) {
  const now = s.balances;
  return (
    <Banner tone="teal">
      <div className="font-semibold">{mnDesk.doneTitle}</div>
      <div>{mnDesk.escrow}: {tokens(before.escrow)} → {tokens(now.escrow)} mMNT</div>
      <div>{mnDesk.company}: {tokens(before.company)} → {tokens(now.company)} mMNT</div>
      <ExtLink href={txUrl(s.chain.explorer, hash)}>{hash.slice(0, 18)}…</ExtLink>
    </Banner>
  );
}
