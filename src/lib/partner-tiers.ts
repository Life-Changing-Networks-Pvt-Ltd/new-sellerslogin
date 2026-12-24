export const PARTNER_DASHBOARD_URL = "https://affiliate.sellerslogin.com/";
export const PARTNER_CONTACT_EMAIL = "info@sellerslogin.com";
export const SUPPORT_EMAIL = "info@onlinepromotionhouse.com";

export type CategoryRequirements = {
  youtubeMin: number;
  youtubeMax: number | null;
  instagramMin: number;
  instagramMax: number | null;
};

export type PartnerPlan = {
  id?: string;
  name: string;
  rate: number;
  order?: number;
  description: string;
  benefits: string[];
  requirements?: CategoryRequirements;
};

export const plans: PartnerPlan[] = [
  {
    id: "standard",
    name: "Standard",
    rate: 15,
    order: 0,
    description:
      "For affiliates and creators below 50k YouTube subscribers or 1 lakh Instagram followers.",
    benefits: ["Personal referral link", "Referral and commission tracking"],
    requirements: {
      youtubeMin: 0,
      youtubeMax: 49999,
      instagramMin: 0,
      instagramMax: 99999,
    },
  },
  {
    id: "micro",
    name: "Micro",
    rate: 25,
    order: 1,
    description:
      "50k to under 1 lakh YouTube subscribers, or 1 lakh to under 5 lakh Instagram followers.",
    benefits: [
      "Lifetime website access, subject to content requirements",
      "15% off all services",
    ],
    requirements: {
      youtubeMin: 50000,
      youtubeMax: 99999,
      instagramMin: 100000,
      instagramMax: 499999,
    },
  },
  {
    id: "macro",
    name: "Macro",
    rate: 35,
    order: 2,
    description: "1 lakh+ YouTube subscribers or 5 lakh+ Instagram followers.",
    benefits: [
      "Lifetime website access, subject to content requirements",
      "30,000 free emails and a free dashboard",
      "Free WhatsApp API access",
      "20% off virtual numbers and all services",
    ],
    requirements: {
      youtubeMin: 100000,
      youtubeMax: null,
      instagramMin: 500000,
      instagramMax: null,
    },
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

export function formatRequirementRange(
  min = 0,
  max: number | null | undefined = null,
): string {
  const lo = Number(min || 0);
  if (lo === 0 && max != null) {
    return `Below ${(Number(max) + 1).toLocaleString("en-IN")}`;
  }
  if (max != null) {
    return `${lo.toLocaleString("en-IN")} – ${Number(max).toLocaleString("en-IN")}`;
  }
  if (lo === 0) return "Any";
  return `${lo.toLocaleString("en-IN")}+`;
}

export function formatCompactCount(n: number): string {
  if (n >= 100000) {
    const lakhs = n / 100000;
    return `${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(1)}L`;
  }
  if (n >= 1000) {
    const k = n / 1000;
    return `${Number.isInteger(k) ? k : k.toFixed(1)}K`;
  }
  return String(n);
}

export function formatCompactRule(plan: PartnerPlan): string {
  const req = plan.requirements;
  if (!req) return "Standard eligibility";
  const yt =
    req.youtubeMin === 0 && req.youtubeMax != null
      ? `<${formatCompactCount(req.youtubeMax + 1)} YT`
      : req.youtubeMax != null
        ? `${formatCompactCount(req.youtubeMin)}–${formatCompactCount(req.youtubeMax + 1)} YT`
        : req.youtubeMin > 0
          ? `${formatCompactCount(req.youtubeMin)}+ YT`
          : "Any YT";
  const ig =
    req.instagramMin === 0 && req.instagramMax != null
      ? `<${formatCompactCount(req.instagramMax + 1)} IG`
      : req.instagramMax != null
        ? `${formatCompactCount(req.instagramMin)}–${formatCompactCount(req.instagramMax + 1)} IG`
        : req.instagramMin > 0
          ? `${formatCompactCount(req.instagramMin)}+ IG`
          : "Any IG";
  return `${yt} · ${ig}`;
}

export function normalizePartnerPlans(raw?: unknown): PartnerPlan[] {
  if (!Array.isArray(raw) || raw.length === 0) return plans;
  const list = raw
    .map((item, idx) => {
      const c = item as Partial<PartnerPlan>;
      const fallback =
        plans.find((p) => p.name.toLowerCase() === String(c.name || "").toLowerCase()) ||
        plans[0];
      return {
        id: String(c.id || fallback.id || idx),
        name: String(c.name || fallback.name),
        rate: Number.isFinite(Number(c.rate)) ? Number(c.rate) : fallback.rate,
        order: Number.isFinite(Number(c.order)) ? Number(c.order) : idx,
        description: String(c.description ?? fallback.description),
        benefits: Array.isArray(c.benefits) ? c.benefits.map(String) : fallback.benefits,
        requirements: {
          youtubeMin: Number(c.requirements?.youtubeMin ?? fallback.requirements?.youtubeMin ?? 0),
          youtubeMax:
            c.requirements?.youtubeMax === null ||
            c.requirements?.youtubeMax === undefined
              ? null
              : Number(c.requirements.youtubeMax),
          instagramMin: Number(
            c.requirements?.instagramMin ?? fallback.requirements?.instagramMin ?? 0,
          ),
          instagramMax:
            c.requirements?.instagramMax === null ||
            c.requirements?.instagramMax === undefined
              ? null
              : Number(c.requirements.instagramMax),
        },
      };
    })
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.rate - b.rate);
  return list.length ? list : plans;
}

export function estimate(volume: number, rate: number) {
  return { earnings: (volume * rate) / 100 };
}

export function creatorTier(
  youtube: number,
  instagram: number,
  categories: PartnerPlan[] = plans,
) {
  const list = categories.length ? categories : plans;
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const req = list[i].requirements;
    if (!req) continue;
    const ytMatch = req.youtubeMin > 0 && youtube >= req.youtubeMin;
    const igMatch = req.instagramMin > 0 && instagram >= req.instagramMin;
    if (ytMatch || igMatch) return i;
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
  categories: PartnerPlan[] = plans,
) {
  const list = categories.length ? categories : plans;
  const matched = list[tier] || list[0];
  const req = matched.requirements;
  const ytText = youtube.toLocaleString("en-IN") + " YouTube subscribers";
  const igText = instagram.toLocaleString("en-IN") + " Instagram followers";

  if (tier > 0 && req) {
    if (req.youtubeMin > 0 && youtube >= req.youtubeMin) {
      return `Your ${ytText} meet the ${formatRequirementRange(req.youtubeMin, req.youtubeMax)} ${matched.name} threshold.`;
    }
    if (req.instagramMin > 0 && instagram >= req.instagramMin) {
      return `Your ${igText} meet the ${formatRequirementRange(req.instagramMin, req.instagramMax)} ${matched.name} threshold.`;
    }
  }
  if (!hasProfiles) {
    return `No creator profiles added, so you qualify for our ${matched.name} affiliate category.`;
  }
  const baseReq = list[0]?.requirements;
  const ytFloor = (baseReq?.youtubeMax != null ? baseReq.youtubeMax + 1 : 50000).toLocaleString("en-IN");
  const igFloor = (baseReq?.instagramMax != null ? baseReq.instagramMax + 1 : 100000).toLocaleString("en-IN");
  return `Your audience counts are below ${ytFloor} on YouTube and ${igFloor} on Instagram, placing you in the ${matched.name} category.`;
}

export const BUSINESS_PARTNER_BENEFITS = [
  "All access to all features in SellersLogin dashboard",
  "Quick priority support from our dedicated team",
  "All training & complete platform onboarding",
  "All features & growth tools unlocked for your clients",
];
