import { Card, H2 } from "@/components/ui/Card";
import { ExtLink } from "@/components/ui/ExtLink";
import { Table, Td, Th } from "@/components/ui/Table";
import { VerifyButton } from "@/components/ui/VerifyButton";
import { metres } from "@/lib/format";
import { mnRecord } from "@/lib/mn-pages";
import type { Manifest } from "@/types/manifest";
import type { JournalEntry, LedgerState } from "@/types/state";

export function RecordHoles({ s, journal, manifest }: { s: LedgerState; journal: JournalEntry[]; manifest: Manifest }) {
  const file = (id: string) => manifest.items.find((i) => i.id === id)?.file ?? null;
  return (
    <Card>
      <H2>{mnRecord.holes}</H2>
      <Table>
        <thead><tr><Th>Цооног</Th><Th>{mnRecord.depth}</Th><Th>{mnRecord.shifts}</Th><Th>Дээж</Th><Th>{mnRecord.validCert}</Th><Th>{mnRecord.claim}</Th></tr></thead>
        <tbody>
          {s.holes.map((h, id) => {
            const cert = s.certs[id].at(-1);
            const certFile = cert ? file(`cert-${s.batches[id].batchNo}-v${cert.version}`) : null;
            const claimFile = file(`claim-${h.name}`);
            return (
              <tr key={h.name}>
                <Td>{h.name}</Td>
                <Td>{metres(h.signedCm)} м</Td>
                <Td>{journal.filter((e) => e.kind === 2 && e.refA === id).length}</Td>
                <Td>{s.batches[id].dispatched}</Td>
                <Td>
                  {cert && <ExtLink href={certFile}>{cert.certNo} v{cert.version}</ExtLink>}
                  {cert && certFile && <> <VerifyButton file={certFile} expected={cert.docHash} /></>}
                </Td>
                <Td>
                  {claimFile && <ExtLink href={claimFile}>CSV</ExtLink>}
                  {claimFile && <> <VerifyButton file={claimFile} expected={h.claimDocHash} /></>}
                </Td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </Card>
  );
}
