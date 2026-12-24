"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { SUPPORT_EMAIL } from "@/lib/partner-tiers";
import { trackPartnerActivity } from "@/lib/partnerRegistrationAnalytics";

export type BusinessPartnerType =
  | "Authorised Channel Partner"
  | "City Partner"
  | "Country Partner";

const PARTNER_TYPES: BusinessPartnerType[] = [
  "Authorised Channel Partner",
  "City Partner",
  "Country Partner",
];

const INVESTMENT_OPTIONS = [
  "$1,500 – $3,000 USD",
  "$3,000 – $5,000 USD",
  "$5,000+ USD",
];

/** Popup enquiry form for Authorised Channel Partner and City / Country Partner. */
export function PartnerEnquiryModal({
  openType,
  onClose,
}: {
  openType: BusinessPartnerType;
  onClose: () => void;
}) {
  const [partnerType, setPartnerType] =
    useState<BusinessPartnerType>(openType);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [territory, setTerritory] = useState("");
  const [investment, setInvestment] = useState(INVESTMENT_OPTIONS[0]);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const headingId = useId();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const isChannel = partnerType === "Authorised Channel Partner";

  const formattedMessage = () =>
    [
      `Partnership Type: ${partnerType}`,
      `City / Country / Territory: ${territory}`,
      isChannel ? `Investment Budget: ${investment}` : null,
      company ? `Company / Agency: ${company}` : null,
      "",
      message,
    ]
      .filter((line) => line !== null)
      .join("\n");

  const mailtoHref = () => {
    const subject = `SellersLogin ${partnerType} Enquiry${company ? ` — ${company}` : ""}`;
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone}`,
      formattedMessage(),
    ].join("\n");
    return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          businessName: company,
          subject: `${partnerType} Enquiry (${territory})`,
          message: formattedMessage(),
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        throw new Error(
          data.error || "Unable to submit your enquiry right now.",
        );
      }
      setSent(true);
      trackPartnerActivity({
        eventType: "enquiry_submitted",
        stage: "partner-overview",
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        enteredCity: territory.trim(),
        planGroup: partnerType,
        metadata: { company: company.trim(), investment: isChannel ? investment : "" },
      });
      setName("");
      setEmail("");
      setPhone("");
      setCompany("");
      setTerritory("");
      setMessage("");
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Unable to send your enquiry right now.";
      setError(msg);
      trackPartnerActivity({
        eventType: "enquiry_failed",
        stage: "partner-overview",
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        enteredCity: territory.trim(),
        planGroup: partnerType,
        message: msg,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={headingId}
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-lilac bg-white p-6 shadow-2xl sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-plum">
              Business Partnership Enquiry
            </p>
            <h2
              id={headingId}
              className="mt-1 text-xl font-bold tracking-tight text-ink"
            >
              Apply as {partnerType}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {isChannel
                ? "Investment range: $1,500 – $5,000 USD. "
                : "Includes full dashboard access, training & priority support. "}
              Our team will contact you after reviewing your details.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close enquiry form"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            ✕
          </button>
        </div>

        {sent ? (
          <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
            <p className="font-semibold">Partnership enquiry sent!</p>
            <p className="mt-1 text-emerald-800">
              Your details have been emailed to our team at{" "}
              <span className="font-medium">{SUPPORT_EMAIL}</span>. We will
              connect with you shortly to discuss onboarding and setup.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 cursor-pointer rounded-lg bg-plum px-4 py-2 text-sm font-semibold text-white hover:bg-ink"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
            {error ? (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-900"
              >
                <p>{error}</p>
                <a
                  href={mailtoHref()}
                  className="mt-2 inline-flex font-semibold text-plum underline"
                >
                  Send via Email App to {SUPPORT_EMAIL} →
                </a>
              </div>
            ) : null}

            <label className="block text-sm font-medium text-ink">
              Partner type
              <select
                name="partnerType"
                value={partnerType}
                onChange={(e) =>
                  setPartnerType(e.target.value as BusinessPartnerType)
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-2 focus:outline-plum"
              >
                {PARTNER_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-ink">
                Full name *
                <input
                  type="text"
                  name="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-2 focus:outline-plum"
                />
              </label>
              <label className="block text-sm font-medium text-ink">
                Email *
                <input
                  type="email"
                  name="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-2 focus:outline-plum"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-ink">
                Phone / WhatsApp *
                <input
                  type="tel"
                  name="phone"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-2 focus:outline-plum"
                />
              </label>
              <label className="block text-sm font-medium text-ink">
                City / Country *
                <input
                  type="text"
                  name="territory"
                  required
                  value={territory}
                  onChange={(e) => setTerritory(e.target.value)}
                  placeholder="e.g. Delhi, India"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-2 focus:outline-plum"
                />
              </label>
            </div>

            <div
              className={
                isChannel ? "grid gap-4 sm:grid-cols-2" : "grid gap-4"
              }
            >
              <label className="block text-sm font-medium text-ink">
                Company / Agency name
                <input
                  type="text"
                  name="company"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Optional"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-2 focus:outline-plum"
                />
              </label>
              {isChannel ? (
                <label className="block text-sm font-medium text-ink">
                  Planned investment
                  <select
                    name="investment"
                    value={investment}
                    onChange={(e) => setInvestment(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-2 focus:outline-plum"
                  >
                    {INVESTMENT_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}
            </div>

            <label className="block text-sm font-medium text-ink">
              Your seller network &amp; details *
              <textarea
                name="message"
                required
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your team, business network, and target region..."
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-2 focus:outline-plum"
              />
            </label>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="cursor-pointer rounded-lg bg-plum px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Submitting..." : "Submit enquiry →"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
