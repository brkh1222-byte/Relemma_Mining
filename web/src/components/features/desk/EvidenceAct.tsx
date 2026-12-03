import { ExtLink } from "@/components/ui/ExtLink";
import { VerifyButton } from "@/components/ui/VerifyButton";
import { useManifest } from "@/hooks/useManifest";
import { dateTime, shortAddr } from "@/lib/format";
import { mnDesk } from "@/lib/mn-desk";
import type { LedgerState } from "@/types/state";

export function EvidenceAct({ s }: { s: LedgerState }) {
  const { data } = useManifest();
  const act = data?.items.find((i) => i.id === "acceptance");
  const m = s.summary;
  return (
    <div className="space-y-1">
      {act && (
        <p className="flex gap-4">
          <ExtLink href={act.file}>{act.title}</ExtLink>
          {s.conditions.accepted && <VerifyButton file={act.file} expected={m.acceptanceDocHash} />}
        </p>
      )}
      {s.conditions.accepted ? (
        <p>
          {mnDesk.revision}: <b>{m.acceptedRevision}</b> · {shortAddr(m.parties.qp)} · {dateTime(m.acceptedAt)}
        </p>
      ) : (
        <p className="text-slate-600">{mnDesk.unsigned}. Одоогийн ревизи: {m.revision}</p>
      )}
    </div>
  );
}
