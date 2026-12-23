import { SiteFooter } from "@/components/affiliate/SiteFooter";
import Image from "next/image";
import Link from "next/link";
import { Creator } from "@/components/affiliate/Creator";

export const metadata = {
  title: "SellersLogin Partner | Explore referral earnings",
  description:
    "Compare affiliate and creator commissions, estimate recurring earnings and explore agency, city and country partnerships.",
};
export default function PartnerPage() {
  return (
    <div className="text-[#19162c]">
      <header id="top" className="border-b border-lilac">
        <nav className="mx-auto flex items-center justify-between max-w-[1190px] gap-3 px-4 h-20">
          <Link
            href="/"
            className="flex items-center font-bold text-sm sm:text-xl tracking-tight"
          >
            <Image src="/brand.svg" alt="" width={38} height={38} />
            SellersLogin Partner
          </Link>
          <div className="hidden lg:flex gap-6 text-sm font-medium">
            <Link href="/">For sellers</Link>
            <a href="#plans">Programmes</a>
            <a href="#earnings">Calculator</a>
            <a href="#business">Agencies</a>
            <a href="#journey">How it works</a>
          </div>
          <a
            className="bg-plum hover:bg-ink rounded-xl text-white text-sm font-semibold px-4 py-3"
            href="https://affiliate.sellerslogin.com/"
          >
            Sign in
          </a>
        </nav>
      </header>
      <Creator />
      <SiteFooter partner />
    </div>
  );
}
