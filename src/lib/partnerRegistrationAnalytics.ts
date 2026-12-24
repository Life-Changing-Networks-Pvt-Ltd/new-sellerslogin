"use client";

import { useEffect, useRef } from "react";
import { NEXT_PUBLIC_API_URL } from "@/config/variables";

const PARTNER_REG_SESSION_KEY = "partner_registration_analytics_session_id";
const VISITOR_STORAGE_KEY = "sellerslogin_analytics_visitor";

let partnerCompletedInSession = false;

const createUuid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const getPartnerAnalyticsEndpoint = () => {
  const configured = String(
    NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_PUBLIC_API_URL || "",
  )
    .trim()
    .replace(/\/+$/, "")
    .replace(/\/v1$/, "");
  if (configured.startsWith("http")) {
    return `${configured}/website/partner-registration-analytics`;
  }
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") {
      return "http://localhost:8081/api/website/partner-registration-analytics";
    }
    return "https://api.sellerslogin.com/api/website/partner-registration-analytics";
  }
  return "";
};

const getVisitorId = () => {
  if (typeof window === "undefined") return "";
  try {
    const existing = window.localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing) return existing;
    const value = createUuid();
    window.localStorage.setItem(VISITOR_STORAGE_KEY, value);
    return value;
  } catch {
    return "";
  }
};

export const getPartnerRegistrationSessionId = () => {
  if (typeof window === "undefined") return "";
  try {
    const existing = window.sessionStorage.getItem(PARTNER_REG_SESSION_KEY);
    if (existing) return existing;
    const value = createUuid();
    window.sessionStorage.setItem(PARTNER_REG_SESSION_KEY, value);
    return value;
  } catch {
    return createUuid();
  }
};

const readUtmParams = () => {
  if (typeof window === "undefined") return {};
  try {
    const q = new URLSearchParams(window.location.search || "");
    return {
      utmSource: q.get("utm_source") || "",
      utmMedium: q.get("utm_medium") || "",
      utmCampaign: q.get("utm_campaign") || "",
      utmTerm: q.get("utm_term") || "",
      utmContent: q.get("utm_content") || "",
    };
  } catch {
    return {};
  }
};

export interface PartnerTrackParams {
  eventType?: string;
  stage: string;
  name?: string;
  email?: string;
  phone?: string;
  enteredCity?: string;
  planGroup?: string;
  commissionRate?: number;
  youtubeProfile?: string;
  youtubeSubscribers?: number;
  instagramProfile?: string;
  instagramFollowers?: number;
  partnerId?: string;
  alreadyMember?: boolean;
  emailOtpVerified?: boolean;
  whatsappOtpVerified?: boolean;
  completed?: boolean;
  message?: string;
  durationMs?: number;
  metadata?: Record<string, unknown>;
}

const buildPartnerPayload = (params: PartnerTrackParams) => {
  const page =
    typeof window !== "undefined"
      ? `${window.location.pathname || "/"}${window.location.search || ""}`
      : "";
  const url = typeof window !== "undefined" ? window.location.href : "";
  const title = typeof document !== "undefined" ? document.title : "";

  return {
    registrationSessionId: getPartnerRegistrationSessionId(),
    visitorId: getVisitorId(),
    page,
    url,
    title,
    referrer: typeof document !== "undefined" ? document.referrer || "" : "",
    language: typeof navigator !== "undefined" ? navigator.language || "" : "",
    timezone:
      typeof Intl !== "undefined"
        ? Intl.DateTimeFormat().resolvedOptions().timeZone || ""
        : "",
    screen:
      typeof window !== "undefined"
        ? { width: window.screen?.width || 0, height: window.screen?.height || 0 }
        : undefined,
    viewport:
      typeof window !== "undefined"
        ? { width: window.innerWidth || 0, height: window.innerHeight || 0 }
        : undefined,
    clientUserAgent:
      typeof navigator !== "undefined" ? navigator.userAgent || "" : "",
    ...readUtmParams(),
    ...params,
    eventType: params.eventType || "step_enter",
  };
};

const sendPartnerPayload = (
  payload: Record<string, unknown>,
  useBeacon = false,
) => {
  const endpoint = getPartnerAnalyticsEndpoint();
  if (!endpoint) return;
  const body = JSON.stringify(payload);
  if (useBeacon && typeof navigator !== "undefined" && navigator.sendBeacon) {
    navigator.sendBeacon(endpoint, new Blob([body], { type: "application/json" }));
    return;
  }
  void fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => undefined);
};

export const trackPartnerActivity = (
  params: PartnerTrackParams,
  useBeacon = false,
) => {
  if (typeof window === "undefined") return;
  if (params.completed || params.eventType === "completed") {
    partnerCompletedInSession = true;
  }
  sendPartnerPayload(buildPartnerPayload(params), useBeacon);
  if (params.completed || params.eventType === "completed") {
    try {
      window.sessionStorage.removeItem(PARTNER_REG_SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
  }
};

export function usePartnerJourneyExitTracker(params: PartnerTrackParams) {
  const latestRef = useRef<PartnerTrackParams>(params);
  const enteredAtRef = useRef<number>(0);

  useEffect(() => {
    latestRef.current = params;
    if (enteredAtRef.current === 0) {
      enteredAtRef.current = Date.now();
    }
    if (params.completed) {
      partnerCompletedInSession = true;
    } else {
      partnerCompletedInSession = false;
    }
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    enteredAtRef.current = Date.now();

    const handleExit = () => {
      if (partnerCompletedInSession || latestRef.current.completed) return;
      const elapsed =
        enteredAtRef.current > 0
          ? Math.max(0, Date.now() - enteredAtRef.current)
          : 0;
      sendPartnerPayload(
        buildPartnerPayload({
          ...latestRef.current,
          eventType: "exit",
          durationMs: elapsed,
          completed: false,
        }),
        true,
      );
    };

    window.addEventListener("pagehide", handleExit);
    return () => {
      window.removeEventListener("pagehide", handleExit);
    };
  }, []);
}
