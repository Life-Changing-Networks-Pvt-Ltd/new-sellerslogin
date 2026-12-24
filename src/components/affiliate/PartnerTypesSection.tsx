"use client";

import Link from "next/link";
import { Sticker } from "./Doodle";
import {
  BUSINESS_PARTNER_BENEFITS,
  plans as defaultPlans,
  type PartnerPlan,
} from "@/lib/partner-tiers";
import type { BusinessPartnerType } from "./PartnerEnquiryModal";

/** Showcases the 3 SellersLogin partner types with direct signup vs enquiry modal actions. */
export function PartnerTypesSection({
  onEnquire,
  categories = defaultPlans,
}: {
  onEnquire: (type: BusinessPartnerType) => void;
  categories?: PartnerPlan[];
}) {
  const rateLine = categories.map((c) => `${c.name} (${c.rate}%)`).join(", ");
  const badgeLine = [...categories]
    .reverse()
    .map((c) => c.name)
    .join(" · ");
  return (
    <section id="partner-types" className="border-b border-lilac bg-mist/60">
      <div className="mx-auto max-w-[1140px] px-5 py-14 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[.16em] text-plum">
            Partnership models
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-[-.045em] leading-tight sm:text-4xl">
            Three types of SellersLogin Partners
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Join directly as an affiliate or creator to access your dashboard,
            or connect with our team for channel and territory partnerships.
          </p>
        </div>

        <div className="mt-9 grid gap-6 lg:grid-cols-3">
          {/* Type 1: Affiliate / Influencer / Brand Ambassador */}
          <article className="flex flex-col rounded-3xl border border-lilac bg-white p-6 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <span className="rounded-full bg-mist px-3 py-1 text-xs font-bold text-plum">
                {badgeLine}
              </span>
              <Sticker icon="plane" classes="size-14 shrink-0" />
            </div>
            <h3 className="mt-4 text-xl font-bold tracking-tight text-ink">
              Affiliate / Influencer / Brand Ambassador
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Earn recurring commissions across {rateLine} categories on
              eligible referred sales.
            </p>
            <ul className="my-5 space-y-2.5 text-sm text-slate-700">
              {[
                `${rateLine} tiers`,
                "Instant registration form & dashboard access",
                "Personal referral links & live tracking",
                "Creator tools & service discounts on higher tiers",
              ].map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="text-plum">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-auto flex flex-col gap-2 pt-2">
              <Link
                href="/partner/join"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-plum px-4 py-3 text-sm font-semibold text-white transition hover:bg-ink"
              >
                Fill form &amp; access dashboard →
              </Link>
              <a
                href="#apply"
                className="text-center text-xs font-semibold text-plum hover:underline"
              >
                Check my tier first ↓
              </a>
            </div>
          </article>

          {/* Type 2: Authorised Channel Partner */}
          <article className="flex flex-col rounded-3xl border border-lilac bg-white p-6 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <span className="rounded-full bg-[#fef3c7] px-3 py-1 text-xs font-bold text-[#92400e]">
                Investment: $1,500 – $5,000 USD
              </span>
              <Sticker icon="deal" classes="size-14 shrink-0" />
            </div>
            <h3 className="mt-4 text-xl font-bold tracking-tight text-ink">
              Authorised Channel Partner
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              For agencies and business partners helping sellers launch and
              scale on SellersLogin with $1,500–$5,000 USD investment.
            </p>
            <ul className="my-5 space-y-2.5 text-sm text-slate-700">
              {BUSINESS_PARTNER_BENEFITS.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="text-plum">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-2">
              <button
                type="button"
                onClick={() => onEnquire("Authorised Channel Partner")}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-plum bg-white px-4 py-2.5 text-sm font-semibold text-plum transition hover:bg-plum hover:text-white"
              >
                Enquire for Channel Partner →
              </button>
            </div>
          </article>

          {/* Type 3: City / Country Partner */}
          <article className="flex flex-col rounded-3xl border border-lilac bg-white p-6 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <span className="rounded-full bg-[#e0f2fe] px-3 py-1 text-xs font-bold text-[#075985]">
                City / Country Partner
              </span>
              <Sticker icon="store" classes="size-14 shrink-0" />
            </div>
            <h3 className="mt-4 text-xl font-bold tracking-tight text-ink">
              City / Country Partner
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Represent SellersLogin in your city or country and onboard local
              sellers with full platform access and dedicated support.
            </p>
            <ul className="my-5 space-y-2.5 text-sm text-slate-700">
              {BUSINESS_PARTNER_BENEFITS.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="text-plum">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-2">
              <button
                type="button"
                onClick={() => onEnquire("City Partner")}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-plum bg-white px-4 py-2.5 text-sm font-semibold text-plum transition hover:bg-plum hover:text-white"
              >
                Enquire for City / Country Partner →
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
