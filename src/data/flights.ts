export type FlightRoute = {
  originId: "tashkent" | "london" | "dubai" | "new-york" | "singapore";
  countrySlug: string;
  airline: string;
  priceUSD: [number, number];
  durationHours: number;
  note?: string;
};

const countryRouteData = {
  japan: {
    tashkent: ["Uzbekistan Airways", [680, 980], 8, "via Seoul or Beijing"],
    london: ["Japan Airlines", [680, 1100], 12, "direct"],
    dubai: ["Emirates", [760, 1180], 10, "direct Dubai-Tokyo"],
    "new-york": ["ANA", [920, 1450], 14, "direct to Tokyo"],
    singapore: ["Singapore Airlines", [520, 820], 7, "direct"],
  },
  turkey: {
    tashkent: ["Uzbekistan Airways", [180, 320], 4, "direct Tashkent-Istanbul"],
    london: ["Turkish Airlines", [170, 330], 4, "direct"],
    dubai: ["flydubai", [190, 360], 5, "direct"],
    "new-york": ["Turkish Airlines", [520, 850], 10, "direct"],
    singapore: ["Turkish Airlines", [620, 980], 11, "direct"],
  },
  france: {
    tashkent: ["Turkish Airlines", [520, 820], 9, "via Istanbul"],
    london: ["Air France", [120, 240], 1.5, "direct"],
    dubai: ["Emirates", [520, 850], 7.5, "direct"],
    "new-york": ["Air France", [480, 820], 7.5, "direct"],
    singapore: ["Air France", [760, 1200], 13.5, "direct"],
  },
  italy: {
    tashkent: ["Turkish Airlines", [500, 780], 8.5, "via Istanbul"],
    london: ["British Airways", [110, 230], 2.5, "direct"],
    dubai: ["Emirates", [460, 760], 6.5, "direct"],
    "new-york": ["ITA Airways", [460, 760], 8.5, "direct"],
    singapore: ["Singapore Airlines", [760, 1180], 13, "via Milan or Rome"],
  },
  spain: {
    tashkent: ["Turkish Airlines", [540, 840], 10, "via Istanbul"],
    london: ["Iberia", [120, 260], 2.5, "direct"],
    dubai: ["Emirates", [540, 880], 7.5, "direct"],
    "new-york": ["Iberia", [430, 780], 7.5, "direct"],
    singapore: ["Singapore Airlines", [780, 1220], 14, "via Barcelona or Madrid"],
  },
  thailand: {
    tashkent: ["Uzbekistan Airways", [520, 780], 6.5, "seasonal direct or via Almaty"],
    london: ["Thai Airways", [680, 1050], 11.5, "direct"],
    dubai: ["Emirates", [420, 680], 6, "direct"],
    "new-york": ["Qatar Airways", [860, 1350], 19, "via Doha"],
    singapore: ["Thai Airways", [150, 280], 2.5, "direct"],
  },
  indonesia: {
    tashkent: ["Qatar Airways", [720, 1080], 13, "via Doha"],
    london: ["Qatar Airways", [780, 1180], 17, "via Doha"],
    dubai: ["Emirates", [620, 980], 9, "direct to Bali"],
    "new-york": ["Qatar Airways", [980, 1520], 23, "via Doha"],
    singapore: ["Singapore Airlines", [160, 300], 2.5, "direct to Bali"],
  },
  "united-arab-emirates": {
    tashkent: ["flydubai", [190, 330], 3.5, "direct Tashkent-Dubai"],
    london: ["Emirates", [420, 760], 7, "direct"],
    dubai: ["Emirates", [0, 0], 0, "local Dubai origin"],
    "new-york": ["Emirates", [720, 1180], 12.5, "direct"],
    singapore: ["Emirates", [420, 720], 7.5, "direct"],
  },
  maldives: {
    tashkent: ["flydubai", [520, 850], 8, "via Dubai"],
    london: ["British Airways", [720, 1150], 10.5, "direct seasonal"],
    dubai: ["flydubai", [180, 340], 4, "direct"],
    "new-york": ["Qatar Airways", [980, 1580], 20, "via Doha"],
    singapore: ["Singapore Airlines", [360, 620], 4.5, "direct"],
  },
  greece: {
    tashkent: ["Turkish Airlines", [480, 760], 7.5, "via Istanbul"],
    london: ["Aegean Airlines", [130, 280], 3.5, "direct"],
    dubai: ["Emirates", [420, 720], 5, "direct to Athens"],
    "new-york": ["Delta", [620, 980], 9.5, "direct seasonal"],
    singapore: ["Scoot", [620, 980], 11.5, "direct seasonal"],
  },
  portugal: {
    tashkent: ["Turkish Airlines", [560, 860], 11, "via Istanbul"],
    london: ["TAP Air Portugal", [120, 260], 2.5, "direct"],
    dubai: ["Emirates", [560, 900], 8, "direct to Lisbon"],
    "new-york": ["TAP Air Portugal", [460, 820], 7, "direct"],
    singapore: ["Qatar Airways", [790, 1250], 16, "via Doha"],
  },
  morocco: {
    tashkent: ["Turkish Airlines", [600, 920], 11, "via Istanbul"],
    london: ["Royal Air Maroc", [160, 320], 3.5, "direct"],
    dubai: ["Emirates", [560, 920], 8, "direct to Casablanca"],
    "new-york": ["Royal Air Maroc", [620, 980], 7, "direct"],
    singapore: ["Qatar Airways", [820, 1280], 16, "via Doha"],
  },
  vietnam: {
    tashkent: ["Qatar Airways", [640, 980], 12, "via Doha"],
    london: ["Vietnam Airlines", [720, 1120], 12.5, "direct to Hanoi"],
    dubai: ["Emirates", [520, 860], 7, "direct to Ho Chi Minh City"],
    "new-york": ["Korean Air", [860, 1360], 20, "via Seoul"],
    singapore: ["Vietnam Airlines", [150, 280], 2.5, "direct"],
  },
  "south-korea": {
    tashkent: ["Uzbekistan Airways", [520, 820], 6.5, "direct Tashkent-Seoul"],
    london: ["Korean Air", [720, 1120], 11, "direct"],
    dubai: ["Emirates", [680, 1050], 8.5, "direct to Seoul"],
    "new-york": ["Korean Air", [820, 1280], 14, "direct"],
    singapore: ["Singapore Airlines", [360, 620], 6.5, "direct"],
  },
  mexico: {
    tashkent: ["Turkish Airlines", [900, 1450], 19, "via Istanbul"],
    london: ["British Airways", [620, 980], 11, "direct to Mexico City"],
    dubai: ["Emirates", [920, 1500], 20, "via Miami or Barcelona"],
    "new-york": ["Aeromexico", [280, 520], 5, "direct"],
    singapore: ["United Airlines", [980, 1580], 23, "via San Francisco"],
  },
} satisfies Record<string, Record<FlightRoute["originId"], [string, [number, number], number, string]>>;

export const flights: FlightRoute[] = Object.entries(countryRouteData).flatMap(([countrySlug, routes]) =>
  Object.entries(routes).map(([originId, [airline, priceUSD, durationHours, note]]) => ({
    originId: originId as FlightRoute["originId"],
    countrySlug,
    airline,
    priceUSD,
    durationHours,
    note,
  })),
);
