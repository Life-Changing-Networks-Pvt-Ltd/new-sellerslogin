import { NextResponse } from "next/server";
import { postToBackend } from "@/lib/partner-backend";

type OtpSendResponse = {
  success?: boolean;
  message?: string;
  resendAfter?: number;
};

export async function POST(request: Request) {
  let body: {
    email?: string;
    phone?: string;
    channel?: "both" | "email" | "whatsapp";
  };
  try {
    body = (await request.json()) as {
      email?: string;
      phone?: string;
      channel?: "both" | "email" | "whatsapp";
    };
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 },
    );
  }

  const email = String(body.email || "").trim().toLowerCase();
  const phone = String(body.phone || "").trim();
  const channel = body.channel || "both";

  if ((channel === "both" || channel === "email") && !email) {
    return NextResponse.json(
      { error: "Email address is required." },
      { status: 400 },
    );
  }
  if ((channel === "both" || channel === "whatsapp") && !phone) {
    return NextResponse.json(
      { error: "WhatsApp number is required." },
      { status: 400 },
    );
  }

  const [emailRes, whatsappRes] = await Promise.all([
    channel === "both" || channel === "email"
      ? postToBackend<OtpSendResponse>("/live-chat/email/send-otp", { email })
      : Promise.resolve(null),
    channel === "both" || channel === "whatsapp"
      ? postToBackend<OtpSendResponse>("/live-chat/whatsapp/send-otp", {
          whatsappNumber: phone,
          email,
        })
      : Promise.resolve(null),
  ]);

  const emailSent = emailRes ? emailRes.ok : true;
  const whatsappSent = whatsappRes ? whatsappRes.ok : true;
  const emailError =
    emailRes && !emailRes.ok
      ? emailRes.data?.message || "Unable to send Email OTP right now."
      : "";
  const whatsappError =
    whatsappRes && !whatsappRes.ok
      ? whatsappRes.data?.message || "Unable to send WhatsApp OTP right now."
      : "";

  const resendAfter = Math.max(
    Number(emailRes?.data?.resendAfter || 0),
    Number(whatsappRes?.data?.resendAfter || 0),
    30,
  );

  if (!emailSent || !whatsappSent) {
    const status =
      emailRes?.status === 400 || whatsappRes?.status === 400
        ? 400
        : emailRes?.status === 429 || whatsappRes?.status === 429
          ? 429
          : 502;
    return NextResponse.json(
      {
        emailSent,
        whatsappSent,
        emailError,
        whatsappError,
        resendAfter,
        error:
          [emailError, whatsappError].filter(Boolean).join(" ") ||
          "Unable to send OTPs.",
      },
      { status },
    );
  }

  return NextResponse.json({
    emailSent,
    whatsappSent,
    resendAfter,
  });
}
