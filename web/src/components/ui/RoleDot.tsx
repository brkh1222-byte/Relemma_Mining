import type { RoleName } from "@/config/env";
import { ROLE_LABEL } from "@/lib/mn";
import { ROLE_STYLE } from "@/lib/roles";

export function RoleDot({ role }: { role: RoleName }) {
  return (
    <span
      title={ROLE_LABEL[role]}
      className={`inline-block h-3 w-3 rounded-full ${ROLE_STYLE[role].dot}`}
    />
  );
}
