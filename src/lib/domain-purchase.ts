import { NEXT_PUBLIC_ADMIN_APP_URL } from "@/config/variables";

export const DOMAIN_PURCHASE_PATH = "/buy-domain";
export const DOMAIN_REGISTRATION_PATH = "/vendor/registration";
export const DOMAIN_REGISTRATION_ENTRY = `${DOMAIN_REGISTRATION_PATH}?source=domain`;
const FLOW_KEY = "domain-purchase-flow";

export function beginDomainRegistration() {
  sessionStorage.setItem(FLOW_KEY, "registering");
  for (const key of [
    "selectedPlanName",
    "selectedPlanPrice",
    "selectedPlanCurrency",
    "selectedPlanBillingCycle",
    "selectedPlanDisplayedPrice",
  ]) {
    sessionStorage.removeItem(key);
  }
}

export function isDomainRegistration() {
  return (
    typeof window !== "undefined" &&
    sessionStorage.getItem(FLOW_KEY) === "registering"
  );
}

export function clearDomainRegistrationIntent() {
  if (typeof window !== "undefined") sessionStorage.removeItem(FLOW_KEY);
}

export function completeDomainRegistration() {
  sessionStorage.setItem(FLOW_KEY, "registered");
}

export function domainRegistrationToken() {
  return sessionStorage.getItem(FLOW_KEY) === "registered"
    ? sessionStorage.getItem("vendor_auth_token") || ""
    : "";
}

export function adminSignInUrl(destination: "/" | "/credits" = "/") {
  const configured = NEXT_PUBLIC_ADMIN_APP_URL?.trim();
  if (!configured)
    throw new Error("The vendor dashboard URL is not configured.");
  const url = new URL(configured);
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password
  )
    throw new Error("Invalid vendor dashboard configuration.");
  url.pathname = "/sign-in";
  url.search = "";
  url.hash = "";
  url.searchParams.set("redirect", destination);
  return url.toString();
}
