"use client";

import { useEffect, useRef } from "react";
import { registrationApiUrl } from "@/config/registration-api";

const REG_SESSION_KEY = "vendor_registration_analytics_session_id";
const VISITOR_STORAGE_KEY = "sellerslogin_analytics_visitor";

let completedInSession = false;

const createUuid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const getRegistrationEndpoint = () => {
  const base = String(registrationApiUrl || "")
    .trim()
    .replace(/\/+$/, "")
    .replace(/\/v1$/, "");
  if (!base.startsWith("http")) return "";
  return `${base}/website/registration-analytics`;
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

export const getRegistrationSessionId = () => {
  if (typeof window === "undefined") return "";
  try {
    const existing = window.sessionStorage.getItem(REG_SESSION_KEY);
    if (existing) return existing;
    const value = createUuid();
    window.sessionStorage.setItem(REG_SESSION_KEY, value);
    return value;
  } catch {
    return createUuid();
  }
};

const sendRegistrationPayload = (
  payload: Record<string, unknown>,
  useBeacon = false,
) => {
  const endpoint = getRegistrationEndpoint();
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

export interface RegistrationTrackParams {
  stage: string;
  phone?: string;
  countryCode?: string;
  email?: string;
  vendorId?: string;
  businessName?: string;
  planName?: string;
  completed?: boolean;
}

const buildBasePayload = (params: RegistrationTrackParams) => {
  const page =
    typeof window !== "undefined"
      ? `${window.location.pathname || "/"}${window.location.search || ""}`
      : "";
  const url = typeof window !== "undefined" ? window.location.href : "";
  const title = typeof document !== "undefined" ? document.title : "";

  return {
    registrationSessionId: getRegistrationSessionId(),
    visitorId: getVisitorId(),
    page,
    url,
    stage: params.stage,
    title,
    phone: params.phone || "",
    countryCode: params.countryCode || "",
    email: params.email || "",
    vendorId: params.vendorId || "",
    businessName: params.businessName || "",
    planName: params.planName || "",
    referrer: typeof document !== "undefined" ? document.referrer || "" : "",
    language: typeof navigator !== "undefined" ? navigator.language || "" : "",
    timezone:
      typeof Intl !== "undefined"
        ? Intl.DateTimeFormat().resolvedOptions().timeZone || ""
        : "",
    clientUserAgent:
      typeof navigator !== "undefined" ? navigator.userAgent || "" : "",
  };
};

export const markRegistrationCompleted = (params: RegistrationTrackParams) => {
  if (typeof window === "undefined") return;
  completedInSession = true;
  sendRegistrationPayload(
    {
      ...buildBasePayload(params),
      eventType: "completed",
      completed: true,
    },
    true,
  );
  try {
    window.sessionStorage.removeItem(REG_SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
};

export function useRegistrationJourneyTracker(params: RegistrationTrackParams) {
  const {
    stage,
    phone = "",
    countryCode = "",
    email = "",
    vendorId = "",
    businessName = "",
    planName = "",
    completed = false,
  } = params;
  const latestRef = useRef<RegistrationTrackParams>({
    stage,
    phone,
    countryCode,
    email,
    vendorId,
    businessName,
    planName,
    completed,
  });
  const enteredAtRef = useRef<number>(0);
  const lastTrackedKeyRef = useRef<string>("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const currentParams: RegistrationTrackParams = {
      stage,
      phone,
      countryCode,
      email,
      vendorId,
      businessName,
      planName,
      completed,
    };
    latestRef.current = currentParams;

    if (completed) {
      markRegistrationCompleted(currentParams);
      return;
    }

    completedInSession = false;
    const pageKey = `${window.location.pathname}|${stage}`;
    if (lastTrackedKeyRef.current !== pageKey) {
      lastTrackedKeyRef.current = pageKey;
      enteredAtRef.current = Date.now();
    }

    sendRegistrationPayload({
      ...buildBasePayload(currentParams),
      eventType: "step_enter",
      completed: false,
    });
  }, [stage, phone, countryCode, email, vendorId, businessName, planName, completed]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handlePageExit = () => {
      if (completedInSession || latestRef.current.completed) return;
      const elapsed =
        enteredAtRef.current > 0 ? Math.max(0, Date.now() - enteredAtRef.current) : 0;
      sendRegistrationPayload(
        {
          ...buildBasePayload(latestRef.current),
          eventType: "exit",
          durationMs: elapsed,
          completed: false,
        },
        true,
      );
    };

    window.addEventListener("pagehide", handlePageExit);
    return () => {
      window.removeEventListener("pagehide", handlePageExit);
    };
  }, []);
}
