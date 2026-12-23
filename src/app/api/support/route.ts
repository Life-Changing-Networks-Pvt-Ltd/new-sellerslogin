import { NextResponse } from "next/server";

type SupportPayload = {
  name?: string;
  email?: string;
  phone?: string;
  businessName?: string;
  subject?: string;
  message?: string;
};

const CONTACT_ENDPOINTS = () => {
  const configured = String(
    process.env.SUPPORT_API_URL || process.env.NEXT_PUBLIC_API_URL || "",
  )
    .trim()
    .replace(/\/+$/, "");
  if (configured) {
    return [
      configured.endsWith("/public/contact-us")
        ? configured
        : `${configured}/public/contact-us`,
    ];
  }
  return [
    "http://localhost:8081/api/v1/public/contact-us",
    "https://api.sellerslogin.com/api/v1/public/contact-us",
  ];
};

export async function POST(request: Request) {
  let body: SupportPayload;
  try {
    body = (await request.json()) as SupportPayload;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 },
    );
  }

  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim();
  const phone = String(body.phone || "").trim();
  const businessName = String(body.businessName || "").trim();
  const subject = String(body.subject || "Help & Support Request").trim();
  const message = String(body.message || "").trim();

  if (!name || !email || !message) {
    return NextResponse.json(
      { error: "Name, email, and message are required." },
      { status: 400 },
    );
  }

  const fullMessage = [
    businessName ? `Business / Store: ${businessName}` : null,
    `Source: SellersLogin Landing (Help & Support)`,
    "",
    message,
  ]
    .filter((line) => line !== null)
    .join("\n");

  const payload = {
    name,
    email,
    phone: phone || "N/A",
    subject: businessName ? `${subject} — ${businessName}` : subject,
    message: fullMessage,
  };

  for (const endpoint of CONTACT_ENDPOINTS()) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(8000),
      });
      if (response.ok) {
        return NextResponse.json({
          success: true,
          message: "Your request has been sent to info@onlinepromotionhouse.com.",
        });
      }
    } catch {
      // Try next configured endpoint
    }
  }

  return NextResponse.json(
    {
      error:
        "Unable to reach the mail service right now. Please try the email app option below.",
    },
    { status: 502 },
  );
}
