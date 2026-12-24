"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, Search, Check, X } from "lucide-react";
import { useDispatch } from "react-redux";
import Swal from "sweetalert2";
import { Input } from "@/components/ui/input";
import { NEXT_PUBLIC_ADMIN_APP_URL, NEXT_PUBLIC_SUPPORT_EMAIL } from "@/config/variables";
import { registrationApiUrl } from "@/config/registration-api";
import { useRegistrationJourneyTracker } from "@/lib/registrationAnalytics";
import { clearDomainRegistrationIntent } from "@/lib/domain-purchase";
import type { AppDispatch } from "@/store";
import {
  resetOtpState,
  sendEmailOtp,
  sendOtp,
  verifyEmailOtp,
  verifyOtp,
} from "@/store/slices/authSlice";

type RegistrationStage = "phone-entry" | "phone-otp" | "email-entry" | "email-otp";
type StepStatus = "complete" | "current" | "pending";

interface CountryOption {
  code: string;
  dialCode: string;
  flagUrl: string;
  name: string;
}

const mainSiteUrl =  "/";
const adminLoginUrl =
  NEXT_PUBLIC_ADMIN_APP_URL || "/sign-in?redirect=%2F";
const supportEmail = NEXT_PUBLIC_SUPPORT_EMAIL || "";
const vendorOverviewUrl = "/vendor";
const newTabProps = {
  target: "_blank",
  rel: "noreferrer",
};
const emptyPhoneOtp = ["", "", "", "", "", ""];
const emptyEmailOtp = ["", "", "", "", "", ""];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VENDOR_REG_META_KEY = "vendor_registration_meta_v1";
const VENDOR_REG_DRAFT_KEY = "vendor_registration_draft_v1";
const REFERRAL_KEY = "vendor_partner_referral_v1";
const validReferral = (code: string) => /^[A-Z0-9]{4,15}$/.test(code);
type Referral = { code: string; link: string; click: string };
async function checkReferral(code: string): Promise<boolean | null> {
  if (!registrationApiUrl) return null;
  try {
    const response = await fetch(registrationApiUrl.replace(/\/+$/, "") + "/affiliate/public/referral/check", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }), signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    const data = await response.json();
    return typeof data.valid === "boolean" ? data.valid : null;
  } catch { return null; }
}
async function trackReferral(ref: Referral): Promise<Referral> {
  if (!validReferral(ref.code) || ref.click || !registrationApiUrl) return ref;
  try {
    const response = await fetch(registrationApiUrl.replace(/\/+$/, "") + "/affiliate/public/referral/visit", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: ref.code, link: ref.link }), signal: AbortSignal.timeout(5000),
    });
    const data = await response.json();
    return response.ok && typeof data.click === "string" ? { ...ref, click: data.click } : ref;
  } catch { return ref; }
}

const isEmailStep = (stage: RegistrationStage) =>
  stage === "email-entry" || stage === "email-otp";

const getStepTone = (status: StepStatus) => {
  if (status === "complete") {
    return {
      accent: "border-slate-950",
      label: "text-slate-500",
      note: "text-slate-500",
      title: "text-slate-950",
    };
  }

  if (status === "current") {
    return {
      accent: "border-violet-700",
      label: "text-violet-700",
      note: "text-violet-700",
      title: "text-slate-950",
    };
  }

  return {
    accent: "border-slate-200",
    label: "text-slate-400",
    note: "text-slate-400",
    title: "text-slate-500",
  };
};

export default function VendorRegistrationPage() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();

  const [stage, setStage] = useState<RegistrationStage>("phone-entry");
  const [countries, setCountries] = useState<CountryOption[]>([]);
  const [countriesLoading, setCountriesLoading] = useState(true);
  const [countriesError, setCountriesError] = useState<string | null>(null);
  const [countryRequestNonce, setCountryRequestNonce] = useState(0);
  const [selectedCountry, setSelectedCountry] = useState<CountryOption | null>(null);
  const [isCountryMenuOpen, setIsCountryMenuOpen] = useState(false);
  const [countryQuery, setCountryQuery] = useState("");

  const [phone, setPhone] = useState("");
  const [phoneOtp, setPhoneOtp] = useState<string[]>(emptyPhoneOtp);
  const [phoneTimer, setPhoneTimer] = useState(30);
  const [canResendPhoneOtp, setCanResendPhoneOtp] = useState(false);
  const [isSendingPhoneOtp, setIsSendingPhoneOtp] = useState(false);
  const [isVerifyingPhoneOtp, setIsVerifyingPhoneOtp] = useState(false);

  const [email, setEmail] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const referralRef = useRef<Referral>({ code: "", link: "", click: "" });
  const referralVisit = useRef<Promise<Referral> | null>(null);
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const incoming = (query.get("ref") || "").trim().toUpperCase();
    let ref: Referral = { code: "", link: "", click: "" };
    try {
      if (validReferral(incoming)) {
        const link = (query.get("link") || "").slice(0, 64);
        const prior = JSON.parse(sessionStorage.getItem(REFERRAL_KEY) || "null");
        ref = prior?.code === incoming && prior?.link === link ? prior : { code: incoming, link, click: "" };
      } else {
        const prior = JSON.parse(sessionStorage.getItem(REFERRAL_KEY) || "null");
        if (prior && validReferral(prior.code)) ref = prior;
      }
    } catch { /* Storage is optional. */ }
    referralRef.current = ref;
    setReferralCode(ref.code);
    if (ref.code) {
      referralVisit.current = trackReferral(ref).then(tracked => {
        if (referralRef.current.code === tracked.code && referralRef.current.link === tracked.link) {
          referralRef.current = tracked;
          try { sessionStorage.setItem(REFERRAL_KEY, JSON.stringify(tracked)); } catch {}
        }
        return tracked;
      });
    }
  }, []);
  const changeReferral = (value: string) => {
    const code = value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0,15);
    setReferralCode(code);
    if (referralRef.current.code !== code) {
      referralRef.current = { code, link: "", click: "" };
      referralVisit.current = null;
    }
    try { sessionStorage.setItem(REFERRAL_KEY, JSON.stringify(referralRef.current)); } catch {}
  };
  const [emailOtp, setEmailOtp] = useState<string[]>(emptyEmailOtp);
  const [isSendingEmailOtp, setIsSendingEmailOtp] = useState(false);
  const [isVerifyingEmailOtp, setIsVerifyingEmailOtp] = useState(false);

  const countryMenuRef = useRef<HTMLDivElement | null>(null);
  const countrySearchRef = useRef<HTMLInputElement | null>(null);
  const phoneOtpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const emailOtpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [selectedPlanName, setSelectedPlanName] = useState<string | null>(null);
  const [selectedPlanPrice, setSelectedPlanPrice] = useState<string | null>(null);

  useRegistrationJourneyTracker({
    stage,
    phone: phone ? `${selectedCountry?.dialCode || ""}${phone.replace(/\D/g, "")}` : "",
    countryCode: selectedCountry?.dialCode || "",
    email: email.trim().toLowerCase(),
    planName: selectedPlanName || "",
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (new URLSearchParams(window.location.search).get("source") !== "domain") clearDomainRegistrationIntent();
      setSelectedPlanName(sessionStorage.getItem("selectedPlanName"));
      setSelectedPlanPrice(sessionStorage.getItem("selectedPlanPrice"));
    }
  }, []);

  const handleRemovePlan = () => {
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("selectedPlanName");
      sessionStorage.removeItem("selectedPlanPrice");
      sessionStorage.removeItem("selectedPlanCurrency");
      sessionStorage.removeItem("selectedPlanBillingCycle");
      sessionStorage.removeItem("selectedPlanDisplayedPrice");
      setSelectedPlanName(null);
      setSelectedPlanPrice(null);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    const loadCountries = async () => {
      setCountriesLoading(true);
      setCountriesError(null);

      try {
        const response = await fetch("/api/countries", {
          signal: controller.signal,
        });
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload?.message ?? "Unable to load countries right now.");
        }

        if (!isMounted) return;

        const nextCountries = Array.isArray(payload) ? (payload as CountryOption[]) : [];
        const metaRaw =
          typeof window !== "undefined" ? sessionStorage.getItem(VENDOR_REG_META_KEY) : null;
        const meta = metaRaw
          ? (JSON.parse(metaRaw) as { countryCode?: string; phone?: string; email?: string })
          : null;
        const draftRaw =
          typeof window !== "undefined" ? sessionStorage.getItem(VENDOR_REG_DRAFT_KEY) : null;
        const draft = draftRaw
          ? (JSON.parse(draftRaw) as {
              stage?: RegistrationStage;
              countryCode?: string;
              phone?: string;
              email?: string;
              phoneOtp?: string[];
              emailOtp?: string[];
              phoneTimer?: number;
              canResendPhoneOtp?: boolean;
            })
          : null;

        const storedCountryCode =
          draft?.countryCode ??
          meta?.countryCode ??
          sessionStorage.getItem("vendor_country_code") ??
          sessionStorage.getItem("vendor_country_code") ??
          "";
        const storedPhone =
          draft?.phone ??
          meta?.phone ??
          sessionStorage.getItem("vendor_phone") ??
          sessionStorage.getItem("vendor_phone") ??
          "";
        const storedEmail =
          draft?.email ??
          meta?.email ??
          sessionStorage.getItem("vendor_email") ??
          sessionStorage.getItem("vendor_email") ??
          "";
        const storedStep =
          draft?.stage ??
          (sessionStorage.getItem("vendor_registration_step") as RegistrationStage | null) ??
          (sessionStorage.getItem("vendor_registration_step") as RegistrationStage | null);

        const initialCountry =
          nextCountries.find((country) => country.dialCode === storedCountryCode) ??
          nextCountries.find((country) => country.code === "IN") ??
          nextCountries[0] ??
          null;

        setCountries(nextCountries);
        setSelectedCountry(initialCountry);
        setEmail(storedEmail);
        if (draft?.phoneOtp?.length === 6) setPhoneOtp(draft.phoneOtp);
        if (draft?.emailOtp?.length === 6) setEmailOtp(draft.emailOtp);
        if (typeof draft?.phoneTimer === "number") setPhoneTimer(draft.phoneTimer);
        if (typeof draft?.canResendPhoneOtp === "boolean") {
          setCanResendPhoneOtp(draft.canResendPhoneOtp);
        }

        if (storedPhone) {
          const activeDialCode = storedCountryCode || initialCountry?.dialCode || "";
          const localPhone =
            activeDialCode && storedPhone.startsWith(activeDialCode)
              ? storedPhone.slice(activeDialCode.length)
              : storedPhone;
          setPhone(localPhone.replace(/\D/g, "").slice(0, 15));
        }

        if (
          (storedStep === "email-entry" || storedStep === "email-otp") &&
          storedPhone &&
          storedEmail
        ) {
          setStage(storedStep);
        } else if (storedStep === "email-entry" && storedPhone) {
          setStage("email-entry");
        }
      } catch (error) {
        if (!isMounted || controller.signal.aborted) return;
        setCountries([]);
        setCountriesError(
          error instanceof Error ? error.message : "Unable to load countries right now.",
        );
      } finally {
        if (isMounted && !controller.signal.aborted) {
          setCountriesLoading(false);
        }
      }
    };

    void loadCountries();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [countryRequestNonce]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const dialCode = selectedCountry?.dialCode ?? "";
    const fullPhone = dialCode ? `${dialCode}${phone}` : phone;

    const metaPayload = {
      countryCode: dialCode,
      phone: fullPhone,
      email: email.trim(),
    };
    const draftPayload = {
      stage,
      countryCode: dialCode,
      phone: fullPhone,
      email: email.trim(),
      phoneOtp,
      emailOtp,
      phoneTimer,
      canResendPhoneOtp,
    };

    sessionStorage.setItem(VENDOR_REG_META_KEY, JSON.stringify(metaPayload));
    sessionStorage.setItem(VENDOR_REG_DRAFT_KEY, JSON.stringify(draftPayload));

    if (dialCode) {
      sessionStorage.setItem("vendor_country_code", dialCode);
      sessionStorage.setItem("vendor_country_code", dialCode);
    }
    if (fullPhone.trim()) {
      sessionStorage.setItem("vendor_phone", fullPhone);
      sessionStorage.setItem("vendor_phone", fullPhone);
    }
    if (email.trim()) {
      sessionStorage.setItem("vendor_email", email.trim());
      sessionStorage.setItem("vendor_email", email.trim());
    }
    sessionStorage.setItem("vendor_registration_step", stage);

    sessionStorage.setItem("vendor_registration_step", stage);
  }, [selectedCountry, phone, email, stage, phoneOtp, emailOtp, phoneTimer, canResendPhoneOtp]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (!countryMenuRef.current?.contains(event.target as Node)) {
        setIsCountryMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    if (isCountryMenuOpen) {
      countrySearchRef.current?.focus();
    }
  }, [isCountryMenuOpen]);

  useEffect(() => {
    if (stage === "phone-otp" && phoneTimer > 0) {
      const countdown = setInterval(() => setPhoneTimer((value) => value - 1), 1000);
      return () => clearInterval(countdown);
    }

    if (stage === "phone-otp" && phoneTimer === 0) {
      setCanResendPhoneOtp(true);
    }
  }, [stage, phoneTimer]);

  const filteredCountries = useMemo(() => {
    const query = countryQuery.trim().toLowerCase();

    if (!query) return countries;

    return countries.filter((country) =>
      `${country.name} ${country.dialCode} ${country.code}`.toLowerCase().includes(query),
    );
  }, [countries, countryQuery]);

  const phoneDigits = phone.replace(/\D/g, "");
  const phoneOtpValue = phoneOtp.join("");
  const emailOtpValue = emailOtp.join("");
  const phoneDialCode = selectedCountry?.dialCode ?? "";
  const isPhoneValid = Boolean(selectedCountry) && phoneDigits.length >= 6 && phoneDigits.length <= 15;
  const isEmailValid = emailPattern.test(email.trim());
  const currentEmailStep = isEmailStep(stage);

  const heroTitle = currentEmailStep
    ? "Verify your email address."
    : "Verify your WhatsApp number.";

  const heroDescription = currentEmailStep
    ? "Your WhatsApp number is verified. Stay on this same page and complete email verification before the business details step."
    : "Start with WhatsApp verification. International numbers are supported, then continue to email verification and business details.";

  const panelStepLabel = currentEmailStep ? "Step 2 of 3" : "Step 1 of 3";
  const panelTitle = currentEmailStep
    ? stage === "email-otp"
      ? "Enter email OTP"
      : "Email verification"
    : stage === "phone-otp"
      ? "Enter WhatsApp OTP"
      : "WhatsApp verification";

  const panelDescription = currentEmailStep
    ? "Use the inbox that should receive onboarding approvals, compliance follow-up, and account recovery messages."
    : "Use the number that should receive onboarding updates, login recovery, and registration support messages.";

  const stepItems = [
    {
      label: "Step 1",
      note: currentEmailStep ? "Completed" : "Current step",
      status: (currentEmailStep ? "complete" : "current") as StepStatus,
      title: currentEmailStep ? "WhatsApp number verified" : "Verify WhatsApp number with OTP",
    },
    {
      label: "Step 2",
      note: currentEmailStep ? "Current step" : "Next",
      status: (currentEmailStep ? "current" : "pending") as StepStatus,
      title:
        currentEmailStep && stage === "email-otp"
          ? "Confirm email OTP"
          : "Verify email address",
    },
    {
      label: "Step 3",
      note: "Next",
      status: "pending" as StepStatus,
      title: "Submit business and banking details",
    },
  ];

  const focusPhoneOtpInput = (index: number) => {
    const input = phoneOtpRefs.current[index];
    if (input) input.focus();
  };

  const resetPhoneOtpState = () => {
    setPhoneOtp([...emptyPhoneOtp]);
    setPhoneTimer(30);
    setCanResendPhoneOtp(false);
  };

  const resetEmailOtpState = () => {
    setEmailOtp([...emptyEmailOtp]);
  };

  const getFullPhoneDigits = () => {
    const dialCodeDigits = phoneDialCode.replace(/\D/g, "");
    return `${dialCodeDigits}${phoneDigits}`;
  };

  const handlePhoneChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value.replace(/\D/g, "");
    setPhone(value.slice(0, 15));
  };

  const handlePhoneOtpChange = (value: string, index: number) => {
    if (!/^[0-9]?$/.test(value)) return;

    const nextOtp = [...phoneOtp];
    nextOtp[index] = value;
    setPhoneOtp(nextOtp);

    if (value && index < phoneOtp.length - 1) {
      focusPhoneOtpInput(index + 1);
    }
  };

  const handlePhoneOtpKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
    index: number,
  ) => {
    if (event.key === "Backspace" && !phoneOtp[index] && index > 0) {
      focusPhoneOtpInput(index - 1);
    }
  };

  const handlePhoneOtpPaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pastedOtp = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);

    if (!pastedOtp) return;

    const nextOtp = [...emptyPhoneOtp];
    pastedOtp.split("").forEach((digit, index) => {
      nextOtp[index] = digit;
    });
    setPhoneOtp(nextOtp);
    focusPhoneOtpInput(Math.min(pastedOtp.length, 6) - 1);
  };

  const focusEmailOtpInput = (index: number) => {
    const input = emailOtpRefs.current[index];
    if (input) input.focus();
  };

  const handleEmailOtpChange = (value: string, index: number) => {
    if (!/^[0-9]?$/.test(value)) return;

    const nextOtp = [...emailOtp];
    nextOtp[index] = value;
    setEmailOtp(nextOtp);

    if (value && index < emailOtp.length - 1) {
      focusEmailOtpInput(index + 1);
    }
  };

  const handleEmailOtpKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
    index: number,
  ) => {
    if (event.key === "Backspace" && !emailOtp[index] && index > 0) {
      focusEmailOtpInput(index - 1);
    }
  };

  const handleEmailOtpPaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pastedOtp = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);

    if (!pastedOtp) return;

    const nextOtp = [...emptyEmailOtp];
    pastedOtp.split("").forEach((digit, index) => {
      nextOtp[index] = digit;
    });
    setEmailOtp(nextOtp);
    focusEmailOtpInput(Math.min(pastedOtp.length, 6) - 1);
  };

  const showRegistrationError = async (message: string) => {
    const isAlreadyRegistered =
      /already verified|already registered|please sign in/i.test(message);
    if (!isAlreadyRegistered) {
      Swal.fire("Error", message, "error");
      return;
    }

    const emailMatch = message.match(/Your email id is\s+([^\s.]+@[^\s.]+\.[^\s.]+)/i);
    const matchedEmail = emailMatch?.[1] || "";
    const baseSignInUrl = adminLoginUrl.includes("/sign-in")
      ? adminLoginUrl
      : `${adminLoginUrl.replace(/\/+$/, "")}/sign-in`;
    const targetUrl = matchedEmail
      ? `${baseSignInUrl}#email=${encodeURIComponent(matchedEmail)}`
      : baseSignInUrl;

    const result = await Swal.fire({
      icon: "info",
      title: "Account already exists",
      text: message,
      showCancelButton: true,
      confirmButtonText: "Sign in",
      cancelButtonText: "Close",
    });
    if (result.isConfirmed && typeof window !== "undefined") {
      window.open(targetUrl, "_blank", "noopener,noreferrer");
    }
  };

  const sendPhoneOtpRequest = async () => {
    if (!selectedCountry || !isPhoneValid) {
      Swal.fire("Warning", "Please enter a valid WhatsApp number.", "warning");
      return false;
    }

    setIsSendingPhoneOtp(true);

    try {
      const displayPhone = `${selectedCountry.dialCode}${phoneDigits}`;
      await dispatch(sendOtp({ phone: phoneDigits, countryCode: selectedCountry.dialCode })).unwrap();

      sessionStorage.setItem("vendor_phone", displayPhone);
      sessionStorage.setItem("vendor_phone", displayPhone);
      sessionStorage.setItem("vendor_country_code", selectedCountry.dialCode);
      sessionStorage.setItem("vendor_country_code", selectedCountry.dialCode);
      sessionStorage.setItem("vendor_registration_step", "phone-otp");
      sessionStorage.setItem("vendor_registration_step", "phone-otp");

      Swal.fire("Success", "OTP sent successfully to your whatsapp Number", "success");
      return true;
    } catch (error) {
      const message =
        typeof error === "string"
          ? error
          : (error as { message?: string })?.message ?? "Failed to send OTP. Please try again.";
      await showRegistrationError(message);
      return false;
    } finally {
      setIsSendingPhoneOtp(false);
      dispatch(resetOtpState());
    }
  };

  const handleContinueToPhoneOtp = async () => {
    const sent = await sendPhoneOtpRequest();

    if (!sent) return;

    resetPhoneOtpState();
    setStage("phone-otp");
  };

  const handleResendPhoneOtp = async () => {
    resetPhoneOtpState();
    const sent = await sendPhoneOtpRequest();
    if (!sent) {
      setCanResendPhoneOtp(true);
    }
  };

  const handleVerifyPhoneOtp = async () => {
    if (!selectedCountry || !isPhoneValid || phoneOtpValue.length !== 6) {
      Swal.fire("Warning", "Please enter the full 6-digit WhatsApp OTP.", "warning");
      return;
    }

    setIsVerifyingPhoneOtp(true);

    try {
      await dispatch(
        verifyOtp({
          phone: getFullPhoneDigits(),
          otp: phoneOtpValue,
        }),
      ).unwrap();

      sessionStorage.setItem("vendor_registration_step", "email-entry");
      sessionStorage.setItem("vendor_registration_step", "email-entry");
      setStage("email-entry");
      resetPhoneOtpState();

      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }

      Swal.fire("Success", "WhatsApp number verified successfully.", "success");
    } catch (error) {
      const message =
        typeof error === "string"
          ? error
          : (error as { message?: string })?.message ??
            "Something went wrong while verifying OTP. Please try again.";
      await showRegistrationError(message);
    } finally {
      setIsVerifyingPhoneOtp(false);
      dispatch(resetOtpState());
    }
  };

  const sendEmailOtpRequest = async () => {
    const normalizedEmail = email.trim().toLowerCase();

    if (!emailPattern.test(normalizedEmail)) {
      Swal.fire("Warning", "Please enter a valid email address.", "warning");
      return false;
    }

    setIsSendingEmailOtp(true);

    try {
      await dispatch(sendEmailOtp({ email: normalizedEmail })).unwrap();

      setEmail(normalizedEmail);
      sessionStorage.setItem("vendor_email", normalizedEmail);
      sessionStorage.setItem("vendor_registration_step", "email-otp");
      setStage("email-otp");
      resetEmailOtpState();

      Swal.fire("Success", "OTP sent to your email.", "success");
      return true;
    } catch (error) {
      const message =
        typeof error === "string"
          ? error
          : (error as { message?: string })?.message ??
            "Something went wrong while sending email OTP.";
      // Keep the user on email entry so OTP fields are not shown after a failed send.
      setStage("email-entry");
      sessionStorage.setItem("vendor_registration_step", "email-entry");
      resetEmailOtpState();
      Swal.fire("Error", message, "error");
      return false;
    } finally {
      setIsSendingEmailOtp(false);
      dispatch(resetOtpState());
    }
  };

  const handleVerifyEmailOtp = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedOtp = emailOtpValue.trim();

    if (!emailPattern.test(normalizedEmail)) {
      Swal.fire("Warning", "Please enter a valid email address.", "warning");
      return;
    }

    if (!normalizedOtp) {
      Swal.fire("Warning", "Please enter the email OTP.", "warning");
      return;
    }

    if (referralCode && !validReferral(referralCode)) {
      Swal.fire("Warning", "Enter a valid 4-15 character referral code or clear the optional field.", "warning");
      return;
    }
    setIsVerifyingEmailOtp(true);

    try {
      await referralVisit.current;
      const ref = referralRef.current;
      const tracked = ref.link && !ref.click ? await trackReferral(ref) : ref;
      if (tracked.code && await checkReferral(tracked.code) === false) {
        Swal.fire("Invalid referral", "This partner referral code is not active. Correct it or clear the optional field to continue.", "warning");
        return;
      }
      await dispatch(
        verifyEmailOtp({
          email: normalizedEmail,
          otp: normalizedOtp,
          referralCode: tracked.code || undefined,
          referralClick: tracked.click || undefined,
        }),
      ).unwrap();

      sessionStorage.removeItem(REFERRAL_KEY);
      sessionStorage.setItem("vendor_email", normalizedEmail);
      sessionStorage.setItem("vendor_email", normalizedEmail);
      sessionStorage.removeItem("vendor_registration_step");
      sessionStorage.removeItem("vendor_registration_step");
      sessionStorage.removeItem(VENDOR_REG_DRAFT_KEY);

      Swal.fire("Success", "Email verified successfully.", "success");
      router.push("/vendor/registration/business-details");
    } catch (error) {
      const message =
        typeof error === "string"
          ? error
          : (error as { message?: string })?.message ??
            "Something went wrong while verifying email OTP.";
      Swal.fire("Error", message, "error");
    } finally {
      setIsVerifyingEmailOtp(false);
      dispatch(resetOtpState());
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-950">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-5">
          <Link href={mainSiteUrl} className="flex min-w-0 items-center gap-3" {...newTabProps}>
            <Image
              src="/sellerslogin-logo.svg"
              alt="SellersLogin logo"
              width={48}
              height={48}
              priority
              className="h-12 w-12 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-2xl font-bold tracking-tight text-slate-950">SellersLogin</p>
            </div>
          </Link>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-12 px-6 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        {selectedPlanName && selectedPlanName !== "null" && selectedPlanPrice && selectedPlanPrice !== "null" && (
          <div className="lg:col-span-2 border border-slate-200 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-violet-600 text-white rounded p-1.5 shadow-sm">
                <Check className="h-4 w-4" strokeWidth={3} />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Selected Plan</p>
                <p className="text-base font-bold text-slate-900 leading-none">{selectedPlanName} <span className="text-slate-500 font-medium text-sm ml-1">at {selectedPlanPrice} + GST</span></p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/pricing" className="text-xs font-bold text-slate-700 hover:text-slate-900 border border-slate-300 px-4 py-1.5 rounded-none shadow-sm hover:shadow transition-all bg-white">
                Change Plan
              </Link>
              <button 
                onClick={handleRemovePlan}
                className="text-slate-400 hover:text-slate-700 border border-transparent hover:border-slate-200 hover:bg-slate-50 p-1.5 rounded transition-all"
                title="Remove plan"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
        
        <section className="border border-slate-200 bg-white p-8 sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-violet-700">
            {panelStepLabel}
          </p>
          <h2 className="mt-4 text-4xl font-bold tracking-tight text-slate-950">
            {panelTitle}
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
            {panelDescription}
          </p>

          <div className="my-8 border-t border-slate-200" />
          <div className="mb-6 space-y-2">
            <label htmlFor="partner-referral" className="text-sm font-semibold text-slate-700">Partner referral code (optional)</label>
            <Input id="partner-referral" value={referralCode} onChange={e => changeReferral(e.target.value)} placeholder="Enter referral code" maxLength={15} autoComplete="off" disabled={isVerifyingEmailOtp} />
            {referralCode && <p className="text-xs text-slate-500">This code will be used to attribute your registration to a partner.</p>}
          </div>

          {!currentEmailStep ? (
            stage === "phone-otp" ? (
              <div className="space-y-6">
                <div className="border border-slate-200 bg-slate-50 p-5">
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
                    OTP sent
                  </p>
                  <div className="mt-3 flex items-center gap-2 text-base font-semibold text-slate-950">
                    <Image src="/whatsapp-icon.svg" alt="WhatsApp" width={18} height={18} />
                    <p>
                      {phoneDialCode} {phoneDigits}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="mt-4 text-sm font-semibold text-violet-700 hover:text-violet-800"
                    onClick={() => {
                      setStage("phone-entry");
                      resetPhoneOtpState();
                      sessionStorage.setItem("vendor_registration_step", "phone-entry");
                    }}
                  >
                    Change number
                  </button>
                </div>

                <div>
                  <label className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Enter OTP
                  </label>

                  <div className="mt-3 flex flex-wrap gap-3">
                    {phoneOtp.map((digit, index) => (
                      <Input
                        key={index}
                        ref={(element) => {
                          phoneOtpRefs.current[index] = element;
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(event) => handlePhoneOtpChange(event.target.value, index)}
                        onKeyDown={(event) => handlePhoneOtpKeyDown(event, index)}
                        onPaste={handlePhoneOtpPaste}
                        className="h-14 w-12 rounded-none border-slate-300 px-0 text-center text-xl font-semibold shadow-none"
                      />
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-sm text-slate-500">
                    {canResendPhoneOtp ? (
                      <button
                        type="button"
                        className="font-semibold text-violet-700 hover:text-violet-800"
                        onClick={handleResendPhoneOtp}
                        disabled={isSendingPhoneOtp}
                      >
                        {isSendingPhoneOtp ? "Sending OTP..." : "Resend OTP"}
                      </button>
                    ) : (
                      <p>Resend OTP in {phoneTimer}s</p>
                    )}
                  </div>

                  <button
                    type="button"
                    className="inline-flex min-h-12 items-center justify-center border border-violet-700 bg-violet-700 px-6 text-sm font-semibold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
                    disabled={phoneOtpValue.length !== 6 || isVerifyingPhoneOtp}
                    onClick={handleVerifyPhoneOtp}
                  >
                    {isVerifyingPhoneOtp ? "Verifying..." : "Verify OTP"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {countriesError ? (
                  <div className="border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                    <p>{countriesError}</p>
                    <button
                      type="button"
                      className="mt-3 font-semibold text-red-700 underline-offset-4 hover:underline"
                      onClick={() => setCountryRequestNonce((value) => value + 1)}
                    >
                      Retry loading countries
                    </button>
                  </div>
                ) : null}

                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
                    <Image src="/whatsapp-icon.svg" alt="WhatsApp" width={16} height={16} />
                    WhatsApp number
                  </label>

                  <div className="mt-3 grid gap-3 sm:grid-cols-[260px_minmax(0,1fr)]">
                    <div className="relative" ref={countryMenuRef}>
                      <button
                        type="button"
                        className="flex h-12 w-full items-center justify-between border border-slate-300 bg-white px-3 text-left text-sm font-semibold text-slate-950 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
                        onClick={() => setIsCountryMenuOpen((open) => !open)}
                        disabled={countriesLoading || !countries.length}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          {selectedCountry?.flagUrl ? (
                            <img
                              src={selectedCountry.flagUrl}
                              alt=""
                              className="h-4 w-6 border border-slate-200 object-cover"
                            />
                          ) : (
                            <span className="h-4 w-6 border border-slate-200 bg-slate-100" />
                          )}

                          <span className="min-w-0 truncate">
                            {countriesLoading
                              ? "Loading countries..."
                              : selectedCountry
                                ? selectedCountry.name
                                : "Select country"}
                          </span>
                        </span>

                        <span className="ml-3 flex shrink-0 items-center gap-2 text-slate-500">
                          {selectedCountry?.dialCode ?? ""}
                          <ChevronDown className="h-4 w-4" />
                        </span>
                      </button>

                      {isCountryMenuOpen ? (
                        <div className="absolute left-0 top-full z-20 mt-1 w-full border border-slate-300 bg-white shadow-lg">
                          <div className="border-b border-slate-200 p-3">
                            <div className="relative">
                              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                              <Input
                                ref={countrySearchRef}
                                value={countryQuery}
                                onChange={(event) => setCountryQuery(event.target.value)}
                                placeholder="Search country or code"
                                className="h-11 rounded-none border-slate-300 pl-10 shadow-none"
                              />
                            </div>
                          </div>

                          <div className="max-h-72 overflow-y-auto">
                            {filteredCountries.length ? (
                              filteredCountries.map((country) => (
                                <button
                                  key={`${country.code}-${country.dialCode}`}
                                  type="button"
                                  className="flex w-full items-center justify-between border-b border-slate-200 px-3 py-3 text-left text-sm hover:bg-slate-50"
                                  onClick={() => {
                                    setSelectedCountry(country);
                                    setCountryQuery("");
                                    setIsCountryMenuOpen(false);
                                  }}
                                >
                                  <span className="flex min-w-0 items-center gap-3">
                                    {country.flagUrl ? (
                                      <img
                                        src={country.flagUrl}
                                        alt=""
                                        className="h-4 w-6 border border-slate-200 object-cover"
                                      />
                                    ) : (
                                      <span className="h-4 w-6 border border-slate-200 bg-slate-100" />
                                    )}
                                    <span className="truncate text-slate-950">{country.name}</span>
                                  </span>

                                  <span className="ml-4 shrink-0 font-semibold text-slate-500">
                                    {country.dialCode}
                                  </span>
                                </button>
                              ))
                            ) : (
                              <div className="px-3 py-4 text-sm text-slate-500">
                                No countries found for this search.
                              </div>
                            )}
                          </div>
                        </div>
                      ) : null}
                    </div>

                    <Input
                      type="tel"
                      placeholder="Enter WhatsApp number"
                      value={phoneDigits}
                      onChange={handlePhoneChange}
                      maxLength={15}
                      className="h-12 rounded-none border-slate-300 px-4 text-base shadow-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-md text-sm leading-6 text-slate-500">
                  OTP is sent using the selected country code, so international WhatsApp
                  numbers continue through the same flow.
                </p>

                  <button
                    type="button"
                    className="inline-flex min-h-12 items-center justify-center border border-violet-700 bg-violet-700 px-6 text-sm font-semibold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
                    onClick={handleContinueToPhoneOtp}
                    disabled={!isPhoneValid || countriesLoading || isSendingPhoneOtp}
                  >
                    {isSendingPhoneOtp ? "Sending OTP..." : "Continue"}
                  </button>
                </div>
              </div>
            )
          ) : stage === "email-otp" ? (
            <div className="space-y-6">
              <div className="border border-slate-200 bg-slate-50 p-5">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Email OTP sent
                </p>
                <p className="mt-3 text-base font-semibold text-slate-950">{email}</p>
                <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
                  <button
                    type="button"
                    className="text-violet-700 hover:text-violet-800"
                    onClick={() => {
                      setStage("email-entry");
                      sessionStorage.setItem("vendor_registration_step", "email-entry");
                      resetEmailOtpState();
                    }}
                  >
                    Change email
                  </button>
                  <button
                    type="button"
                    className="text-violet-700 hover:text-violet-800"
                    onClick={sendEmailOtpRequest}
                    disabled={isSendingEmailOtp}
                  >
                    {isSendingEmailOtp ? "Sending OTP..." : "Resend OTP"}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Enter email OTP
                </label>
                <div className="mt-3 flex flex-wrap gap-3">
                  {emailOtp.map((digit, index) => (
                    <Input
                      key={index}
                      ref={(element) => {
                        emailOtpRefs.current[index] = element;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(event) => handleEmailOtpChange(event.target.value, index)}
                      onKeyDown={(event) => handleEmailOtpKeyDown(event, index)}
                      onPaste={handleEmailOtpPaste}
                      className="h-14 w-12 rounded-none border-slate-300 px-0 text-center text-xl font-semibold shadow-none"
                    />
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-md text-sm leading-6 text-slate-500">
                  Once this OTP is verified, the business details form will open next.
                </p>

                <button
                  type="button"
                  className="inline-flex min-h-12 items-center justify-center border border-violet-700 bg-violet-700 px-6 text-sm font-semibold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
                  onClick={handleVerifyEmailOtp}
                  disabled={emailOtpValue.length !== 6 || isVerifyingEmailOtp}
                >
                  {isVerifyingEmailOtp ? "Verifying..." : "Verify OTP"}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <label className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Email address
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your email address"
                  className="mt-3 h-12 rounded-none border-slate-300 px-4 text-base shadow-none"
                />
              </div>

              <div className="flex flex-col gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-md text-sm leading-6 text-slate-500">
                  This inbox will receive registration updates, approval notifications,
                  and account recovery messages.
                </p>

                <button
                  type="button"
                  className="inline-flex min-h-12 items-center justify-center border border-violet-700 bg-violet-700 px-6 text-sm font-semibold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
                  onClick={sendEmailOtpRequest}
                  disabled={!isEmailValid || isSendingEmailOtp}
                >
                  {isSendingEmailOtp ? "Sending OTP..." : "Send OTP"}
                </button>
              </div>
            </div>
          )}
        </section>

        <section>
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-violet-700">
            Registration
          </p>
          <h1 className="mt-4 max-w-4xl text-5xl font-bold tracking-[-0.05em] text-slate-950 sm:text-6xl lg:text-7xl lg:leading-[0.92]">
            {heroTitle}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
            {heroDescription}
          </p>

          <div className="mt-10 border border-slate-200 bg-slate-50 p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-500">
              Registration Steps
            </p>

            <div className="mt-6 space-y-6">
              {stepItems.map((item, index) => {
                const tone = getStepTone(item.status);

                return (
                  <div
                    key={item.label}
                    className={`${index < stepItems.length - 1 ? "border-b border-slate-200 pb-6" : ""}`}
                  >
                    <div className={`border-l-2 ${tone.accent} pl-4`}>
                      <p className={`text-xs font-semibold uppercase tracking-[0.22em] ${tone.label}`}>
                        {item.label}
                      </p>
                      <p className={`mt-2 text-base font-semibold ${tone.title}`}>{item.title}</p>
                      <p className={`mt-2 text-sm ${tone.note}`}>{item.note}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      
    </div>
  );
}
