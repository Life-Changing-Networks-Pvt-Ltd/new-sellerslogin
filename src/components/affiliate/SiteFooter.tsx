import Image from "next/image";
import Link from "next/link";
import { Sticker } from "./Doodle";
import { FooterSupportSection } from "./FooterSupportSection";

const site = "https://sellerslogin.com";
const partnerLogin = "https://affiliate.sellerslogin.com/";
const register = site + "/vendor/registration";

type FooterGroup = {
  title: string;
  links: [label: string, href: string][];
};

const partnerGroups: FooterGroup[] = [
  {
    title: "Partner tools",
    links: [
      ["Partner types", "/partner#partner-types"],
      ["Join as affiliate / creator", "/partner/join"],
      ["Become a partner", "/partner#apply"],
      ["Partner programmes", "/partner#plans"],
      ["Business enquiries", "/partner#business"],
      ["Commission calculator", "/partner#earnings"],
      ["Draft an invite", "/partner#draft"],
      ["How referrals work", "/partner#journey"],
      ["Partner sign in", partnerLogin],
    ],
  },
  {
    title: "For sellers",
    links: [
      ["SellersLogin home", "/"],
      ["Explore features", "/#features"],
      ["Pricing", site + "/pricing"],
      ["Create a store", register],
    ],
  },
  {
    title: "Company",
    links: [
      ["About us", site + "/about"],
      ["Blog", site + "/resources/blog"],
      ["Contact us", site + "/contact"],
    ],
  },
];

const sellerGroups: FooterGroup[] = [
  {
    title: "Features",
    links: [
      ["Website Builder", site + "/features/website-builder"],
      ["Store Management", site + "/features/store-management"],
      ["Inventory Tracking", site + "/features/inventory-tracking"],
      ["Delivery Management", site + "/features/delivery-management"],
      ["Analytics Dashboard", site + "/features/analytics-dashboard"],
      ["Payment Integration", site + "/features/payment-integration"],
      ["All Features", site + "/complete-features"],
    ],
  },
  {
    title: "Modules & Solutions",
    links: [
      ["B2B Dashboard", site + "/solutions/b2b-dashboard"],
      ["B2C Dashboard", site + "/solutions/b2c-dashboard"],
      ["Food Dashboard", site + "/solutions/food-dashboard"],
      ["Live Chat", site + "/live-chat"],
      ["Track Order", site + "/track-order"],
      ["Virtual Numbers", site + "/buy-virtual-numbers-for-business"],
      ["Partner Programme", "/partner"],
    ],
  },
  {
    title: "Automation & Growth",
    links: [
      ["Marketing Automation", site + "/automation/marketing-automation"],
      ["Email Automation", site + "/automation/email-automation"],
      ["WhatsApp Automation", site + "/automation/whatsapp-automation"],
      ["WhatsApp Business API", site + "/whatsapp-business-api-messaging-dashboard"],
      ["AI Voice Automation", site + "/automation/ai-voice-automation"],
      ["Delivery Automation", site + "/automation/delivery-automation"],
      ["Pricing", site + "/pricing"],
    ],
  },
  {
    title: "Company & Support",
    links: [
      ["About SellersLogin", site + "/about"],
      ["Blog", site + "/resources/blog"],
      ["FAQs", site + "/resources/faq"],
      ["Testimonials", site + "/resources/testimonials"],
      ["Careers", site + "/careers"],
      ["Contact us", site + "/contact"],
      ["Seller sign in", "https://admin.sellerslogin.com/"],
    ],
  },
];

export function SiteFooter({ partner = false }: { partner?: boolean }) {
  const groups = partner ? partnerGroups : sellerGroups;
  const containerClass = partner
    ? "mx-auto max-w-[1190px] px-5 pt-10 sm:px-8"
    : "mx-auto max-w-5xl px-6 pt-12";

  return (
    <footer className="border-t border-[#ebe7f0] bg-white text-ink">
      <div className={containerClass}>
        <div className="flex flex-wrap items-center gap-5 rounded-3xl bg-mist p-6 sm:p-8">
          <Sticker
            icon={partner ? "plane" : "store"}
            classes="size-20 sm:size-24 -rotate-6"
          />
          <div className="min-w-0 sm:flex-1">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {partner
                ? "Ready to become a partner?"
                : "Ready to open your store?"}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
              {partner
                ? "Choose your programme and prepare your application."
                : "Set up your storefront, connect modules and list your first product."}
            </p>
          </div>
          <svg
            aria-hidden="true"
            className="hidden w-32 text-brand lg:block"
            viewBox="0 0 130 58"
            stroke="currentColor"
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
          >
            <path
              strokeDasharray="5 6"
              d="M3 44C38 54 78 14 54 8S40 74 119 22"
            />
            <path d="M107 20l16-1-6 15" />
          </svg>
          <Link
            href={partner ? "/partner#apply" : register}
            className="inline-flex items-center gap-4 rounded-xl bg-plum px-5 py-3 font-semibold text-white transition hover:bg-ink"
          >
            {partner ? "Apply now" : "Create your store"}{" "}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
        {partner ? (
          <div className="grid grid-cols-2 gap-x-5 gap-y-8 py-12 sm:grid-cols-3 lg:grid-cols-[1.6fr_1fr_1fr_.8fr]">
            <div className="col-span-full lg:col-span-1">
              <Link
                href="/"
                className="inline-flex items-center gap-1 text-xl font-bold tracking-tight"
              >
                <Image src="/brand.svg" width={40} height={40} alt="" />
                SellersLogin
                <span className="text-plum">Partner</span>
              </Link>
              <p className="mt-3 max-w-[270px] text-sm leading-6 text-slate-600">
                Help sellers get started online and follow your referrals and earnings.
              </p>
            </div>
            {groups.map(({ title, links }) => (
              <FooterColumn key={title} title={title} links={links} />
            ))}
          </div>
        ) : (
          <div className="py-12">
            <div className="flex flex-col justify-between gap-4 border-b border-[#ebe7f0] pb-8 sm:flex-row sm:items-center">
              <div>
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 text-xl font-bold tracking-tight"
                >
                  <Image src="/brand.svg" width={38} height={38} alt="" />
                  SellersLogin
                </Link>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
                  Build your online store, manage inventory and orders, and scale with built-in automation modules.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 text-sm font-semibold">
                <a
                  href="https://admin.sellerslogin.com/"
                  className="rounded-xl border border-[#e8e1ed] bg-white px-4 py-2.5 text-ink transition hover:border-brand hover:text-plum"
                >
                  Sign in
                </a>
                <a
                  href={register}
                  className="rounded-xl bg-plum px-4 py-2.5 text-white transition hover:bg-ink"
                >
                  Get started
                </a>
              </div>
            </div>
            <FooterSupportSection />
            <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
              {groups.map(({ title, links }) => (
                <FooterColumn key={title} title={title} links={links} />
              ))}
            </div>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#eee8f5] py-6 text-sm text-slate-600 [&_a:hover]:text-plum">
          <span className="w-full sm:mr-auto sm:w-auto">
            © 2026 SellersLogin
          </span>
          <a href={site + "/privacy"}>Privacy</a>
          <a href={site + "/terms"}>Terms</a>
          {!partner && (
            <>
              <a href={site + "/shipping"}>Shipping</a>
              <a href={site + "/returns"}>Returns</a>
              <a href={site + "/warranty"}>Warranty</a>
              <a href={site + "/data-deletion"}>Data Deletion</a>
              <a href={site + "/grievance"}>Grievance</a>
            </>
          )}
          <a
            href="#top"
            className="ml-auto flex items-center gap-2 font-medium sm:ml-2"
          >
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: [label: string, href: string][];
}) {
  return (
    <nav aria-label={title}>
      <h3 className="mb-4 text-sm font-semibold text-ink">{title}</h3>
      <ul className="space-y-3 text-sm text-slate-600">
        {links.map(([label, href]) => (
          <li key={label}>
            {href.startsWith("/") ? (
              <Link
                className="underline-offset-4 hover:text-plum hover:underline"
                href={href}
              >
                {label}
              </Link>
            ) : (
              <a
                className="underline-offset-4 hover:text-plum hover:underline"
                href={href}
              >
                {label}
              </a>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
