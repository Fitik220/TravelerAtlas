const rates = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.78,
  JPY: 157,
  TRY: 32.7,
  THB: 36.4,
  IDR: 16200,
  AED: 3.67,
  MVR: 15.4,
  MXN: 18.2,
  MAD: 9.95,
  VND: 25400,
  KRW: 1380,
  UZS: 12600,
  SGD: 1.35,
  AUD: 1.51,
  CAD: 1.36,
  CHF: 0.89,
  SEK: 10.45,
  NOK: 10.65,
  PLN: 3.95,
} as const;

export async function GET() {
  return Response.json({
    base: "USD",
    rates,
    updatedAt: "Mid-2025 indicative table",
    source: "Traveler Atlas Inc.",
    fallback: false,
    availableCurrencies: Object.keys(rates),
  });
}
