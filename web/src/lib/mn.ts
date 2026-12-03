import type { RoleName } from "@/config/env";

export const ROLE_LABEL: Record<RoleName, string> = {
  contractor: "Өрөмдлөгийн гүйцэтгэгч",
  geologist: "Хайгуулын компанийн геологич",
  lab: "Итгэмжлэгдсэн лаборатори",
  qp: "Бие даасан геологич",
  investor: "Хөрөнгө оруулагч",
};

export const mn = {
  now: "Одоо",
  fictional: "ЖИШЭЭ ӨГӨГДӨЛ",
  contract: "Гэрээ",
  loading: "Ачаалж байна…",
  loadError: "Блокчэйнээс уншиж чадсангүй",
  workspaceOf: (role: string) => `${role}-ийн ажлын талбар`,
  waiting: "Гарын үсэг хүлээж буй баримт",
  mine: "Миний бүртгэсэн",
  nothingWaiting: "Гарын үсэг хүлээж буй баримт алга",
  sign: "Гарын үсэг зурж бүртгэх",
  signMany: (n: number) => `${n} тайланд гарын үсэг зурах`,
  signing: "Гарын үсэг зурж байна…",
  openFile: "Баримт нээх",
  hash: "Хэш",
  tx: "Гүйлгээ",
  actBlocked: "Өгөгдлийн нөхцөл бүрэн биелээгүй тул акт баталгаажуулах боломжгүй",
  showMore: (n: number) => `…болон өөр ${n} бүртгэл`,
  fields: "Бүртгэгдэх талбарууд",
};
