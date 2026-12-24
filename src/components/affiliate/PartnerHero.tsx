"use client";

import { PartnerBackdrop } from "./Doodle";
import { action } from "./Studio";

export function PartnerHero({ maxRate = 35 }: { maxRate?: number }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-lilac bg-linear-to-b from-white to-mist px-5 py-16 text-center sm:py-24 lg:py-28">
      <PartnerBackdrop variant="partner" />
      <h1 className="mx-auto max-w-[850px] text-[clamp(2rem,5.5vw,4.75rem)] leading-[1.07] font-bold tracking-[-.06em]">
        Turn your reach into
        <br />
        <span className="text-[#8738ce]">recurring income.</span>
      </h1>
      <p className="mx-auto mt-6 max-w-[580px] text-base leading-relaxed text-slate-600 sm:text-lg">
        Introduce sellers to your audience and earn up to {maxRate}% of eligible
        referred sales.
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
