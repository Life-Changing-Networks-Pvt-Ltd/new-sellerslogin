export const PARTNER_DASHBOARD_URL = "https://affiliate.sellerslogin.com/";
export const PARTNER_CONTACT_EMAIL = "info@sellerslogin.com";
export const SUPPORT_EMAIL = "info@onlinepromotionhouse.com";

export type PartnerPlan = {
  name: string;
  rate: number;
  description: string;
  benefits: string[];
};

export const plans: PartnerPlan[] = [
  {
    name: "Standard",
    rate: 15,
    description:
      "For affiliates and creators below 50k YouTube subscribers or 1 lakh Instagram followers.",
    benefits: ["Personal referral link", "Referral and commission tracking"],
  },
  {
    name: "Micro",
    rate: 25,
    description:
      "50k to under 1 lakh YouTube subscribers, or 1 lakh to under 5 lakh Instagram followers.",
    benefits: [
      "Lifetime website access, subject to content requirements",
      "15% off all services",
    ],
  },
  {
    name: "Macro",
    rate: 35,
    description: "1 lakh+ YouTube subscribers or 5 lakh+ Instagram followers.",
    benefits: [
      "Lifetime website access, subject to content requirements",
      "30,000 free emails and a free dashboard",
      "Free WhatsApp API access",
      "20% off virtual numbers and all services",
    ],
  },
];

export const audiences = [
  {
    platform: "YouTube",
    metric: "subscribers",
    standardMax: 50000,
    macroMin: 100000,
  },
  {
    platform: "Instagram",
    metric: "followers",
    standardMax: 100000,
    macroMin: 500000,
  },
] as const;

export function estimate(volume: number, rate: number) {
  return { earnings: (volume * rate) / 100 };
}

export function creatorTier(youtube: number, instagram: number) {
  if (youtube >= audiences[0].macroMin || instagram >= audiences[1].macroMin) {
    return 2;
  }
  if (
    youtube >= audiences[0].standardMax ||
    instagram >= audiences[1].standardMax
  ) {
    return 1;
  }
  return 0;
}

export function normalizeSocialUrl(raw: string, platform: string) {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : "https://" + trimmed;
  try {
    const url = new URL(withScheme);
    const hosts =
      platform === "YouTube"
        ? ["youtube.com", "youtu.be"]
        : ["instagram.com"];
    const validHost = hosts.some(
      (h) => url.hostname === h || url.hostname.endsWith("." + h),
    );
    return url.protocol === "https:" && validHost && url.pathname.length > 1
      ? url.href
      : "";
  } catch {
    return "";
  }
}

export function explainTier(
  tier: number,
  youtube: number,
  instagram: number,
  hasProfiles: boolean,
) {
  const ytText = youtube.toLocaleString("en-IN") + " YouTube subscribers";
  const igText = instagram.toLocaleString("en-IN") + " Instagram followers";
  if (tier === 2) {
    if (youtube >= audiences[0].macroMin) {
      return `Your ${ytText} meet the 1,00,000+ Macro threshold.`;
    }
    return `Your ${igText} meet the 5,00,000+ Macro threshold.`;
  }
  if (tier === 1) {
    if (youtube >= audiences[0].standardMax) {
      return `Your ${ytText} fall in the 50,000 – 99,999 Micro range.`;
    }
    return `Your ${igText} fall in the 1,00,000 – 4,99,999 Micro range.`;
  }
  if (!hasProfiles) {
    return "No creator profiles added, so you qualify for our Standard affiliate category.";
  }
  return "Your audience counts are below 50,000 on YouTube and 1,00,000 on Instagram, placing you in the Standard category.";
}

export const BUSINESS_PARTNER_BENEFITS = [
  "All access to all features in SellersLogin dashboard",
  "Quick priority support from our dedicated team",
  "All training & complete platform onboarding",
  "All features & growth tools unlocked for your clients",
];
