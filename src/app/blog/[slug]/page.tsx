import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllPosts, getPostBySlug } from "@/lib/blog";

type BlogArticlePageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export function generateStaticParams() {
  return getAllPosts().map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: BlogArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getAllPosts().find((item) => item.slug === slug);

  if (!post) {
    return {
      title: "Travel Guide Not Found | Traveler Atlas",
    };
  }

  return {
    title: `${post.title} | Traveler Atlas`,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      images: [{ url: post.coverImage, width: 1200, height: 630 }],
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [post.coverImage],
    },
  };
}

export default async function BlogArticlePage({ params }: BlogArticlePageProps) {
  const { slug } = await params;
  const postMeta = getAllPosts().find((item) => item.slug === slug);

  if (!postMeta) {
    notFound();
  }

  const post = await getPostBySlug(slug);
  const tripCountry = post.tags[0] ?? "japan";

  return (
    <main className="min-h-screen bg-[#FFFBF5] px-5 py-10 text-[#2D2D2D] sm:px-8 lg:px-10">
      <article className="mx-auto max-w-5xl">
        <nav className="flex items-center justify-between gap-3">
          <Link href="/blog" className="font-semibold text-[#2D2D2D]">
            ← Guides
          </Link>
          <Link
            href="/tours"
            className="rounded-full border border-[#DDD] bg-white/70 px-4 py-2 text-sm font-semibold text-[#2D2D2D] transition hover:border-[#FF6B6B]"
          >
            Build a tour
          </Link>
        </nav>

        <header className="py-10">
          <img
            src={post.coverImage}
            alt={post.title}
            className="max-h-96 w-full rounded-4xl border border-[#DDD] object-cover shadow-2xl shadow-[#FF6B6B]/15"
            loading="eager"
            decoding="async"
          />
          <div className="mt-8">
            <div className="flex flex-wrap items-center gap-3 text-sm text-[#999]">
              <span>{post.date}</span>
              <span className="h-1 w-1 rounded-full bg-[#DDD]" />
              <span>{post.readingTime}</span>
            </div>
            <h1 className="mt-5 text-4xl font-semibold leading-tight text-[#2D2D2D] sm:text-6xl">{post.title}</h1>
            <p className="mt-5 max-w-3xl text-base leading-8 text-[#666] sm:text-lg">{post.description}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-[#FF6B6B]/10 px-3 py-1 text-xs font-semibold text-[#FF6B6B]">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </header>

        <div className="travel-prose rounded-4xl border border-[#DDD] bg-white/85 p-6 text-[#2D2D2D] shadow-xl shadow-[#FF6B6B]/10 sm:p-8 lg:p-10 [&_a]:font-semibold [&_a]:text-[#FF6B6B] [&_blockquote]:rounded-3xl [&_blockquote]:border-l-4 [&_blockquote]:border-[#FF6B6B] [&_blockquote]:bg-[#FF6B6B]/10 [&_blockquote]:p-5 [&_blockquote]:text-[#2D2D2D] [&_h2]:mt-10 [&_h2]:text-3xl [&_h2]:font-semibold [&_h2]:text-[#2D2D2D] [&_h3]:mt-8 [&_h3]:text-2xl [&_h3]:font-semibold [&_h3]:text-[#2D2D2D] [&_li]:leading-8 [&_ol]:mt-5 [&_ol]:grid [&_ol]:gap-3 [&_p]:mt-5 [&_p]:leading-8 [&_p]:text-[#555] [&_strong]:text-[#2D2D2D] [&_ul]:mt-5 [&_ul]:grid [&_ul]:gap-3">
          {post.content}
        </div>

        <section className="mt-8 rounded-4xl border border-[#DDD] bg-[#FFD93D] p-6 shadow-xl shadow-[#FFD93D]/20 sm:p-8">
          <p className="text-xs uppercase tracking-[0.3em] text-[#2D2D2D]/70">Plan this trip</p>
          <h2 className="mt-3 text-3xl font-semibold text-[#2D2D2D]">Turn this guide into a priced itinerary.</h2>
          <p className="mt-4 max-w-2xl leading-8 text-[#2D2D2D]/75">
            Choose flights, hotels, meals, activities, dates, rooms and travelers in the Traveler Atlas tour builder.
          </p>
          <Link
            href={`/tours?country=${tripCountry}`}
            className="mt-6 inline-flex rounded-full bg-[#FF6B6B] px-6 py-4 font-semibold text-white transition hover:bg-[#FF8787]"
          >
            Plan this trip
          </Link>
        </section>
      </article>
    </main>
  );
}
