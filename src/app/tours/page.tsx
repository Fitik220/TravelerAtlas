import type { Metadata } from "next";
import { Suspense } from "react";
import { TourBuilder } from "@/components/TourBuilder";

export const metadata: Metadata = {
  title: "Tour Builder — Build & Price Your Perfect Trip | Traveler Atlas",
  description:
    "Configure every detail of your trip — flights, hotels, meals and activities — and get an instant cost breakdown.",
};

export default function ToursPage() {
  return (
    <Suspense fallback={null}>
      <TourBuilder />
    </Suspense>
  );
}
