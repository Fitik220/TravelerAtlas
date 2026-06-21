import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Currency Converter — Live Travel FX Rates | Traveler Atlas",
  description:
    "Convert between travel currencies instantly. Built for trip budgeting with rates for 30+ popular travel destinations.",
};

export default function CurrencyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
