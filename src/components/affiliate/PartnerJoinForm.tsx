"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import {
  PARTNER_DASHBOARD_URL,
  audiences,
  creatorTier,
  explainTier,
  normalizeSocialUrl,
  plans,
} from "@/lib/partner-tiers";

type VerifiedResult = {
  tier: number;
  ytCount: number;
  igCount: number;
  hasProfiles: boolean;
};

/** Six individual digit input boxes with auto-advance, backspace, and paste support. */
function OtpBoxes({
  idPrefix,
  label,
  value,
  onChange,
  disabled = false,
  autoFocus = false,
}: {
  idPrefix: string;
  label: string;
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
  autoFocus?: boolean;
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || "");

  const updateAt = (index: number, raw: string) => {
    const clean = raw.replace(/\D/g, "");
    if (!clean) {
      const next = [...digits];
      next[index] = "";
      onChange(next.join("").slice(0, 6));
      return;
    }
    if (clean.length > 1) {
      const merged = [...digits];
      const start = clean.length >= 6 ? 0 : index;
      for (let k = 0; k < clean.length && start + k < 6; k += 1) {
        merged[start + k] = clean[k];
      }
      onChange(merged.join("").slice(0, 6));
      refs.current[Math.min(5, start + clean.length - 1)]?.focus();
      return;
    }
    const next = [...digits];
    next[index] = clean[0];
    onChange(next.join(""));
    if (index < 5) refs.current[index + 1]?.focus();
  };

  const handleKeyDown = (
    index: number,
    event: ReactKeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      event.preventDefault();
      const next = [...digits];
      next[index - 1] = "";
      onChange(next.join(""));
      refs.current[index - 1]?.focus();
    } else if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      refs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < 5) {
      event.preventDefault();
      refs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (index: number, event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    event.preventDefault();
    updateAt(index, pasted);
  };

  return (
    <div className="mt-2 grid grid-cols-6 gap-2 sm:gap-2.5">
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          id={i === 0 ? idPrefix : undefined}
          name={`${idPrefix}-${i + 1}`}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          autoFocus={autoFocus && i === 0}
          maxLength={6}
          disabled={disabled}
          aria-label={`${label} digit ${i + 1}`}
          value={digit}
          onChange={(e) => updateAt(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={(e) => handlePaste(i, e)}
          className={
            "h-12 w-full rounded-xl border text-center text-lg font-bold text-ink transition focus:border-plum focus:outline-none focus:ring-2 focus:ring-plum/20 disabled:border-slate-200 disabled:bg-slate-50 disabled:text-emerald-700 " +
            (digit ? "border-plum/60 bg-mist/30" : "border-slate-300 bg-white")
          }
        />
      ))}
    </div>
  );
}

/** Registration form for Affiliate / Influencer / Brand Ambassador partners at /partner/join. */
export function PartnerJoinForm({
  initial,
}: {
  initial?: { yt?: string; yts?: string; ig?: string; igf?: string };
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [links, setLinks] = useState([initial?.yt || "", initial?.ig || ""]);
  const [counts, setCounts] = useState([
    initial?.yts || "",
    initial?.igf || "",
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [alreadyMember, setAlreadyMember] = useState(false);

  // 6-digit Email + WhatsApp OTP modal state
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [emailOtp, setEmailOtp] = useState("");
  const [whatsappOtp, setWhatsappOtp] = useState("");
  const [emailVerifiedToken, setEmailVerifiedToken] = useState("");
  const [whatsappVerifiedToken, setWhatsappVerifiedToken] = useState("");
  const [otpError, setOtpError] = useState("");
  const [otpSubmitting, setOtpSubmitting] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendingChannel, setResendingChannel] = useState<
    "email" | "whatsapp" | null
  >(null);

  const [result, setResult] = useState<VerifiedResult | null>(null);
  const otpHeadingId = useId();

  useEffect(() => {
    if (!alreadyMember) return;
    const timer = window.setTimeout(() => {
      window.location.assign(PARTNER_DASHBOARD_URL);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [alreadyMember]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setTimeout(() => {
      setResendCooldown((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  useEffect(() => {
    if (!otpModalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOtpModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [otpModalOpen]);

  const platforms = audiences.map(({ platform }) => platform);
  const normalizedLinks = platforms.map((p, i) =>
    normalizeSocialUrl(links[i], p),
  );
  const profilesValid = platforms.every((_, i) => {
    if (!links[i].trim() && counts[i] === "") return true;
    return (
      Boolean(normalizedLinks[i]) &&
      counts[i] !== "" &&
      Number.isSafeInteger(Number(counts[i])) &&
      Number(counts[i]) >= 0
    );
  });

  const ytCount = counts[0] !== "" ? Number(counts[0]) : 0;
  const igCount = counts[1] !== "" ? Number(counts[1]) : 0;
  const tier = creatorTier(ytCount, igCount);
  const plan = plans[tier];
  const hasProfiles = normalizedLinks.some(Boolean);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setAlreadyMember(false);

    if (!name.trim() || !email.trim() || !phone.trim() || !city.trim()) {
      setError("Please fill in your name, email, phone, and city/country.");
      return;
    }
    if (!profilesValid) {
      setError(
        "Enter a valid YouTube or Instagram link and a whole-number audience count.",
      );
      return;
    }

    setSubmitting(true);
    try {
      const checkRes = await fetch("/api/partner/check-member", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          phone: phone.trim(),
        }),
      });
      const checkData = (await checkRes.json().catch(() => ({}))) as {
        exists?: boolean;
      };

      if (checkData.exists) {
        setAlreadyMember(true);
        return;
      }

      const sendRes = await fetch("/api/partner/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          phone: phone.trim(),
          channel: "both",
        }),
      });
      const sendData = (await sendRes.json().catch(() => ({}))) as {
        error?: string;
        resendAfter?: number;
      };

      if (!sendRes.ok) {
        setError(
          sendData.error ||
            "Unable to send Email and WhatsApp verification OTPs.",
        );
        return;
      }

      setEmailOtp("");
      setWhatsappOtp("");
      setEmailVerifiedToken("");
      setWhatsappVerifiedToken("");
      setOtpError("");
      setResendCooldown(Number(sendData.resendAfter || 30));
      setOtpModalOpen(true);
    } catch {
      setError("Unable to verify your details right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async (channel: "email" | "whatsapp") => {
    if (resendCooldown > 0 || resendingChannel) return;
    setResendingChannel(channel);
    setOtpError("");
    try {
      const res = await fetch("/api/partner/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          phone: phone.trim(),
          channel,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        resendAfter?: number;
      };
      if (!res.ok) {
        setOtpError(data.error || `Unable to resend ${channel} OTP.`);
      } else {
        setResendCooldown(Number(data.resendAfter || 30));
      }
    } catch {
      setOtpError(`Unable to resend ${channel} OTP.`);
    } finally {
      setResendingChannel(null);
    }
  };

  const handleVerifyOtps = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setOtpError("");

    if (!emailVerifiedToken && !/^\d{6}$/.test(emailOtp.trim())) {
      setOtpError("Please enter the 6-digit Email OTP.");
      return;
    }
    if (!whatsappVerifiedToken && !/^\d{6}$/.test(whatsappOtp.trim())) {
      setOtpError("Please enter the 6-digit WhatsApp OTP.");
      return;
    }

    setOtpSubmitting(true);
    try {
      const res = await fetch("/api/partner/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          phone: phone.trim(),
          emailOtp: emailOtp.trim(),
          whatsappOtp: whatsappOtp.trim(),
          emailVerificationToken: emailVerifiedToken,
          whatsappVerificationToken: whatsappVerifiedToken,
          registration: {
            name: name.trim(),
            city: city.trim(),
            group: plan.name,
            rate: plan.rate,
            youtubeProfile: normalizedLinks[0] || "",
            youtubeSubscribers: ytCount,
            instagramProfile: normalizedLinks[1] || "",
            instagramFollowers: igCount,
          },
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        verified?: boolean;
        alreadyMember?: boolean;
        emailVerificationToken?: string;
        whatsappVerificationToken?: string;
        error?: string;
      };

      if (data.emailVerificationToken) {
        setEmailVerifiedToken(data.emailVerificationToken);
      }
      if (data.whatsappVerificationToken) {
        setWhatsappVerifiedToken(data.whatsappVerificationToken);
      }

      if (data.alreadyMember || res.status === 409) {
        setOtpModalOpen(false);
        setAlreadyMember(true);
        return;
      }

      if (!res.ok || !data.verified) {
        setOtpError(
          data.error || "Invalid or expired OTP. Please check and try again.",
        );
        return;
      }

      setOtpModalOpen(false);
      setResult({
        tier,
        ytCount,
        igCount,
        hasProfiles,
      });
    } catch {
      setOtpError("Verification failed. Please try again.");
    } finally {
      setOtpSubmitting(false);
    }
  };

  if (result) {
    const assignedPlan = plans[result.tier];
    return (
      <div className="rounded-3xl border border-lilac bg-white p-6 shadow-[0_20px_50px_-15px_rgba(112,48,160,0.16)] sm:p-8">
        <p className="text-xs font-bold uppercase tracking-wider text-plum">
          Email &amp; WhatsApp verified · Dashboard ready
        </p>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl font-bold tracking-tight text-ink">
            {assignedPlan.name} Category
          </h2>
          <span className="rounded-full bg-plum px-3.5 py-1 text-xs font-semibold text-white">
            {assignedPlan.rate}% commission
          </span>
        </div>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
          {explainTier(
            result.tier,
            result.ytCount,
            result.igCount,
            result.hasProfiles,
          )}
        </p>
        <ul className="mt-4 space-y-2 text-sm text-slate-700">
          {assignedPlan.benefits.map((benefit) => (
            <li key={benefit} className="flex gap-2">
              <span className="text-plum">✓</span>
              <span>{benefit}</span>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href={PARTNER_DASHBOARD_URL}
            className="inline-flex items-center gap-2 rounded-xl bg-plum px-5 py-3 text-sm font-semibold text-white transition hover:bg-ink"
          >
            Access Partner Dashboard →
          </a>
          <button
            type="button"
            onClick={() => setResult(null)}
            className="cursor-pointer rounded-xl border border-lilac px-4 py-3 text-sm font-semibold text-plum hover:bg-mist"
          >
            Edit details
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-3xl border border-lilac bg-white p-6 shadow-[0_20px_50px_-15px_rgba(112,48,160,0.16)] sm:p-8"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold tracking-tight text-ink">
            Quick registration for{" "}
            <span className="bg-linear-to-r from-[#7029ad] via-[#9141dc] to-[#c84bff] bg-clip-text text-transparent">
              Free
            </span>
          </h2>
          <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold text-plum">
            Free · 1 min
          </span>
        </div>

        {alreadyMember ? (
          <div
            role="status"
            className="mt-4 rounded-2xl border border-lilac bg-mist p-4 text-sm text-ink"
          >
            <p className="font-semibold text-plum">
              You are already a member. Please login.
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Redirecting you to the SellersLogin Partner login page…
            </p>
            <a
              href={PARTNER_DASHBOARD_URL}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-plum px-4 py-2 text-xs font-semibold text-white hover:bg-ink"
            >
              Go to Login →
            </a>
          </div>
        ) : null}

        {error ? (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-900"
          >
            {error}
          </p>
        ) : null}

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-ink">
            Full name *
            <input
              type="text"
              name="name"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/40 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-2 focus:outline-plum"
            />
          </label>
          <label className="block text-sm font-medium text-ink">
            Email *
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setAlreadyMember(false);
              }}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/40 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-2 focus:outline-plum"
            />
          </label>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-ink">
            Phone / WhatsApp *
            <input
              type="tel"
              name="phone"
              autoComplete="tel"
              required
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                setAlreadyMember(false);
              }}
              placeholder="+91 98765 43210"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/40 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-2 focus:outline-plum"
            />
          </label>
          <label className="block text-sm font-medium text-ink">
            City / Country *
            <input
              type="text"
              name="city"
              autoComplete="address-level2"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Mumbai, India"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/40 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-2 focus:outline-plum"
            />
          </label>
        </div>

        <div className="mt-5 rounded-2xl bg-mist/60 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-ink">
              Creator channels
            </span>
            <span className="text-xs font-medium text-slate-500">
              Optional · For 25% / 35% tier
            </span>
          </div>
          {platforms.map((platform, i) => (
            <div
              key={platform}
              className="mt-3 grid gap-3 text-sm font-medium sm:grid-cols-[1.6fr_1fr]"
            >
              <label className="min-w-0">
                <span className="text-xs text-slate-600">
                  {platform} profile
                </span>
                <input
                  type="url"
                  name={platform.toLowerCase() + "Profile"}
                  value={links[i]}
                  onChange={(e) =>
                    setLinks(
                      links.map((v, j) => (j === i ? e.target.value : v)),
                    )
                  }
                  placeholder={`https://${platform.toLowerCase()}.com/…`}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-normal focus:outline-2 focus:outline-plum"
                />
              </label>
              <label className="min-w-0">
                <span className="text-xs text-slate-600">
                  {i ? "Followers" : "Subscribers"}
                </span>
                <input
                  type="number"
                  min="0"
                  name={i ? "instagramFollowers" : "youtubeSubscribers"}
                  value={counts[i]}
                  onChange={(e) =>
                    setCounts(
                      counts.map((v, j) => (j === i ? e.target.value : v)),
                    )
                  }
                  placeholder={i ? "5,00,000" : "1,00,000"}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-normal focus:outline-2 focus:outline-plum"
                />
              </label>
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-6 w-full cursor-pointer rounded-xl bg-plum px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting
            ? "Checking & sending OTPs..."
            : "Submit & access dashboard →"}
        </button>
      </form>

      {otpModalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby={otpHeadingId}
          onClick={() => setOtpModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-lilac bg-white p-6 shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-plum">
                  2-Step Verification
                </p>
                <h3
                  id={otpHeadingId}
                  className="mt-1 text-xl font-bold tracking-tight text-ink"
                >
                  Verify Email &amp; WhatsApp OTP
                </h3>
                <p className="mt-1 text-xs text-slate-600">
                  Enter the 6-digit codes sent to{" "}
                  <span className="font-semibold text-ink">{email}</span> and{" "}
                  <span className="font-semibold text-ink">{phone}</span>.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close verification popup"
                onClick={() => setOtpModalOpen(false)}
                className="cursor-pointer rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleVerifyOtps} className="mt-5 grid gap-4">
              {otpError ? (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-900"
                >
                  {otpError}
                </p>
              ) : null}

              <div>
                <div className="flex items-center justify-between text-sm font-medium text-ink">
                  <label htmlFor="partner-email-otp">Email 6-digit OTP *</label>
                  {emailVerifiedToken ? (
                    <span className="text-xs font-semibold text-emerald-700">
                      ✓ Verified
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={resendCooldown > 0 || resendingChannel !== null}
                      onClick={() => handleResend("email")}
                      className="cursor-pointer text-xs font-semibold text-plum hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {resendingChannel === "email"
                        ? "Sending…"
                        : resendCooldown > 0
                          ? `Resend (${resendCooldown}s)`
                          : "Resend"}
                    </button>
                  )}
                </div>
                <OtpBoxes
                  idPrefix="partner-email-otp"
                  label="Email OTP"
                  value={emailOtp}
                  onChange={setEmailOtp}
                  disabled={Boolean(emailVerifiedToken)}
                  autoFocus
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-sm font-medium text-ink">
                  <label htmlFor="partner-whatsapp-otp">
                    WhatsApp 6-digit OTP *
                  </label>
                  {whatsappVerifiedToken ? (
                    <span className="text-xs font-semibold text-emerald-700">
                      ✓ Verified
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={resendCooldown > 0 || resendingChannel !== null}
                      onClick={() => handleResend("whatsapp")}
                      className="cursor-pointer text-xs font-semibold text-plum hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {resendingChannel === "whatsapp"
                        ? "Sending…"
                        : resendCooldown > 0
                          ? `Resend (${resendCooldown}s)`
                          : "Resend"}
                    </button>
                  )}
                </div>
                <OtpBoxes
                  idPrefix="partner-whatsapp-otp"
                  label="WhatsApp OTP"
                  value={whatsappOtp}
                  onChange={setWhatsappOtp}
                  disabled={Boolean(whatsappVerifiedToken)}
                />
              </div>

              <button
                type="submit"
                disabled={otpSubmitting}
                className="mt-1 w-full cursor-pointer rounded-xl bg-plum px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
              >
                {otpSubmitting
                  ? "Verifying OTPs..."
                  : "Verify & access dashboard →"}
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
