import { Table, Td, Th } from "@/components/ui/Table";
import { mnDesk } from "@/lib/mn-desk";
import type { LedgerState } from "@/types/state";

export function EvidenceQc({ s, onVersions }: { s: LedgerState; onVersions: (batchId: number) => void }) {
  return (
    <Table>
      <thead>
        <tr><Th>Багц</Th><Th>{mnDesk.validVersion}</Th><Th>QC (стандарт/хоосон/давхар)</Th><Th>{mnDesk.qcFail}</Th><Th /><Th /></tr>
      </thead>
      <tbody>
        {s.batches.map((b, i) => {
          const c = s.certs[i].at(-1);
          return (
            <tr key={b.batchNo}>
              <Td>{b.batchNo}</Td>
              <Td>{c ? `v${c.version}` : "—"}</Td>
              <Td>{c ? `${c.qcStandards}/${c.qcBlanks}/${c.qcDuplicates}` : "—"}</Td>
              <Td>{c ? c.qcFailures : "—"}</Td>
              <Td className={c?.qcPass ? "text-teal-700" : "text-amber-700"}>{c ? (c.qcPass ? "✓" : "✗") : ""}</Td>
              <Td>
                {c && (
                  <button className="text-teal-700 underline" onClick={() => onVersions(i)}>
                    {mnDesk.versions}
                  </button>
                )}
              </Td>
            </tr>
          );
        })}
      </tbody>
    </Table>
  );
}
