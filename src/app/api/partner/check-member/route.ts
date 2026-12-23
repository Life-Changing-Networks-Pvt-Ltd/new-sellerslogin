import { NextResponse } from "next/server";
import { postToBackend } from "@/lib/partner-backend";

export async function POST(request: Request) {
  let body: { email?: string; phone?: string };
  try {
    body = (await request.json()) as { email?: string; phone?: string };
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 },
    );
  }

  const email = String(body.email || "").trim().toLowerCase();
  const phone = String(body.phone || "").trim();

  if (!email && !phone) {
    return NextResponse.json(
      { error: "Email or phone is required." },
      { status: 400 },
    );
  }

  const result = await postToBackend<{
    exists?: boolean;
    field?: "email" | "phone" | null;
    error?: string;
  }>("/affiliate/public/check-member", { email, phone });

  if (!result.ok || !result.data) {
    return NextResponse.json({ exists: false, field: null, unavailable: true });
  }

  return NextResponse.json({
    exists: Boolean(result.data.exists),
    field: result.data.field || null,
  });
}
