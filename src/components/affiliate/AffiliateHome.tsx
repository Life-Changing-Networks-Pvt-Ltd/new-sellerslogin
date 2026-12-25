import SignInForm from "./SignInForm";

import Image from "next/image";
import Link from "next/link";
import { PartnerBackdrop, Sticker } from "./Doodle";
import { HeroTypewriter, type TypewriterItem } from "./HeroTypewriter";
import { SiteFooter } from "./SiteFooter";
import { adminSignInUrl, DOMAIN_PURCHASE_PATH, DOMAIN_REGISTRATION_PATH } from "@/lib/domain-purchase";
import { NEXT_PUBLIC_VENDOR_REGISTRATION_URL } from "@/config/variables";

const HERO_FEATURE_ITEMS: TypewriterItem[] = [
  { text: "AI Web Builder", className: "text-[#7030a0]" },
  { text: "Email Automation", className: "text-[#2563eb]" },
  { text: "WhatsApp Automation", className: "text-[#16a34a]" },
  { text: "Billing Management System", className: "text-[#e11d48]" },
  { text: "Delivery Management System", className: "text-[#7030a0]" },
  { text: "Inventory Management", className: "text-[#2563eb]" },
  { text: "AI Voice Agents", className: "text-[#16a34a]" },
  { text: "Virtual Numbers", className: "text-[#e11d48]" },
  { text: "Advance SEO", className: "text-[#7030a0]" },
  { text: "LLM SEO", className: "text-[#2563eb]" },
  { text: "Shopping SEO", className: "text-[#16a34a]" },
  { text: "& Many More", className: "text-[#e11d48]" },
];

export default function AffiliateHome() {
  let signInUrl = "#sign-in-email";
  try { signInUrl = adminSignInUrl(); } catch { /* The inline form can report missing configuration. */ }
  return (
    <div className="min-h-screen bg-white text-[#17152e]">
      <header id="top" className="border-b border-[#ebe7f0] bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-6 py-5 sm:gap-6">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold">
            <Image src="/brand.svg" width={36} height={36} alt="" />
            SellersLogin
          </Link>
          <nav aria-label="Main navigation" className="flex flex-wrap items-center justify-end gap-2.5 text-sm font-medium">
            {/* <Link
              href={DOMAIN_PURCHASE_PATH}
              className="group inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#e3d1fa] px-4 py-2 font-semibold whitespace-nowrap transition hover:border-[#9141dc] hover:bg-[#faf6ff] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7030a0]"
            >
              <span className="bg-linear-to-r from-[#7029ad] via-[#a838dc] to-[#e11d48] bg-clip-text font-bold text-transparent">
                Claim Any Domain in ₹1
              </span>
              <span
                aria-hidden="true"
                className="text-[#a838dc] transition-transform motion-safe:group-hover:translate-x-0.5"
              >
                →
              </span>
            </Link> */}
            <Link
              href="/partner"
              className="hidden sm:inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#ebe7f0] px-4 py-2 font-semibold whitespace-nowrap text-[#17152e] transition hover:border-[#7030a0] hover:text-[#7030a0]"
            >
              Become our Partner
            </Link>
            <a href={signInUrl} className="rounded-lg bg-[#7030a0] px-4 py-2 text-sm font-semibold text-white hover:bg-[#57257d] md:hidden">Sign in</a>
          </nav>
        </div>
      </header>
      <main>
        <section className="relative isolate overflow-hidden bg-white">
          <PartnerBackdrop variant="home" />
          <div className="mx-auto max-w-5xl px-6 pt-16 pb-12 sm:pt-10 sm:pb-16">
            <div className="grid items-center gap-10 md:grid-cols-[1fr_360px]">
              <div>
                <p className="text-sm font-semibold uppercase tracking-widest text-[#7030a0]">SellersLogin</p>
                <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
                  A Complete Dashboard{" "}
                  <span className="block text-[#7030a0]">
                    for Any Sellers
                  </span>
                </h1>
                <p className="mt-5 text-lg font-medium text-slate-600 sm:text-xl">
                  and Get Features like
                </p>
                <p className="mt-1 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                  <HeroTypewriter
                    items={HERO_FEATURE_ITEMS}
                    className="min-h-[2.4em] lg:min-h-[1.25em]"
                    typingSpeed={40}
                    deletingSpeed={22}
                    pauseDuration={1100}
                  />
                </p>
              </div>
              <aside className="rounded-none border border-[#d6bdf5] bg-white p-8 shadow-[0_20px_50px_-12px_rgba(112,48,160,0.22)] ring-4 ring-[#f7f0ff]">
                <h2 className="text-2xl font-bold tracking-tight text-[#17152e]">
                  Join Us for{" "}
                  <span className="bg-linear-to-r from-[#7029ad] via-[#9141dc] to-[#c84bff] bg-clip-text text-transparent">
                    Free
                  </span>
                </h2>
                <SignInForm />
                <div className="mt-6 rounded-none border border-[#e7d8fa] bg-[#faf6ff] p-4 text-center">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                    New to SellersLogin?
                  </p>
                  <a
                    className="group mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg border-2 border-[#7030a0] bg-white px-4 py-2.5 text-sm font-semibold text-[#7030a0] shadow-xs transition hover:bg-[#7030a0] hover:text-white"
                    target="_blank"
                    rel="noopener noreferrer"
                    href={NEXT_PUBLIC_VENDOR_REGISTRATION_URL || DOMAIN_REGISTRATION_PATH}
                  >
                    <span>
                      Get Started for{" "}
                      <span className="bg-linear-to-r from-[#7029ad] via-[#9141dc] to-[#c84bff] bg-clip-text font-bold text-transparent group-hover:bg-none group-hover:text-white">
                        Free
                      </span>
                    </span>
                    <span aria-hidden="true">→</span>
                  </a>
                </div>
              </aside>
            </div>
          </div>
        </section>
        <section id="features" className="border-t border-[#ebe7f0] bg-white">
          <div className="mx-auto max-w-5xl px-6 py-12">
            <div className="rounded-3xl border border-[#ebe7f0] bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-5">
                <Sticker
                  icon="rocket"
                  classes="size-16 sm:size-20 -rotate-6"
                />
                <div className="min-w-0 sm:flex-1">
                  <h2 className="text-2xl font-bold tracking-tight text-[#17152e] sm:text-3xl">
                    Everything you need to sell
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
                    Build your storefront, accept payments, and track every order in one place.
                  </p>
                </div>
                <a
                  href="/complete-features"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#d6bdf5] bg-white px-4 py-2.5 text-sm font-semibold text-[#7030a0] transition hover:bg-[#7030a0] hover:text-white"
                >
                  Explore features <span aria-hidden="true">→</span>
                </a>
              </div>
              <ul className="mt-7 grid gap-5 sm:grid-cols-3">
                <li className="rounded-2xl border border-[#ebe7f0] bg-white p-5">
                  <h3 className="font-semibold text-[#17152e]">Storefront</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Build a storefront for your business.
                  </p>
                </li>
                <li className="rounded-2xl border border-[#ebe7f0] bg-white p-5">
                  <h3 className="font-semibold text-[#17152e]">Payments</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Take payments for your sales.
                  </p>
                </li>
                <li className="rounded-2xl border border-[#ebe7f0] bg-white p-5">
                  <h3 className="font-semibold text-[#17152e]">Orders</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Track orders from click to delivery.
                  </p>
                </li>
              </ul>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>

  )
}
