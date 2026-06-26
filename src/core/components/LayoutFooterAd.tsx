import { lazy, Suspense } from "react";
import { isOfficialDeploy } from "@/core/base-hooks";

const CommercialAdSlot = isOfficialDeploy()
  ? lazy(() =>
      import("@/commercial/ad/CommercialAdSlot").then((m) => ({
        default: m.CommercialAdSlot,
      })),
    )
  : () => null;

export function LayoutFooterAd() {
  if (!isOfficialDeploy()) return null;

  return (
    <Suspense fallback={null}>
      <CommercialAdSlot />
    </Suspense>
  );
}
