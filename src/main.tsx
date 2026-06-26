import { bootstrapApp } from "@/bridge/entry";

bootstrapApp().catch((err) => {
  console.error("Failed to bootstrap app:", err);
});
