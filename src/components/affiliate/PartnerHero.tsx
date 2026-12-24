"use client";

import { PartnerBackdrop } from "./Doodle";
import { action } from "./Studio";

export function PartnerHero({ maxRate: _maxRate = 35 }: { maxRate?: number }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-lilac bg-linear-to-b from-white to-mist px-5 py-16 text-center sm:py-24 lg:py-28">
      <PartnerBackdrop variant="partner" />
      <h1 className="mx-auto max-w-[960px] text-[clamp(1.75rem,3.6vw,3.35rem)] leading-[1.12] font-bold tracking-[-.04em]">
        Become Our Brand Ambassador, Authorized Partner or Country Partner{" "}
        <span className="text-[#8738ce]">
          &amp; reach into recurring and passive income.
        </span>
      </h1>
      <p className="mx-auto mt-6 max-w-[600px] text-base leading-relaxed text-slate-600 sm:text-lg">
        Our vision is to change every partner&apos;s life.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <a
          href="#apply"
          className={action}
        >
          Check my eligibility →
        </a>
        <a
          href="#earnings"
          className="rounded-xl bg-white border border-lilac px-5 py-3 font-semibold hover:border-brand"
        >
          Estimate earnings ↓
        </a>
      </div>
    </section>
  );
}
