import { createContext, useContext, type ReactNode } from "react";
import { getHooks, type AppHooks } from "./base-hooks";

const HooksContext = createContext<AppHooks>(getHooks());

export function HooksProvider({
  hooks,
  children,
}: {
  hooks?: Partial<AppHooks>;
  children: ReactNode;
}) {
  const merged = getHooks();
  if (hooks) {
    if (hooks.quota) Object.assign(merged.quota, hooks.quota);
    if (hooks.auth) Object.assign(merged.auth, hooks.auth);
    if (hooks.ad) Object.assign(merged.ad, hooks.ad);
  }
  return (
    <HooksContext.Provider value={merged}>{children}</HooksContext.Provider>
  );
}

export function useAppHooks(): AppHooks {
  return useContext(HooksContext);
}
