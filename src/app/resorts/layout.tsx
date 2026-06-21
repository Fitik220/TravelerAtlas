import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Luxury Resorts — Browse & Filter | Traveler Atlas",
  description:
    "Browse hand-picked beach, mountain and island resorts. Filter by price, stars, amenities and travel style.",
};

export default function ResortsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
