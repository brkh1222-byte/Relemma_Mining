"use client";
import { useState } from "react";
import { Banner } from "@/components/ui/Banner";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { useRole } from "@/hooks/useRole";
import { useTx } from "@/hooks/useTx";
import { approveBlock } from "@/lib/derive";
import { errorMn } from "@/lib/mn-errors";
import { shortAddr, tokens } from "@/lib/format";
import { mn } from "@/lib/mn";
import { mnDesk } from "@/lib/mn-desk";
import type { LedgerState } from "@/types/state";
import { ApproveResult, type Balances } from "./ApproveResult";

export function DecisionBlock({ s }: { s: LedgerState }) {
  const [role] = useRole();
  const tx = useTx("investor");
  const [confirm, setConfirm] = useState(false);
  const [before, setBefore] = useState<Balances | null>(null);
  const reason = approveBlock(s, role);
  const enabled = role === "investor" && s.summary.status === 2 && !tx.pending;

  async function go() {
    setBefore(s.balances);
    setConfirm(false);
    await tx.send({ action: "approveFunding" });
  }
  return (
    <Card className="space-y-3">
      <Button kind="teal" disabled={!enabled} onClick={() => setConfirm(true)} className="w-full py-4 text-xl">
        {tx.pending ? mn.signing : mnDesk.approve}
      </Button>
      {s.summary.status !== 3 && reason && <p className="text-lg text-amber-800">{reason}</p>}
      {tx.error && <Banner tone="red">{errorMn(tx.error.code)}</Banner>}
      {before && tx.result && s.summary.status === 3 && (
        <ApproveResult s={s} before={before} hash={tx.result.hash} />
      )}
      {confirm && (
        <Modal title={mnDesk.confirmTitle} onClose={() => setConfirm(false)}>
          <p className="text-xl">₮{tokens(s.summary.amount)} mMNT</p>
          <p className="mb-4 text-lg">{mnDesk.recipient}: {shortAddr(s.summary.parties.company)}</p>
          <div className="flex gap-3">
            <Button kind="teal" onClick={go}>{mnDesk.confirm}</Button>
            <Button kind="ghost" onClick={() => setConfirm(false)}>{mnDesk.cancel}</Button>
          </div>
        </Modal>
      )}
    </Card>
  );
}
