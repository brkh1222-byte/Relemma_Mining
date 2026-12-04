import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

const FIXED = new Date("2026-10-01T00:00:00Z");

/** One-page English PDF. Fixed metadata so output bytes are deterministic. */
export async function makePdf(title: string, lines: string[]) {
  const doc = await PDFDocument.create();
  doc.setTitle(title);
  doc.setProducer("Relemma demo (fictional)");
  doc.setCreator("Relemma demo (fictional)");
  doc.setCreationDate(FIXED);
  doc.setModificationDate(FIXED);
  const page = doc.addPage([595, 842]);
  const font = await doc.embedFont(StandardFonts.Courier);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  page.drawText(title, { x: 50, y: 790, size: 18, font: bold, color: rgb(0.06, 0.14, 0.26) });
  page.drawText("DEMO DOCUMENT - SHARYN GOL 2020 DRILLING DATA", { x: 50, y: 770, size: 9, font: bold, color: rgb(0.7, 0.3, 0) });
  lines.forEach((l, i) => page.drawText(l, { x: 50, y: 740 - i * 15, size: 10, font }));
  return doc.save({ useObjectStreams: false });
}
