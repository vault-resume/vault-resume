import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { StrictMode } from "react";
import { CoreApp } from "@/core/app";
import { injectHooks } from "@/core/base-hooks";
import "@/index.css";

/**
 * Bridge layer — extension point for commercial plugin (injected by vault-resume-commercial).
 * Selfhosted builds use commercial-stub (no-op).
 */
export async function bootstrapApp(): Promise<void> {
  const rootEl = document.getElementById("root");
  if (!rootEl) throw new Error("Root element not found");

  const isOfficial = import.meta.env.VITE_PUBLIC_DEPLOY_MODE === "official";

  if (isOfficial) {
    const { default: commercialPlugin } = await import(
      "@/commercial/plugin"
    );
    commercialPlugin.install({ injectHooks });
  }

  createRoot(rootEl).render(
    createElement(StrictMode, null, createElement(CoreApp)),
  );
}
