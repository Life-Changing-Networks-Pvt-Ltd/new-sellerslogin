"use client";

import { useEffect, useId, useState, type FormEvent } from "react";

const DOCUMENTATION_URL = "https://documentation.sellerslogin.com";
const SUPPORT_EMAIL = "info@onlinepromotionhouse.com";

const TOPICS = [
  "Store Setup & Onboarding",
  "Payments & Settlement",
  "Orders & Shipping",
  "Automation & Modules",
  "Account & Billing",
  "Other",
];

type FormState = {
  name: string;
  email: string;
  phone: string;
  businessName: string;
  subject: string;
  message: string;
};

const initialForm: FormState = {
  name: "",
  email: "",
  phone: "",
  businessName: "",
  subject: TOPICS[0],
  message: "",
};

/** Two pastel footer cards for Help & Support (email modal) and Documentation & Tutorials. */
export function FooterSupportSection() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const headingId = useId();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const mailtoHref = () => {
    const subject = `SellersLogin Support: ${form.subject}${form.businessName ? ` — ${form.businessName}` : ""}`;
    const body = [
      `Name: ${form.name}`,
      `Email: ${form.email}`,
      `Phone: ${form.phone || "N/A"}`,
      `Business / Store: ${form.businessName || "N/A"}`,
      "",
      form.message,
    ].join("\n");
    return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleOpen = () => {
    setSent(false);
    setError("");
    setOpen(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        throw new Error(
          data.error || "Failed to submit support request. Please try again.",
        );
      }
      setSent(true);
      setForm(initialForm);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to send your request right now.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section
        aria-label="Support and Documentation"
        className="border-b border-[#ebe7f0] py-8"
      >
        <div className="grid gap-5 md:grid-cols-2">
          <button
            type="button"
            onClick={handleOpen}
            className="group flex cursor-pointer items-start gap-4 rounded-2xl border border-[#dfd0fa] bg-linear-to-br from-[#f6efff] via-[#fbf7ff] to-[#eef2ff] p-6 text-left transition hover:-translate-y-0.5 hover:border-[#b26cff] hover:shadow-md"
          >
            <span
              aria-hidden="true"
              className="grid size-12 shrink-0 place-items-center rounded-xl bg-white text-[#7030a0] shadow-xs ring-1 ring-[#e6d8fb]"
            >
              <svg
                viewBox="0 0 24 24"
                className="size-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />
              </svg>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-bold tracking-tight text-[#17152e]">
                Help &amp; Support
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-slate-600">
                Have a question about store setup, payments, or orders? Fill out a quick form and our team will email you back.
              </span>
              <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#7030a0] group-hover:underline">
                Raise a support request <span aria-hidden="true">→</span>
              </span>
            </span>
          </button>

          <a
            href={DOCUMENTATION_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-start gap-4 rounded-2xl border border-[#c7e6f5] bg-linear-to-br from-[#ecfeff] via-[#f2f9ff] to-[#f5f3ff] p-6 text-left transition hover:-translate-y-0.5 hover:border-[#60a5fa] hover:shadow-md"
          >
            <span
              aria-hidden="true"
              className="grid size-12 shrink-0 place-items-center rounded-xl bg-white text-[#0369a1] shadow-xs ring-1 ring-[#d3ebf8]"
            >
              <svg
                viewBox="0 0 24 24"
                className="size-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
              </svg>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-bold tracking-tight text-[#17152e]">
                Read our Documentation &amp; Tutorials
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-slate-600">
                Browse step-by-step guides, module walkthroughs, and tutorials to launch and grow your store.
              </span>
              <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0369a1] group-hover:underline">
                Open documentation <span aria-hidden="true">↗</span>
              </span>
            </span>
          </a>
        </div>
      </section>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby={headingId}
          onClick={() => setOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#d6bdf5] bg-white p-6 shadow-2xl sm:p-7"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#ebe7f0] pb-4">
              <div>
                <h2
                  id={headingId}
                  className="text-xl font-bold tracking-tight text-[#17152e]"
                >
                  Help &amp; Support
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Share your details and our team at{" "}
                  <span className="font-medium text-[#7030a0]">
                    {SUPPORT_EMAIL}
                  </span>{" "}
                  will get back to you.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close support form"
                onClick={() => setOpen(false)}
                className="cursor-pointer rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                ✕
              </button>
            </div>

            {sent ? (
              <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
                <p className="font-semibold">Support request sent!</p>
                <p className="mt-1 text-emerald-800">
                  We have received your details and forwarded them to{" "}
                  <span className="font-medium">{SUPPORT_EMAIL}</span>. Our
                  team will reply shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="mt-4 cursor-pointer rounded-lg bg-[#7030a0] px-4 py-2 text-sm font-semibold text-white hover:bg-[#57257d]"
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
                      className="mt-2 inline-flex font-semibold text-[#7030a0] underline"
                    >
                      Send via Email App to {SUPPORT_EMAIL} →
                    </a>
                  </div>
                ) : null}

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-medium text-[#17152e]">
                    Full name *
                    <input
                      type="text"
                      name="name"
                      required
                      value={form.name}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="Your name"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-2 focus:outline-[#7030a0]"
                    />
                  </label>
                  <label className="block text-sm font-medium text-[#17152e]">
                    Email *
                    <input
                      type="email"
                      name="email"
                      required
                      value={form.email}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, email: e.target.value }))
                      }
                      placeholder="you@example.com"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-2 focus:outline-[#7030a0]"
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-medium text-[#17152e]">
                    Phone / WhatsApp *
                    <input
                      type="tel"
                      name="phone"
                      required
                      value={form.phone}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, phone: e.target.value }))
                      }
                      placeholder="+91 98765 43210"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-2 focus:outline-[#7030a0]"
                    />
                  </label>
                  <label className="block text-sm font-medium text-[#17152e]">
                    Store / Business name
                    <input
                      type="text"
                      name="businessName"
                      value={form.businessName}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          businessName: e.target.value,
                        }))
                      }
                      placeholder="Optional"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-2 focus:outline-[#7030a0]"
                    />
                  </label>
                </div>

                <label className="block text-sm font-medium text-[#17152e]">
                  Topic
                  <select
                    name="subject"
                    value={form.subject}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, subject: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-2 focus:outline-[#7030a0]"
                  >
                    {TOPICS.map((topic) => (
                      <option key={topic} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-sm font-medium text-[#17152e]">
                  How can we help? *
                  <textarea
                    name="message"
                    required
                    rows={4}
                    value={form.message}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, message: e.target.value }))
                    }
                    placeholder="Describe your question or issue..."
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-2 focus:outline-[#7030a0]"
                  />
                </label>

                <div className="flex items-center justify-end gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="cursor-pointer rounded-lg bg-[#7030a0] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#57257d] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? "Sending..." : "Send request →"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
