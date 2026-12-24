"use client";
import Link from "next/link";
import { PartnerHero } from "./PartnerHero";
import { PartnerTypesSection } from "./PartnerTypesSection";
import type { BusinessPartnerType } from "./PartnerEnquiryModal";
import { useEffect, useId, useState } from "react";
import { Sticker, Doodle } from "./Doodle";
import { cash, action } from "./Studio";
import {
  BUSINESS_PARTNER_BENEFITS,
  PARTNER_CONTACT_EMAIL as contact,
  audiences,
  creatorTier,
  estimate,
  explainTier,
  formatRequirementRange,
  normalizeSocialUrl,
  plans as defaultPlans,
  type PartnerPlan,
} from "@/lib/partner-tiers";
import { trackPartnerActivity } from "@/lib/partnerRegistrationAnalytics";

export { creatorTier, estimate };

const heading =
  "text-3xl sm:text-4xl font-bold tracking-[-.045em] leading-tight";
const wrap = "max-w-[1140px] px-5 mx-auto py-14 sm:py-20";
const input =
  "mt-2 block w-full min-w-0 rounded-xl border border-slate-300 bg-white p-3 text-base font-normal focus:outline-plum";
const tabs =
  "rounded-xl py-2.5 px-2 text-sm font-semibold text-slate-600 cursor-pointer aria-pressed:bg-white aria-pressed:text-plum aria-pressed:shadow-sm";

function SocialIcon({ platform }: { platform: string }) {
  return platform === "YouTube" ? (
    <svg aria-hidden="true" viewBox="0 0 28 28" className="size-6 shrink-0">
      <rect x="1" y="5" width="26" height="18" rx="5" fill="#f00" />
      <path fill="white" d="M11 9.5 19 14 11 18.5Z" />
    </svg>
  ) : (
    <span
      aria-hidden="true"
      className="grid size-6 shrink-0 place-items-center"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-[21px] rounded-[6px] bg-linear-to-tr from-amber-400 via-pink-600 to-purple-700"
        stroke="white"
        strokeWidth="1.8"
        fill="none"
      >
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.3" cy="6.9" r="1.1" fill="white" stroke="none" />
      </svg>
    </span>
  );
}

function AudienceGuide({
  tier,
  categories,
}: {
  tier: number;
  categories: PartnerPlan[];
}) {
  const highlight = (i: number) =>
    tier === i ? "bg-mist text-plum font-semibold" : "text-slate-700";
  const categoryList = categories.length ? categories : defaultPlans;
  return (
    <div className="mt-7 overflow-x-auto">
      <table className="w-full text-center text-[11px] sm:text-sm">
        <caption className="sr-only">
          Partner category eligibility and commission rates
        </caption>
        <thead>
          <tr>
            <th scope="col" className="py-2 pr-2 text-left sm:pr-3">
              Influencer tier
            </th>
            {categoryList.map((plan, i) => (
              <th
                scope="col"
                key={plan.id || plan.name}
                className={
                  "rounded-t-xl px-1.5 py-2 sm:whitespace-nowrap sm:px-2 " +
                  highlight(i)
                }
              >
                {plan.name} · {plan.rate}%
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {audiences.map(({ platform, metric }) => {
            const isYoutube = platform === "YouTube";
            return (
              <tr key={platform} className="border-t border-slate-100">
                <th scope="row" className="py-2.5 pr-2 text-left sm:pr-3">
                  <span className="flex items-center gap-1.5 sm:gap-3">
                    <SocialIcon platform={platform} />
                    <span>
                      {platform}
                      <span className="block text-[11px] font-normal text-slate-600 sm:text-xs">
                        {metric}
                      </span>
                    </span>
                  </span>
                </th>
                {categoryList.map((plan, i) => {
                  const req = plan.requirements;
                  const text = req
                    ? formatRequirementRange(
                        isYoutube ? req.youtubeMin : req.instagramMin,
                        isYoutube ? req.youtubeMax : req.instagramMax,
                      )
                    : "—";
                  return (
                    <td
                      key={plan.id || plan.name}
                      className={"px-1.5 sm:whitespace-nowrap sm:px-2 " + highlight(i)}
                    >
                      {text}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">
        Reach either threshold for higher partner tiers. Below all thresholds? You’re {categoryList[0]?.name || "Standard"}.
      </p>
    </div>
  );
}

export function Programme({
  onEnquire,
  categories = defaultPlans,
}: {
  onEnquire: (type: BusinessPartnerType) => void;
  categories?: PartnerPlan[];
}) {
  const planList = categories.length ? categories : defaultPlans;
  const [tier, select] = useState(Math.min(1, planList.length - 1));
  const [volume, setVolume] = useState(1000000);
  const activeTier = Math.min(tier, planList.length - 1);
  const { name, rate } = planList[activeTier];
  const { earnings } = estimate(volume, rate);
  const maxRate = Math.max(...planList.map((p) => p.rate));
  return (
    <>
      <PartnerHero maxRate={maxRate} />
      <PartnerTypesSection categories={planList} onEnquire={onEnquire} />
      <section
        className={wrap + " grid items-center gap-10 lg:grid-cols-2 lg:gap-16"}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-3 text-sm font-semibold text-plum">
            <Doodle kind="promote" classes="size-20" />
            SellersLogin Partner
          </div>
          <h2 className="mt-4 text-[clamp(2.2rem,4vw,3.4rem)] font-bold tracking-[-.06em] leading-[1.06]">
            Refer sellers.
            <br />
            <span className="text-[#9141dc]">Earn as they sell.</span>
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-slate-600">
            Introduce businesses to SellersLogin. Each time a referred seller
            makes an eligible sale, you earn a share of total referred sales.
          </p>
          <AudienceGuide tier={activeTier} categories={planList} />
          <div className="mt-6 flex gap-5 items-center flex-wrap">
            <a className={action} href="#apply">
              Become a partner →
            </a>
            <a className="font-semibold text-plum" href="#business">
              For agencies ↓
            </a>
          </div>
        </div>
        <aside
          id="earnings"
          className="min-w-0 rounded-[28px] bg-white p-5 sm:p-8 border border-[#ece5f4] shadow-[0_18px_60px_-20px_#52288426]"
        >
          <div className="flex justify-between items-center">
            <h2 className="font-semibold">Commission calculator</h2>
            <button
              className="cursor-pointer text-sm text-slate-600 underline"
              onClick={() => {
                select(Math.min(1, planList.length - 1));
                setVolume(1000000);
              }}
            >
              Reset
            </button>
          </div>
          <div
            className="my-5 grid gap-1 rounded-2xl p-1 bg-mist"
            style={{
              gridTemplateColumns: `repeat(${planList.length}, minmax(0, 1fr))`,
            }}
            role="group"
            aria-label="Partner type"
          >
            {planList.map((plan, i) => (
              <button
                className={tabs}
                key={plan.id || plan.name}
                aria-pressed={activeTier === i}
                onClick={() => select(i)}
              >
                {plan.name}
                <span className="block text-xs">{plan.rate}%</span>
              </button>
            ))}
          </div>
          <label className="block text-sm text-slate-600">
            Monthly seller sales{" "}
            <b className="block mt-1 text-2xl tracking-tight text-ink">
              {cash(volume)}
            </b>
            <input
              className="earnings-range mt-1 w-full cursor-pointer"
              type="range"
              min={0}
              max={5000000}
              step={25000}
              aria-label="Monthly seller sales"
              aria-valuetext={cash(volume)}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              style={{
                background:
                  "linear-gradient(to right,#9950e3 " +
                  volume / 50000 +
                  "%,#eeeaf4 0) center / 100% 5px no-repeat",
              }}
            />
          </label>
          <div className="flex justify-between text-xs text-slate-500">
            <span>₹0</span>
            <span>₹50 lakh</span>
          </div>
          <p className="flex justify-between my-5 text-sm">
            Total referred sales <b>{cash(volume)}</b>
          </p>
          <div
            className="bg-mist rounded-2xl flex items-center gap-2 p-4 justify-between"
            aria-live="polite"
          >
            <div>
              <p className="text-sm text-plum font-semibold">
                {name} · Monthly estimate
              </p>
              <strong className="text-4xl font-bold tracking-tight block my-1">
                {cash(earnings)}
              </strong>
              <p className="text-sm text-slate-600">
                {rate}% of {cash(volume)}
              </p>
            </div>
            <Sticker icon="coins" classes="size-16 sm:size-20" />
          </div>
          <p className="text-xs leading-relaxed mt-4 text-slate-600">
            Commission is calculated on eligible sales from your referrals.
            Actual earnings vary with sales and programme terms.
          </p>
        </aside>
      </section>
      <section id="plans" className="bg-mist">
        <div className={wrap}>
          <h2 className={heading}>Choose your partner programme</h2>
          <p className="mt-3 text-slate-600">
            Join as a standard affiliate or apply as an influencer or brand
            ambassador.
          </p>
          <div className="grid gap-4 lg:grid-cols-3 mt-8">
            {planList.map((plan, i) => (
              <article
                key={plan.id || plan.name}
                className="flex flex-col rounded-3xl border border-lilac bg-white p-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold tracking-tight">
                    {plan.name}
                  </h3>
                  <Sticker
                    icon={(["link", "plane", "trophy"] as const)[Math.min(i, 2)]}
                    classes="size-16"
                  />
                </div>
                <p className="text-sm text-slate-600 mt-3">
                  {plan.description}
                </p>
                <p className="my-5 border-b border-slate-100 pb-4 text-sm">
                  <strong className="text-3xl text-plum">{plan.rate}%</strong>{" "}
                  of referred sales
                </p>
                <ul className="mb-6 text-sm space-y-3">
                  {plan.benefits.map((item) => (
                    <li className="flex gap-2" key={item}>
                      <span className="text-plum">✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
                <a
                  href="#earnings"
                  onClick={() => select(i)}
                  className="mt-auto font-semibold text-plum"
                >
                  Estimate {plan.name} earnings →
                </a>
              </article>
            ))}
          </div>
          <p className="mt-6 leading-relaxed text-sm text-slate-700">
            <b>Keeping your creator benefits.</b> Submit your public profiles
            for review. To retain free website access and tools, publish videos
            about SellersLogin as agreed with the team. Confirm the content
            schedule and usage limits when you apply.
          </p>
        </div>
      </section>
      <Application categories={planList} onSelectTier={select} />
    </>
  );
}

function Application({
  onSelectTier,
  categories = defaultPlans,
}: {
  onSelectTier: (tier: number) => void;
  categories?: PartnerPlan[];
}) {
  const [links, setLinks] = useState(["", ""]);
  const [counts, setCounts] = useState(["", ""]);
  const [ready, mark] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const modalHeadingId = useId();
  const ytCount = counts[0] !== "" ? Number(counts[0]) : 0;

  useEffect(() => {
    if (!submitted) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSubmitted(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [submitted]);
  const igCount = counts[1] !== "" ? Number(counts[1]) : 0;
  const planList = categories.length ? categories : defaultPlans;
  const tier = creatorTier(ytCount, igCount, planList);
  const plan = planList[tier] || planList[0];
  const platforms = audiences.map(({ platform }) => platform);
  const normalizedLinks = platforms.map((p, i) =>
    normalizeSocialUrl(links[i], p),
  );
  const hasProfiles = normalizedLinks.some(Boolean);
  const canApply = platforms.every((_, i) => {
    if (!links[i].trim() && counts[i] === "") return true;
    return (
      Boolean(normalizedLinks[i]) &&
      counts[i] !== "" &&
      Number.isSafeInteger(Number(counts[i])) &&
      Number(counts[i]) >= 0
    );
  });
  const joinParams = new URLSearchParams();
  if (normalizedLinks[0]) joinParams.set("yt", normalizedLinks[0]);
  if (counts[0] !== "") joinParams.set("yts", counts[0]);
  if (normalizedLinks[1]) joinParams.set("ig", normalizedLinks[1]);
  if (counts[1] !== "") joinParams.set("igf", counts[1]);
  const joinQuery = joinParams.toString();
  const joinHref = joinQuery ? `/partner/join?${joinQuery}` : "/partner/join";

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    mark(true);
    if (!canApply) {
      setSubmitted(false);
      trackPartnerActivity({
        eventType: "tier_check_validation_error",
        stage: "partner-overview",
        message: "Invalid YouTube or Instagram link/count on tier calculator",
      });
      return;
    }
    setSubmitted(true);
    onSelectTier(tier);
    trackPartnerActivity({
      eventType: "tier_checked",
      stage: "partner-overview",
      planGroup: plan.name,
      commissionRate: plan.rate,
      youtubeProfile: normalizedLinks[0] || "",
      youtubeSubscribers: ytCount,
      instagramProfile: normalizedLinks[1] || "",
      instagramFollowers: igCount,
    });
  };
  return (
    <section
      id="apply"
      className={wrap + " grid gap-10 lg:grid-cols-[.85fr_1.15fr] items-center"}
    >
      <div>
        <Sticker icon="tap" classes="size-20" />
        <h2 className={heading}>Become a partner</h2>
        <p className="mt-3 leading-relaxed text-slate-600">
          Check your commission category and continue to the registration form.
        </p>
      </div>
      <div className="min-w-0 rounded-3xl border border-lilac p-5 sm:p-7">
        <form onSubmit={handleSubmit} noValidate>
          {platforms.map((p, i) => (
            <div
              key={p}
              className={
                "grid sm:grid-cols-[1.6fr_1fr] gap-3 text-sm font-medium" +
                (i ? " mt-4" : "")
              }
            >
              <label className="min-w-0">
                <span className="flex items-center gap-2">
                  <SocialIcon platform={p} />
                  {p} profile
                </span>
                <input
                  type="url"
                  name={p.toLowerCase() + "Profile"}
                  className={input}
                  placeholder={"https://" + p.toLowerCase() + ".com/…"}
                  maxLength={240}
                  value={links[i]}
                  onChange={(e) => {
                    mark(false);
                    setSubmitted(false);
                    setLinks(
                      links.map((v, j) => (j === i ? e.target.value : v)),
                    );
                  }}
                />
              </label>
              <label className="min-w-0">
                {i ? "Followers" : "Subscribers"}
                <input
                  name={i ? "instagramFollowers" : "youtubeSubscribers"}
                  className={input}
                  type="number"
                  min="0"
                  placeholder={i ? "5,00,000" : "1,00,000"}
                  value={counts[i]}
                  onChange={(e) => {
                    mark(false);
                    setSubmitted(false);
                    setCounts(
                      counts.map((v, j) => (j === i ? e.target.value : v)),
                    );
                  }}
                />
              </label>
            </div>
          ))}
          {ready && !canApply && (
            <p role="alert" className="mt-4 text-red-800 text-sm">
              Enter a valid {platforms[0]} or {platforms[1]} link and a
              whole-number count.
            </p>
          )}
          <button type="submit" className={action + " mt-5 w-full sm:w-auto"}>
            Check my category →
          </button>
        </form>
      </div>
      {submitted ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby={modalHeadingId}
          onClick={() => setSubmitted(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl border border-lilac bg-white p-6 shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-plum">
                  Your eligible category
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
                  <h3
                    id={modalHeadingId}
                    className="text-2xl font-bold tracking-tight text-ink"
                  >
                    {plan.name} Category
                  </h3>
                  <span className="rounded-full bg-plum px-3 py-1 text-xs font-semibold text-white">
                    {plan.rate}% commission
                  </span>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close category popup"
                onClick={() => setSubmitted(false)}
                className="cursor-pointer rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                ✕
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {explainTier(tier, ytCount, igCount, hasProfiles, planList)}
            </p>
            <ul className="mt-4 space-y-2 rounded-2xl bg-mist p-4 text-sm text-slate-700">
              {plan.benefits.map((benefit) => (
                <li key={benefit} className="flex gap-2">
                  <span className="text-plum">✓</span>
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href={joinHref}
                onClick={() =>
                  trackPartnerActivity({
                    eventType: "continue_to_registration",
                    stage: "partner-overview",
                    planGroup: plan.name,
                    commissionRate: plan.rate,
                    youtubeProfile: normalizedLinks[0] || "",
                    youtubeSubscribers: ytCount,
                    instagramProfile: normalizedLinks[1] || "",
                    instagramFollowers: igCount,
                  })
                }
                className={action + " flex-1 whitespace-nowrap text-center text-sm"}
              >
                Continue to registration →
              </Link>
              <a
                href="#earnings"
                onClick={() => {
                  onSelectTier(tier);
                  setSubmitted(false);
                }}
                className="rounded-xl border border-lilac bg-white px-4 py-3 text-sm font-semibold text-plum hover:border-brand"
              >
                Estimate earnings ↑
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export function Partnerships({
  onEnquire,
  categories = defaultPlans,
}: {
  onEnquire: (type: BusinessPartnerType) => void;
  categories?: PartnerPlan[];
}) {
  const [month, change] = useState(1);
  const history = [
    [8, 4, 500000],
    [12, 7, 1000000],
    [18, 10, 1500000],
  ];
  const [signups, active, volume] = history[month];
  const samplePlan = categories[1] || categories[0] || defaultPlans[1];
  const { earnings } = estimate(volume, samplePlan.rate);
  return (
    <>
      <section
        id="analytics"
        className={wrap + " grid gap-10 lg:grid-cols-2 items-center"}
      >
        <div>
          <Sticker icon="chart" classes="size-24" />
          <h2 className={heading}>Track referrals and earnings</h2>
          <p className="my-5 text-slate-600 leading-relaxed">
            Follow seller signups, see which referrals generate sales and review
            your commission. Select a month to explore a sample Micro account.
          </p>
          <a
            className="text-plum font-semibold"
            href="https://affiliate.sellerslogin.com/"
          >
            Sign in to your dashboard →
          </a>
        </div>
        <div className="rounded-3xl bg-mist p-6">
          <div className="grid grid-cols-3 gap-1">
            {history.map((_, i) => (
              <button
                key={i}
                className={tabs}
                onClick={() => change(i)}
                aria-pressed={month === i}
              >
                Month {i + 1}
              </button>
            ))}
          </div>
          <dl
            aria-live="polite"
            className="mt-5 rounded-2xl bg-white p-5 divide-y divide-slate-100"
          >
            {[
              ["Seller signups", signups],
              ["Active sellers", active],
              ["Eligible sales", cash(volume)],
              ["Commission", cash(earnings)],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between gap-2 py-3 last:text-plum last:font-bold"
              >
                <dt>{label}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-slate-600">
            Example only · {samplePlan.rate}% {samplePlan.name} share of eligible referred sales
          </p>
        </div>
      </section>
      <section id="business" className="bg-mist">
        <div className={wrap}>
          <h2 className={heading}>Partner with us as a business</h2>
          <div className="grid gap-5 mt-8 md:grid-cols-2">
            <article className="bg-white rounded-3xl p-7 flex flex-col items-start">
              <Sticker icon="deal" classes="size-20" />
              <h3 className="mt-3 text-2xl font-bold">
                Authorised channel partner
              </h3>
              <p className="my-3 text-slate-600">
                For agencies that help businesses launch and manage online
                stores.
              </p>
              <p className="text-lg font-semibold text-plum">
                Investment · US$1,500–5,000
              </p>
              <ul className="space-y-2 text-sm my-5">
                {BUSINESS_PARTNER_BENEFITS.map((x) => (
                  <li key={x}>✓ {x}</li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => onEnquire("Authorised Channel Partner")}
                className="mt-auto cursor-pointer font-semibold text-plum hover:underline"
              >
                Enquire about agency terms →
              </button>
            </article>
            <article className="bg-white rounded-3xl p-7 flex flex-col items-start">
              <Sticker icon="store" classes="size-20" />
              <h3 className="mt-3 text-2xl font-bold">
                City or country partner
              </h3>
              <p className="my-3 text-slate-600 leading-relaxed">
                Help introduce SellersLogin to businesses in your region. Tell
                us where you operate, who you work with and how you would
                support local sellers.
              </p>
              <ul className="space-y-2 text-sm mb-5">
                {BUSINESS_PARTNER_BENEFITS.map((x) => (
                  <li key={x}>✓ {x}</li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-3 my-4">
                {(["City", "Country"] as const).map((type) => (
                  <button
                    type="button"
                    key={type}
                    onClick={() =>
                      onEnquire(
                        type === "City" ? "City Partner" : "Country Partner",
                      )
                    }
                    className="cursor-pointer rounded-xl border border-lilac px-4 py-3 font-semibold text-plum hover:bg-mist"
                  >
                    {type} enquiry →
                  </button>
                ))}
              </div>
              <a
                className="text-sm underline text-plum"
                href={"mailto:" + contact}
              >
                {contact}
              </a>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
