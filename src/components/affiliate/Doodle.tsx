export function Doodle({
  kind,
  classes = "",
}: {
  kind: "shop" | "ship" | "promote";
  classes?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={
        "pointer-events-none inline-block shrink-0 bg-[url('/doodles.webp')] bg-size-[300%_100%] mix-blend-multiply " +
        classes
      }
      style={{
        backgroundPosition:
          { shop: "left", ship: "center", promote: "right" }[kind] + " center",
      }}
    />
  );
}

const icons = [
  "coins",
  "plane",
  "link",
  "trophy",
  "store",
  "tag",
  "burger",
  "wallet",
  "search",
  "chart",
  "mail",
  "rocket",
  "gift",
  "tap",
  "card",
  "deal",
] as const;

export function Sticker({
  icon,
  classes,
  badge = false,
}: {
  icon: (typeof icons)[number];
  classes: string;
  badge?: boolean;
}) {
  const i = icons.indexOf(icon);
  return (
    <span
      aria-hidden="true"
      className={
        "sticker pointer-events-none shrink-0 " +
        (badge ? "bg-white rounded-[28%] p-[.16em] " : "mix-blend-multiply ") +
        (classes.includes("block") ? "" : "inline-block ") +
        classes
      }
    >
      <span
        className="block size-full bg-[url('/stickers.webp')] bg-size-[400%_400%]"
        style={{
          backgroundPosition:
            ((i % 4) * 100) / 3 + "% " + (Math.floor(i / 4) * 100) / 3 + "%",
        }}
      />
    </span>
  );
}

const backdropStickers: Record<
  "partner" | "home",
  {
    container: string;
    svg: string;
    paths: [string, string];
    items: { icon: (typeof icons)[number]; classes: string }[];
  }
> = {
  partner: {
    container: "max-w-[1280px]",
    svg: "hidden lg:block size-full",
    paths: [
      "M-10 265Q230 300 152 136C103 26 20 296 165 387Q273 462 10 583",
      "M1285 65Q1030 75 1120 231C1199 368 1320 153 1145 288Q989 416 1285 538",
    ],
    items: [
      {
        icon: "plane",
        classes:
          "absolute top-5 left-[4%] size-14 -rotate-12 lg:top-[17%] lg:left-[7%] lg:size-28",
      },
      {
        icon: "coins",
        classes:
          "absolute top-5 right-[4%] size-14 rotate-12 lg:top-[19%] lg:right-[7%] lg:size-28",
      },
      {
        icon: "store",
        classes:
          "hidden lg:block absolute bottom-[13%] left-[14%] size-24 -rotate-12",
      },
      {
        icon: "chart",
        classes:
          "hidden lg:block absolute bottom-[14%] right-[15%] size-24 rotate-12",
      },
    ],
  },
  home: {
    container: "max-w-[1440px]",
    svg: "hidden xl:block size-full",
    paths: [
      "M-10 265Q125 280 85 135C55 35 15 285 95 385Q135 455 10 580",
      "M1290 65Q1155 80 1195 230C1235 360 1285 155 1190 290Q1145 415 1290 538",
    ],
    items: [
      {
        icon: "plane",
        classes:
          "absolute top-3 left-[4%] size-12 -rotate-12 xl:top-[14%] xl:left-[2%] xl:size-24",
      },
      {
        icon: "coins",
        classes:
          "absolute top-3 right-[4%] size-12 rotate-12 xl:top-[16%] xl:right-[2%] xl:size-24",
      },
      {
        icon: "store",
        classes:
          "hidden xl:block absolute bottom-[12%] left-[3%] size-22 -rotate-12",
      },
      {
        icon: "chart",
        classes:
          "hidden xl:block absolute bottom-[12%] right-[3%] size-22 rotate-12",
      },
    ],
  },
};

/** Decorative dashed curves and floating stickers shared by partner and home heroes. */
export function PartnerBackdrop({
  variant = "partner",
}: {
  variant?: "partner" | "home";
}) {
  const config = backdropStickers[variant];
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 -z-10 mx-auto ${config.container}`}
    >
      <svg
        viewBox="0 0 1280 600"
        preserveAspectRatio="none"
        className={config.svg}
        fill="none"
        stroke="#d2a9ff"
        strokeWidth="2"
        strokeDasharray="5 8"
        strokeLinecap="round"
      >
        <path d={config.paths[0]} />
        <path d={config.paths[1]} />
      </svg>
      {config.items.map((item) => (
        <Sticker key={item.icon} icon={item.icon} classes={item.classes} />
      ))}
    </div>
  );
}
