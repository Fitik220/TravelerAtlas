import type { Metadata } from "next";
import { HomePageContent } from "@/components/HomePageContent";
import { getAllPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Traveler Atlas — Premium Travel Intelligence Platform",
  description:
    "Plan smarter trips with AI-powered country intelligence, interactive tour pricing, and destination comparison tools.",
};

type HomeProps = {
  searchParams?: Promise<{
    error?: string;
  }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const latestPosts = getAllPosts().slice(0, 3);
  const resolvedSearchParams = searchParams ? await searchParams : {};

  return <HomePageContent latestPosts={latestPosts} showUnauthorizedBanner={resolvedSearchParams.error === "unauthorized"} />;
}
