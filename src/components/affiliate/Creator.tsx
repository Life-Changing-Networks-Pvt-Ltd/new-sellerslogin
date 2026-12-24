"use client";
import { WhatsAppPreview } from "./ChannelPreview";
import { Sticker } from "./Doodle";
import { Programme, Partnerships } from "./Programme";
import {
  PartnerEnquiryModal,
  type BusinessPartnerType,
} from "./PartnerEnquiryModal";

import { useEffect, useState } from "react";
import { action } from "./Studio";
import {
  trackPartnerActivity,
  usePartnerJourneyExitTracker,
} from "@/lib/partnerRegistrationAnalytics";

import type { PartnerPlan } from "@/lib/partner-tiers";

const channels = ["WhatsApp", "Email", "Social post"];
export function Creator({ categories }: { categories?: PartnerPlan[] }) {
  const [name, edit] = useState("Asha");
  const [channel, choose] = useState(0);
  const [status, notify] = useState("");
  const [stage, move] = useState(1);
  const [enquiryType, setEnquiryType] =
    useState<BusinessPartnerType | null>(null);

  usePartnerJourneyExitTracker({ stage: "partner-overview" });

  useEffect(() => {
    trackPartnerActivity({
      eventType: "step_enter",
      stage: "partner-overview",
    });
  }, []);

  const handleOpenEnquiry = (type: BusinessPartnerType) => {
    setEnquiryType(type);
    trackPartnerActivity({
      eventType: "enquiry_modal_open",
      stage: "partner-overview",
      planGroup: type,
    });
  };
  const greeting = name.trim() || "there";
  const pitch = [
    "Hi " +
      greeting +
      "! Ready to take your shop online? Try building a sample storefront with SellersLogin.",
    "A storefront for your business\n\nHello " +
      greeting +
      ",\n\nYou can set up a product catalogue, track deliveries and manage customer orders with SellersLogin. Try the store preview here.",
    "From the first product to the first delivery, see how a SellersLogin store works. Try the interactive demo below.",
  ][channel];
  const draft =
    "Partner disclosure: I may earn a commission if you join.\n\n" +
    pitch +
    "\n[Add your referral link]";
  return (
    <main>
      <Programme categories={categories} onEnquire={handleOpenEnquiry} />
      <section id="draft" className="bg-mist px-5 py-16">
        <div className="mx-auto max-w-[1100px] grid gap-10 lg:grid-cols-2 items-center">
          <div>
            <h2 className="text-4xl font-bold tracking-tight">
              <Sticker icon="plane" classes="block mb-3 size-28" />
              Write your invitation
            </h2>
            <p className="mt-4 text-slate-600">
              Pick a channel, copy your draft and add your referral link before
              sharing.
            </p>
            <div className="flex flex-wrap gap-2 my-6">
              {channels.map((c, i) => (
                <button
                  key={c}
                  className="cursor-pointer rounded-full px-4 py-2 text-sm bg-white aria-pressed:bg-[#211737] aria-pressed:text-white"
                  aria-pressed={i === channel}
                  onClick={() => {
                    choose(i);
                    notify("");
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
            {channel !== 2 && (
              <label>
                Seller name
                <input
                  className="block bg-white p-3 mt-2 w-full rounded-xl"
                  value={name}
                  maxLength={40}
                  onChange={(e) => {
                    edit(e.target.value);
                    notify("");
                  }}
                />
              </label>
            )}
          </div>
          <div className="bg-white rounded-3xl shadow-lg shadow-purple-900/10 p-7">
            <b className="flex items-center gap-4">
              <Sticker
                key={channel}
                icon={(["link", "mail", "tap"] as const)[channel]}
                classes="size-16"
              />
              {channels[channel]} draft
            </b>
            {channel === 0 ? (
              <div className="my-5">
                <WhatsAppPreview message={draft} partner />
              </div>
            ) : (
              <p className="whitespace-pre-line wrap-anywhere my-5 rounded-xl bg-mist p-5">
                {draft}
              </p>
            )}
            <button
              className={action}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(draft);
                  notify("Copied");
                } catch {
                  notify("Select the draft above to copy it manually.");
                }
              }}
            >
              Copy draft
            </button>{" "}
            <span role="status" className="text-sm">
              {status}
            </span>
          </div>
        </div>
      </section>
      <section id="journey" className="max-w-[1100px] mx-auto py-20 px-5">
        <h2 className="text-4xl font-bold tracking-tight">
          How referrals work
        </h2>
        <div className="grid sm:grid-cols-3 gap-3 mt-8">
          {["Share your link", "Track the seller", "Review commission"].map(
            (label, i) => (
              <button
                key={label}
                onClick={() => move(i)}
                aria-pressed={stage === i}
                className="p-5 rounded-xl cursor-pointer font-semibold text-left bg-mist aria-pressed:bg-plum aria-pressed:text-white"
              >
                <Sticker
                  icon={(["link", "store", "trophy"] as const)[i]}
                  badge
                  classes="size-20 mb-3 block"
                />
                0{i + 1} · {label}
              </button>
            ),
          )}
        </div>
        <div
          className="mt-4 bg-mist rounded-xl p-6 text-lg flex flex-wrap sm:flex-nowrap items-center gap-5"
          aria-live="polite"
        >
          <Sticker
            icon={(["plane", "chart", "wallet"] as const)[stage]}
            classes="size-24"
          />
          {
            [
              "Sign in with your registered email. Add your assigned referral link to your invitation so the signup can be attributed to you.",
              "Check your referrals for the seller’s progress. The qualifying milestone may be registration, verification or the first paid plan.",
              "Review transaction details in your account. Sales commission is calculated on total eligible sales from your referrals.",
            ][stage]
          }
        </div>
      </section>
      <Partnerships categories={categories} onEnquire={handleOpenEnquiry} />
      {enquiryType ? (
        <PartnerEnquiryModal
          key={enquiryType}
          openType={enquiryType}
          onClose={() => setEnquiryType(null)}
        />
      ) : null}
    </main>
  );
}
