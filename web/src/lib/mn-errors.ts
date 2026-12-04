/** Every custom error of the ledger contract, as one Mongolian sentence. */
export const ERROR_MN: Record<string, string> = {
  NothingNew: "Шинэ метр алга: энэ файлын бүх метр аль хэдийн бүртгэгдсэн.",
  BadFile: "Файлыг уншиж чадсангүй. Hole, From, To баганатай Excel эсвэл CSV оруулна уу.",
  NotRole: "Энэ үйлдлийг хийх эрх таны үүрэгт байхгүй.",
  NotContiguous: "Энэ интервал аль хэдийн бүртгэгдсэн эсвэл завсар үлдсэн. Метрийг давхар тоолохгүй.",
  SamplesBeyondSignedDepth: "Гүйцэтгэгчийн баталгаажуулсан гүнээс цааших дээжийг бүртгэхгүй.",
  ReasonRequired: "Засвар бүр шалтгаантай байх ёстой. Хуучин хувилбар устахгүй.",
  ConditionsNotMet: "Өгөгдлийн нөхцөл биелээгүй тул акт батлах боломжгүй.",
  StaleRevision: "Бүртгэл өөрчлөгдсөн байна. Хуудсыг шинэчлээд дахин оролдоно уу.",
  WrongStatus: "Үе шатны одоогийн төлөвт энэ үйлдэл хийгдэхгүй.",
  MilestoneClosed: "Үе шат хаагдсан тул бүртгэл нэмэх боломжгүй.",
  UnknownId: "Ийм дугаартай бүртгэл олдсонгүй.",
  InvalidInput: "Оруулсан утга буруу байна.",
  AlreadyDone: "Энэ үйлдэл аль хэдийн хийгдсэн.",
  NotReceived: "Дээжийг лаборатори хүлээн аваагүй байна.",
  EscrowMissing: "Эскроу санхүүжээгүй байна.",
  TransferFailed: "Шилжүүлэг амжилтгүй боллоо.",
  NotAllowed: "Энэ баримтыг энэ үүрэг зурах боломжгүй.",
};

export const errorMn = (code: string) => ERROR_MN[code] ?? `Алдаа: ${code}`;
