import type { RoleName } from "@/config/env";

export const ROLE_ORDER: RoleName[] = ["contractor", "geologist", "lab", "qp", "investor"];

/** Static class strings so Tailwind can see them. */
export const ROLE_STYLE: Record<RoleName, { bg: string; dot: string; text: string; ring: string }> = {
  contractor: { bg: "bg-orange-600", dot: "bg-orange-600", text: "text-orange-700", ring: "border-orange-600" },
  geologist: { bg: "bg-blue-600", dot: "bg-blue-600", text: "text-blue-700", ring: "border-blue-600" },
  lab: { bg: "bg-purple-700", dot: "bg-purple-700", text: "text-purple-700", ring: "border-purple-700" },
  qp: { bg: "bg-green-700", dot: "bg-green-700", text: "text-green-700", ring: "border-green-700" },
  investor: { bg: "bg-[#0f2342]", dot: "bg-[#0f2342]", text: "text-[#0f2342]", ring: "border-[#0f2342]" },
};
