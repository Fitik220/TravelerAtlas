import type { Metadata } from "next";
import { TravelAssistant } from "@/components/TravelAssistant";

export const metadata: Metadata = {
  title: "AI Travel Assistant — Smart Trip Planning | Traveler Atlas",
  description:
    "Ask our AI travel assistant for itinerary ideas, budget breakdowns, hotel picks and the best season to visit any destination.",
};

export default function AssistantPage() {
  return <TravelAssistant />;
}
