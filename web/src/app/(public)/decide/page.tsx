import { Suspense } from "react";
import { DecideCard } from "@/components/features/decide/DecideCard";

export default function Decide() {
  return (
    <Suspense fallback={null}>
      <DecideCard />
    </Suspense>
  );
}
