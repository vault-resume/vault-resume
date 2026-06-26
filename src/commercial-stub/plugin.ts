import type { AppHooks } from "@/core/base-hooks";

export interface CommercialPlugin {
  install: (ctx: {
    injectHooks: (partial: Partial<AppHooks>) => void;
  }) => void;
}

const commercialPlugin: CommercialPlugin = {
  install() {
    // no-op stub for selfhosted builds
  },
};

export default commercialPlugin;
