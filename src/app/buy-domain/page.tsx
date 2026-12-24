import type { Metadata } from "next";
import DomainPurchase from "@/components/domain/DomainPurchase";

export const metadata: Metadata = {
  title: "Buy Your Domain | SellersLogin",
  description:
    "Search for your preferred domain name, discover available extensions and explore registration options with SellersLogin.",
};

export default function BuyDomainPage() {
  return <DomainPurchase />;
}
