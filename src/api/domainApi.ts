import { registrationApiUrl } from "@/config/registration-api";

export type DomainPrice = {
  customerAmount: number | null;
  customerCurrency: string;
};
export type DomainResult = {
  domainName: string;
  unicodeDomainName?: string;
  tld: string;
  status: string;
  period: number;
  isPremium: boolean;
  isDocumentRequired: boolean;
  liveVerified?: boolean;
  pricing: DomainPrice;
  renewalPricing?: DomainPrice | null;
};
export type DomainQuote = {
  quoteId: string;
  domainName: string;
  period: number;
  expiresAt: string;
  pricing: DomainPrice;
};
export type DomainWallet = { availableCredits: number; currency: string };
export type DomainOrder = {
  orderId: string;
  domainName: string;
  status: string;
  amount: number;
  currency: string;
};
export type DomainAttribute = {
  name?: string;
  key?: string;
  label?: string;
  description?: string;
  required?: boolean;
  isRequired?: boolean;
  options?: (string | { value?: string; label?: string; name?: string })[];
  values?: DomainAttribute["options"];
};
export type DomainCatalogue = {
  registrationPeriods: number[];
  attributes?: DomainAttribute[];
  capabilities?: { requiresTrustee?: boolean; mayRequireDocument?: boolean };
};

export class DomainApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code: string,
    public orderFailed = false,
  ) {
    super(message);
  }
}

export async function domainRequest<T>(
  path: string,
  options: {
    token?: string;
    body?: unknown;
    key?: string;
    signal?: AbortSignal;
  } = {},
): Promise<T> {
  if (!registrationApiUrl) throw new Error("Domain service is not configured.");
  const base = registrationApiUrl.replace(/\/+$/, "").replace(/\/v1$/, "");
  const headers = new Headers();
  if (options.token) headers.set("Authorization", `Bearer ${options.token}`);
  if (options.body !== undefined)
    headers.set("Content-Type", "application/json");
  if (options.key) headers.set("Idempotency-Key", options.key);
  const response = await fetch(`${base}/v1/domain${path}`, {
    method: options.body === undefined ? "GET" : "POST",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store",
    signal: options.signal,
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.success) {
    const code = String(payload?.code || "");
    const message =
      response.status === 401
        ? "Your session has expired. Please sign in through the vendor dashboard."
        : response.status >= 500
          ? "The domain service is temporarily unavailable. Please try again shortly."
        : response.status === 402
          ? "Add credits in your vendor dashboard to continue."
          : response.status === 429
            ? "Too many requests. Please wait a moment and try again."
            : response.status === 403
              ? "Complete your vendor registration or sign in to your dashboard."
              : response.status === 400
                ? "Check your domain or contact details and try again."
                : "The domain request could not be completed. Please try again.";
    throw new DomainApiError(
      message,
      response.status,
      code,
      payload?.data?.status === "FAILED",
    );
  }
  return payload.data as T;
}
