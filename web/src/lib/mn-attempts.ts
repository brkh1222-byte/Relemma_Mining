export const mnAttempts = {
  title: "Дүрэм зөрчих оролдлого",
  banner: "Ухаалаг гэрээ татгалзлаа",
  running: "Гэрээнээс асууж байна…",
  allowed: "Одоо энэ үйлдэл зөвшөөрөгдөнө",
  footer: (addr: string) => `Энэ шалгалтыг ухаалаг гэрээ хийсэн (eth_call) · ${addr}`,
  none: "Энэ үүрэгт оролдлого байхгүй",
};

export const ATTEMPT_UI: Record<string, { label: string; message: string }> = {
  "company-records-metres": {
    label: "Өрөмдсөн метрийг өөрөө бүртгэх",
    message: "Метрийг зөвхөн өрөмдлөгийн гүйцэтгэгч өөрийн гарын үсгээр бүртгэнэ.",
  },
  "dispatch-undrilled": {
    label: "Өрөмдөөгүй гүнээс дээж илгээх",
    message: "Гүйцэтгэгчийн баталгаажуулсан гүнээс (330 м) цааших дээжийг бүртгэхгүй.",
  },
  "double-report": {
    label: "Нэг интервалыг хоёр удаа тайлагнах",
    message: "Энэ интервал аль хэдийн бүртгэгдсэн. Метрийг давхар тоолохгүй.",
  },
  "cert-no-reason": {
    label: "Гэрчилгээг шалтгаангүйгээр солих",
    message: "Засвар бүр шалтгаантай байх ёстой. Хуучин хувилбар устахгүй.",
  },
  "sign-early": {
    label: "Нөхцөл биелээгүй байхад акт батлах",
    message: "Өгөгдлийн нөхцөл биелээгүй тул акт батлах боломжгүй.",
  },
};

export const ATTEMPTS_BY_ROLE: Record<string, string[]> = {
  geologist: ["company-records-metres", "dispatch-undrilled"],
  contractor: ["double-report"],
  lab: ["cert-no-reason"],
  qp: ["sign-early"],
  investor: [],
};
