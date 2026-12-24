import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/components/affiliate/SiteFooter";
import { PartnerJoinForm } from "@/components/affiliate/PartnerJoinForm";
import { Sticker } from "@/components/affiliate/Doodle";
import {
  PARTNER_DASHBOARD_URL,
  formatCompactRule,
  type PartnerPlan,
} from "@/lib/partner-tiers";
import { fetchPartnerCategories } from "@/lib/partner-backend";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Join SellersLogin Partner | Affiliate & Creator Registration",
  description:
    "Register as a SellersLogin affiliate, influencer, or brand ambassador to check your tier and access your partner dashboard.",
};

const str = (v: string | string[] | undefined) =>
  typeof v === "string" ? v : "";

async function PartnerJoinFormWithParams({
  searchParams,
  categories,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  categories: PartnerPlan[];
}) {
  const params = await searchParams;
  const initial = {
    yt: str(params.yt),
    yts: str(params.yts),
    ig: str(params.ig),
    igf: str(params.igf),
  };
  return <PartnerJoinForm initial={initial} categories={categories} />;
}

export default async function PartnerJoinPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const categories = await fetchPartnerCategories();
  const maxRate = Math.max(...categories.map((c) => c.rate));
  return (
    <div className="min-h-screen bg-white text-[#19162c]">
      <header id="top" className="border-b border-lilac">
        <nav className="mx-auto flex h-20 max-w-[1190px] items-center justify-between gap-3 px-4">
          <Link
            href="/partner"
            className="flex items-center text-sm font-bold tracking-tight sm:text-xl"
          >
            <Image src="/brand.svg" alt="" width={38} height={38} />
            SellersLogin Partner
          </Link>
          <div className="hidden gap-6 text-sm font-medium lg:flex">
            <Link href="/partner">Partner overview</Link>
            <Link href="/partner#partner-types">Partner types</Link>
            <Link href="/partner#earnings">Calculator</Link>
            <Link href="/">For sellers</Link>
          </div>
          <a
            className="rounded-xl bg-plum px-4 py-3 text-sm font-semibold text-white hover:bg-ink"
            href={PARTNER_DASHBOARD_URL}
          >
            Sign in
          </a>
        </nav>
      </header>

      <main className="bg-linear-to-b from-mist/70 to-white px-5 py-10 sm:py-16">
        <div className="mx-auto grid max-w-[1120px] items-center gap-10 lg:grid-cols-[.85fr_1.15fr] lg:gap-14">
          <div>
            <Link
              href="/partner"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-plum hover:underline"
            >
              ← Back to Partner
            </Link>

            <Sticker icon="plane" classes="mt-5 block size-14 -rotate-6" />

            <h1 className="mt-4 text-3xl font-bold tracking-[-.045em] leading-[1.08] sm:text-5xl">
              Become a SellersLogin{" "}
              <span className="text-plum">Partner.</span>
            </h1>
            <p className="mt-3 max-w-md text-base text-slate-600">
              Register once to unlock your partner dashboard and earn up to {maxRate}%
              on referred sales.
            </p>

            <div className="mt-7 grid grid-cols-3 gap-3">
              {categories.map((tier) => (
                <div
                  key={tier.id || tier.name}
                  className="rounded-2xl border border-lilac bg-white p-3.5 text-center shadow-2xs"
                >
                  <span className="block text-xs font-semibold text-slate-600">
                    {tier.name}
                  </span>
                  <strong className="mt-0.5 block text-2xl font-bold text-plum">
                    {tier.rate}%
                  </strong>
                  <span className="mt-1 block text-[11px] leading-tight text-slate-500">
                    {formatCompactRule(tier)}
                  </span>
                </div>
              ))}
            </div>

            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-700">
              {["Instant tier check", "Referral link", "Live tracking"].map(
                (perk) => (
                  <li key={perk} className="flex items-center gap-1.5">
                    <span className="text-plum font-bold">✓</span>
                    <span>{perk}</span>
                  </li>
                ),
              )}
            </ul>
          </div>

          <Suspense
            fallback={
              <div
                aria-hidden="true"
                className="h-[520px] rounded-3xl border border-lilac bg-white/80 p-8"
              />
            }
          >
            <PartnerJoinFormWithParams searchParams={searchParams} categories={categories} />
          </Suspense>
        </div>
      </main>

      <SiteFooter partner />
    </div>
  );
}
