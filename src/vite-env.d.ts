/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PUBLIC_DEPLOY_MODE: "local" | "official";
  readonly VITE_PUBLIC_API_PREFIX: string;
  readonly VITE_PUBLIC_RSA_PUBLIC_KEY: string;
  readonly VITE_PUBLIC_APP_NAME: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare const __DEPLOY_MODE__: "local" | "official";
declare const __IS_OFFICIAL_DEPLOY__: boolean;
