import { NextResponse } from "next/server";
import { fetchPartnerCategories } from "@/lib/partner-backend";

export const dynamic = "force-dynamic";

export async function GET() {
  const categories = await fetchPartnerCategories();
  return NextResponse.json(
    { categories },
    { headers: { "Cache-Control": "no-store" } },
  );
}
