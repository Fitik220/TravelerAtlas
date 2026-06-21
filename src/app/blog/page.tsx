import type { Metadata } from "next";
import Link from "next/link";
import { getAllPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Travel Guides & Destination Insights | Traveler Atlas",
  description:
    "In-depth travel guides, budget breakdowns and destination comparisons to help you plan the perfect trip.",
};

export default function BlogPage() {
  const posts = getAllPosts();
  const featuredPost = posts.find((post) => post.featured) ?? posts[0];
  const remainingPosts = posts.filter((post) => post.slug !== featuredPost.slug);

  return (
    <main className="min-h-screen bg-[#FFFBF5] px-5 py-10 text-[#2D2D2D] sm:px-8 lg:px-10">
      <section className="mx-auto max-w-7xl">
        <nav className="flex items-center justify-between gap-3">
          <Link href="/" className="font-semibold text-[#2D2D2D]">
            Traveler Atlas
          </Link>
          <Link
            href="/tours"
            className="rounded-full border border-[#DDD] bg-white/70 px-4 py-2 text-sm font-semibold text-[#2D2D2D] transition hover:border-[#FF6B6B]"
          >
            Build a tour
          </Link>
        </nav>

        <header className="py-16">
          <p className="text-xs uppercase tracking-[0.3em] text-[#FF6B6B]">Guides</p>
          <h1 className="mt-4 max-w-4xl text-5xl font-semibold leading-tight text-[#2D2D2D] sm:text-7xl">
            Travel Guides & Insights
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-[#666] sm:text-lg">
            In-depth destination advice, budget breakdowns, seasonal planning notes, and comparison guides for better travel decisions.
          </p>
        </header>

        {featuredPost ? (
          <Link
            href={`/blog/${featuredPost.slug}`}
            className="group grid overflow-hidden rounded-4xl border border-[#DDD] bg-white/85 shadow-2xl shadow-[#FF6B6B]/15 transition hover:-translate-y-1 hover:border-[#FF6B6B] lg:grid-cols-[0.95fr_1.05fr]"
          >
            <img
              src={featuredPost.coverImage}
              alt={featuredPost.title}
              className="h-80 w-full object-cover lg:h-full"
              loading="eager"
              decoding="async"
            />
            <div className="p-6 sm:p-8 lg:p-10">
              <p className="text-xs uppercase tracking-[0.3em] text-[#FF6B6B]">Featured guide</p>
              <h2 className="mt-4 text-3xl font-semibold leading-tight text-[#2D2D2D] sm:text-5xl">
                {featuredPost.title}
              </h2>
              <p className="mt-5 text-base leading-8 text-[#666]">{featuredPost.description}</p>
              <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-[#999]">
                <span>{featuredPost.date}</span>
                <span className="h-1 w-1 rounded-full bg-[#DDD]" />
                <span>{featuredPost.readingTime}</span>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {featuredPost.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-[#FF6B6B]/10 px-3 py-1 text-xs font-semibold text-[#FF6B6B]">
                    {tag}
                  </span>
                ))}
              </div>
              <span className="mt-8 inline-flex font-semibold text-[#FF6B6B] transition group-hover:translate-x-1">
                Read guide →
              </span>
            </div>
          </Link>
        ) : null}

        <section className="grid gap-5 py-12 lg:grid-cols-2">
          {remainingPosts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group overflow-hidden rounded-4xl border border-[#DDD] bg-white/85 shadow-xl shadow-[#FF6B6B]/10 transition hover:-translate-y-1 hover:border-[#FF6B6B]"
            >
              <img
                src={post.coverImage}
                alt={post.title}
                className="h-60 w-full object-cover"
                loading="lazy"
                decoding="async"
              />
              <div className="p-6">
                <div className="flex flex-wrap items-center gap-3 text-sm text-[#999]">
                  <span>{post.date}</span>
                  <span className="h-1 w-1 rounded-full bg-[#DDD]" />
                  <span>{post.readingTime}</span>
                </div>
                <h2 className="mt-4 text-2xl font-semibold leading-tight text-[#2D2D2D]">{post.title}</h2>
                <p className="mt-3 text-sm leading-7 text-[#666]">{post.description}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span key={tag} className="rounded-full bg-[#20C997]/10 px-3 py-1 text-xs font-semibold text-[#2D2D2D]">
                      {tag}
                    </span>
                  ))}
                </div>
                <span className="mt-6 inline-flex font-semibold text-[#FF6B6B] transition group-hover:translate-x-1">
                  Read guide →
                </span>
              </div>
            </Link>
          ))}
        </section>
      </section>
    </main>
  );
}
