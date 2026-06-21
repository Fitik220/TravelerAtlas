import type { Metadata } from "next";
import { CompareCountries } from "@/components/CompareCountries";
import { countries } from "@/data/countries";
import { toInsightCountries } from "@/lib/clientTravelData";

export const metadata: Metadata = {
  title: "Compare Destinations — Side-by-Side Country Analysis | Traveler Atlas",
  description:
    "Compare any two countries side by side — budget, climate, food, safety and hotel prices in one visual decision board.",
};

export default function ComparePage() {
  return <CompareCountries countries={toInsightCountries(countries)} />;
}
