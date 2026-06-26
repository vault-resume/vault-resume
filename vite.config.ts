import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import fs from "node:fs";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const isOfficial = env.VITE_PUBLIC_DEPLOY_MODE === "official";

  const commercialFromNode = path.resolve(
    __dirname,
    "node_modules/@resume-forge/commercial/src",
  );
  const commercialStub = path.resolve(__dirname, "src/commercial-stub");

  let commercialRoot = commercialStub;
  if (isOfficial) {
    if (!fs.existsSync(path.join(commercialFromNode, "plugin.ts"))) {
      throw new Error(
        "@resume-forge/commercial not installed. Run: npm run official:install",
      );
    }
    commercialRoot = commercialFromNode;
  }

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: [
        { find: "@/commercial", replacement: commercialRoot },
        { find: "@", replacement: path.resolve(__dirname, "./src") },
      ],
    },
    define: {
      __DEPLOY_MODE__: JSON.stringify(env.VITE_PUBLIC_DEPLOY_MODE ?? "local"),
      __IS_OFFICIAL_DEPLOY__: isOfficial,
    },
    optimizeDeps: {
      exclude: ["@electric-sql/pglite"],
    },
    worker: {
      format: "es",
    },
    build: {
      target: "esnext",
    },
  };
});
