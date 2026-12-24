import { NextResponse } from "next/server";
import { postToBackend } from "@/lib/partner-backend";

type OtpVerifyResponse = {
  success?: boolean;
  message?: string;
  verificationToken?: string;
};

type RegisterResponse = {
  ok?: boolean;
  id?: string;
  handoffCode?: string;
  error?: string;
};

export async function POST(request: Request) {
  let body: {
    email?: string;
    phone?: string;
    emailOtp?: string;
    whatsappOtp?: string;
    emailVerificationToken?: string;
    whatsappVerificationToken?: string;
    registration?: {
      name?: string;
      city?: string;
      group?: string;
      rate?: number;
      youtubeProfile?: string;
      youtubeSubscribers?: number;
      instagramProfile?: string;
      instagramFollowers?: number;
    };
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 },
    );
  }

  const email = String(body.email || "").trim().toLowerCase();
  const phone = String(body.phone || "").trim();
  const emailOtp = String(body.emailOtp || "").trim();
  const whatsappOtp = String(body.whatsappOtp || "").trim();

  let emailToken = String(body.emailVerificationToken || "").trim();
  let whatsappToken = String(body.whatsappVerificationToken || "").trim();

  if (!email || !phone) {
    return NextResponse.json(
      { error: "Email and phone are required." },
      { status: 400 },
    );
  }
  if (!emailToken && !/^\d{6}$/.test(emailOtp)) {
    return NextResponse.json(
      {
        error: "Enter the 6-digit Email OTP.",
        emailVerified: false,
        whatsappVerified: Boolean(whatsappToken),
      },
      { status: 400 },
    );
  }
  if (!whatsappToken && !/^\d{6}$/.test(whatsappOtp)) {
    return NextResponse.json(
      {
        error: "Enter the 6-digit WhatsApp OTP.",
        emailVerified: Boolean(emailToken),
        whatsappVerified: false,
      },
      { status: 400 },
    );
  }

  const [emailRes, whatsappRes] = await Promise.all([
    emailToken
      ? Promise.resolve(null)
      : postToBackend<OtpVerifyResponse>("/live-chat/email/verify-otp", {
          email,
          otp: emailOtp,
        }),
    whatsappToken
      ? Promise.resolve(null)
      : postToBackend<OtpVerifyResponse>("/live-chat/whatsapp/verify-otp", {
          whatsappNumber: phone,
          otp: whatsappOtp,
        }),
  ]);

  let emailError = "";
  let whatsappError = "";

  if (emailRes) {
    if (emailRes.ok && emailRes.data?.verificationToken) {
      emailToken = emailRes.data.verificationToken;
    } else {
      emailError =
        emailRes.data?.message || "Invalid or expired Email OTP.";
    }
  }

  if (whatsappRes) {
    if (whatsappRes.ok && whatsappRes.data?.verificationToken) {
      whatsappToken = whatsappRes.data.verificationToken;
    } else {
      whatsappError =
        whatsappRes.data?.message || "Invalid or expired WhatsApp OTP.";
    }
  }

  if (!emailToken || !whatsappToken) {
    return NextResponse.json(
      {
        verified: false,
        emailVerified: Boolean(emailToken),
        whatsappVerified: Boolean(whatsappToken),
        emailVerificationToken: emailToken,
        whatsappVerificationToken: whatsappToken,
        emailError,
        whatsappError,
        error: [emailError, whatsappError].filter(Boolean).join(" "),
      },
      { status: 400 },
    );
  }

  const reg = body.registration || {};
  const registerRes = await postToBackend<RegisterResponse>(
    "/affiliate/public/register",
    {
      name: String(reg.name || "").trim(),
      email,
      phone,
      emailVerificationToken: emailToken,
      whatsappVerificationToken: whatsappToken,
      city: String(reg.city || "").trim(),
      group: String(reg.group || "Standard").trim(),
      youtubeProfile: String(reg.youtubeProfile || "").trim(),
      youtubeSubscribers: Number(reg.youtubeSubscribers || 0),
      instagramProfile: String(reg.instagramProfile || "").trim(),
      instagramFollowers: Number(reg.instagramFollowers || 0),
    },
  );

  if (registerRes.status === 409) {
    return NextResponse.json(
      {
        verified: true,
        alreadyMember: true,
        error: "You are already a member. Please login.",
      },
      { status: 409 },
    );
  }

  if (!registerRes.ok || !registerRes.data?.id || !registerRes.data?.handoffCode) {
    return NextResponse.json({
      verified: false,
      emailVerificationToken: registerRes.status === 401 ? "" : emailToken,
      whatsappVerificationToken: registerRes.status === 401 ? "" : whatsappToken,
      error: registerRes.data?.error || "Unable to complete registration. Please try again.",
    }, { status: registerRes.status === 401 ? 401 : 502 });
  }

  // Also notify support inbox with full verified registration details
  const profileLines = [
    reg.youtubeProfile
      ? `YouTube: ${reg.youtubeProfile} (${reg.youtubeSubscribers || 0})`
      : null,
    reg.instagramProfile
      ? `Instagram: ${reg.instagramProfile} (${reg.instagramFollowers || 0})`
      : null,
  ].filter(Boolean);

  await postToBackend("/public/contact-us", {
    name: String(reg.name || "").trim(),
    email,
    phone,
    subject: `Verified ${reg.group || "Standard"} Partner Registration`,
    message: [
      "Verified via 6-digit Email + WhatsApp OTP",
      `Category: ${reg.group || "Standard"} (${reg.rate || 15}% commission)`,
      `City / Country: ${reg.city || "N/A"}`,
      ...(profileLines.length ? profileLines : ["Channels: Standard affiliate"]),
    ].join("\n"),
  }).catch(() => undefined);

  return NextResponse.json({
    verified: true,
    registered: registerRes.ok,
    partnerId: registerRes.data?.id || "",
    handoffCode: registerRes.data.handoffCode,
  });
}
