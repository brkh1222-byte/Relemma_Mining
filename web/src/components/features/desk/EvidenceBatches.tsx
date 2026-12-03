import { RoleDot } from "@/components/ui/RoleDot";
import { Table, Td, Th } from "@/components/ui/Table";
import { dateTime, shortAddr } from "@/lib/format";
import { mnDesk } from "@/lib/mn-desk";
import type { LedgerState } from "@/types/state";

/** Row 2 (received) and row 3 (assayed) evidence, one table per batch. */
export function EvidenceBatches({ s, mode }: { s: LedgerState; mode: "received" | "assayed" }) {
  const lab = s.addresses.roles.lab;
  return (
    <Table>
      <thead>
        <tr>
          <Th>Багц</Th><Th>{mnDesk.dispatched}</Th><Th>{mnDesk.received}</Th>
          {mode === "received" ? <><Th>Гарын үсэг</Th><Th>Цаг</Th></> : <Th>{mnDesk.cert}</Th>}
        </tr>
      </thead>
      <tbody>
        {s.batches.map((b, i) => {
          const cert = s.certs[i].at(-1);
          return (
            <tr key={b.batchNo}>
              <Td>{b.batchNo}</Td><Td>{b.dispatched}</Td><Td>{b.received}</Td>
              {mode === "received" ? (
                <>
                  <Td><RoleDot role="lab" /> {shortAddr(lab)}</Td><Td>{dateTime(b.receivedAt)}</Td>
                </>
              ) : (
                <Td className={cert ? "" : "text-amber-800"}>{cert ? `${cert.certNo} v${cert.version}` : mnDesk.noCert}</Td>
              )}
            </tr>
          );
        })}
      </tbody>
    </Table>
  );
}
