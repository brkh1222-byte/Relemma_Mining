"use client";
import useSWR from "swr";
import { ExtLink } from "@/components/ui/ExtLink";
import { Modal } from "@/components/ui/Modal";
import { Pill } from "@/components/ui/Pill";
import { VerifyButton } from "@/components/ui/VerifyButton";
import { useManifest } from "@/hooks/useManifest";
import { getJson } from "@/lib/api-client";
import { dateTime, shortAddr, txUrl } from "@/lib/format";
import { mnDesk } from "@/lib/mn-desk";
import type { LedgerState } from "@/types/state";

export function VersionHistory({ s, batchId, onClose }: { s: LedgerState; batchId: number; onClose: () => void }) {
  const { data: txs } = useSWR<Record<string, string>>(`/api/cert-tx?batchId=${batchId}`, getJson);
  const { data: manifest } = useManifest();
  const versions = [...s.certs[batchId]].reverse();
  const doc = (v: number) =>
    manifest?.items.find((i) => i.action === "issueCertificate" && i.args.batchId === batchId && i.args.version === v);
  return (
    <Modal title={`${s.batches[batchId].batchNo} · ${mnDesk.versions}`} onClose={onClose}>
      <div className="space-y-4">
        {versions.map((c, idx) => {
          const valid = idx === 0;
          const hash = txs?.[c.version];
          return (
            <div key={c.version} className={`rounded-lg border-2 p-4 ${valid ? "border-teal-600" : "border-slate-300"}`}>
              <div className="mb-2 flex items-center gap-3">
                <span className={`text-xl font-semibold ${valid ? "" : "line-through text-slate-500"}`}>
                  {c.certNo} · v{c.version}
                </span>
                <Pill tone={valid ? "teal" : "amber"}>{valid ? mnDesk.validTag : mnDesk.supersededTag}</Pill>
              </div>
              {c.reason && <p className="mb-1"><b>{mnDesk.reason}:</b> {c.reason}</p>}
              <p className="text-slate-700">
                QC: {c.qcStandards}/{c.qcBlanks}/{c.qcDuplicates}, {mnDesk.qcFail}: {c.qcFailures} · {c.qcPass ? "✓" : "✗"}
              </p>
              <p className="text-slate-700">
                {shortAddr(s.addresses.roles.lab)} · {dateTime(c.issuedAt)}
              </p>
              <p className="flex gap-4">
                <ExtLink href={doc(c.version)?.file ?? null}>PDF</ExtLink>
                {doc(c.version) && <VerifyButton file={doc(c.version)!.file} expected={c.docHash} />}
                {hash && <ExtLink href={txUrl(s.chain.explorer, hash)}>{hash.slice(0, 12)}…</ExtLink>}
              </p>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}
