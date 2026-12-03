import { ExtLink } from "@/components/ui/ExtLink";
import { Table, Td, Th } from "@/components/ui/Table";
import { useManifest } from "@/hooks/useManifest";
import { metres } from "@/lib/format";
import { mnDesk } from "@/lib/mn-desk";
import type { LedgerState } from "@/types/state";

export function EvidenceMetres({ s }: { s: LedgerState }) {
  const { data } = useManifest();
  const docs = (holeId: number) =>
    (data?.items ?? []).filter((i) => i.action === "recordShifts" && i.args.holeId === holeId
      && s.holes[holeId].signedCm >= Number(i.args.toCm));
  return (
    <>
      <Table>
        <thead><tr><Th>Цооног</Th><Th>{mnDesk.claimed}</Th><Th>{mnDesk.signed}</Th><Th>{mnDesk.diff}</Th></tr></thead>
        <tbody>
          {s.holes.map((h) => {
            const d = h.signedCm - h.claimedCm;
            return (
              <tr key={h.name} className={d ? "bg-amber-50" : ""}>
                <Td>{h.name}</Td><Td>{metres(h.claimedCm)} м</Td><Td>{metres(h.signedCm)} м</Td>
                <Td className={d ? "font-semibold text-amber-800" : ""}>{d ? `${metres(d)} м` : "—"}</Td>
              </tr>
            );
          })}
        </tbody>
      </Table>
      <p className="mt-2 text-slate-600">Ээлжийн тайлан: {s.summary.shiftCount}</p>
      {s.holes.map((h, id) => (
        <details key={h.name} className="mt-1">
          <summary className="cursor-pointer">{h.name} · {docs(id).length} ээлжийн баримт</summary>
          <p className="flex flex-wrap gap-x-3 gap-y-1 py-1 text-sm">
            {docs(id).map((d) => <ExtLink key={d.id} href={d.file}>{d.id.split("-").pop()}</ExtLink>)}
          </p>
        </details>
      ))}
    </>
  );
}
