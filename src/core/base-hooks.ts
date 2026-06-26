export interface QuotaControl {
  checkCreateResumeAllow: () => boolean;
  getRemainingQuota: () => number | null;
  getQuotaMessage: () => string | null;
  onResumeCreated?: () => void;
}

export interface AuthControl {
  isPremium: () => boolean;
  getExpiryDate: () => Date | null;
  restoreLicense: (token: string) => Promise<boolean>;
}

export interface AdControl {
  shouldShowAd: () => boolean;
}

export interface AppHooks {
  quota: QuotaControl;
  auth: AuthControl;
  ad: AdControl;
}

const defaultHooks: AppHooks = {
  quota: {
    checkCreateResumeAllow: () => true,
    getRemainingQuota: () => null,
    getQuotaMessage: () => null,
  },
  auth: {
    isPremium: () => true,
    getExpiryDate: () => null,
    restoreLicense: async () => true,
  },
  ad: {
    shouldShowAd: () => false,
  },
};

let injectedHooks: Partial<AppHooks> = {};

export function injectHooks(partial: Partial<AppHooks>): void {
  injectedHooks = { ...injectedHooks, ...partial };
}

export function getHooks(): AppHooks {
  return {
    quota: { ...defaultHooks.quota, ...injectedHooks.quota },
    auth: { ...defaultHooks.auth, ...injectedHooks.auth },
    ad: { ...defaultHooks.ad, ...injectedHooks.ad },
  };
}

export function useQuotaControl(): QuotaControl {
  return getHooks().quota;
}

export function useAuthControl(): AuthControl {
  return getHooks().auth;
}

export function useAdControl(): AdControl {
  return getHooks().ad;
}

export function isOfficialDeploy(): boolean {
  return import.meta.env.VITE_PUBLIC_DEPLOY_MODE === "official";
}
