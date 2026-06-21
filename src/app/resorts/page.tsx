"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { resortCategories, useResorts } from "@/hooks/useResorts";
import type { Resort, ResortCategory } from "@/types/resort";

type SortMode = "price-asc" | "price-desc" | "newest" | "stars-desc";

const toggles = [
  { key: "beachfront", label: "Beachfront" },
  { key: "allInclusive", label: "All Inclusive" },
  { key: "familyFriendly", label: "Family Friendly" },
  { key: "adultsOnly", label: "Adults Only" },
] as const;

function ResortCard({ resort }: { resort: Resort }) {
  const visibleAmenities = resort.amenities.slice(0, 4);
  const moreAmenities = resort.amenities.length - visibleAmenities.length;

  return (
    <article className="overflow-hidden rounded-4xl border border-[#DDD] bg-white shadow-xl shadow-[#FF6B6B]/10 transition hover:-translate-y-1 hover:border-[#FF6B6B]">
      <div className="relative">
        <img src={resort.imageUrl} alt={resort.name} className="aspect-video w-full rounded-t-3xl object-cover" loading="lazy" decoding="async" />
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[#FF6B6B] shadow">
          {resort.category}
        </span>
      </div>
      <div className="p-5">
        <p className="text-lg text-[#FFD93D]">{"★".repeat(resort.stars)}</p>
        <h2 className="mt-2 text-xl font-semibold leading-tight text-[#2D2D2D]">{resort.name}</h2>
        <p className="mt-1 text-sm text-[#999]">
          {resort.country} · {resort.region}
        </p>
        <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#666]">{resort.description}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {resort.highlights.slice(0, 2).map((highlight) => (
            <span key={highlight} className="rounded-full bg-[#20C997]/10 px-3 py-1 text-xs font-semibold text-[#2D2D2D]">
              {highlight}
            </span>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {visibleAmenities.map((amenity) => (
            <span key={amenity} className="rounded-full bg-[#F5F5F5] px-3 py-1 text-xs text-[#666]">
              {amenity}
            </span>
          ))}
          {moreAmenities > 0 ? <span className="rounded-full bg-[#F5F5F5] px-3 py-1 text-xs text-[#666]">+{moreAmenities} more</span> : null}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {resort.beachfront ? <span className="rounded-full bg-[#FFD93D]/25 px-3 py-1 text-xs font-semibold">Beachfront</span> : null}
          {resort.allInclusive ? <span className="rounded-full bg-[#FFD93D]/25 px-3 py-1 text-xs font-semibold">All Inclusive</span> : null}
          {resort.adultsOnly ? <span className="rounded-full bg-[#FFD93D]/25 px-3 py-1 text-xs font-semibold">Adults Only</span> : null}
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-semibold text-[#FF6B6B]">From USD {resort.pricePerNight.toLocaleString()} / night</p>
          <Link href={`/resorts/${resort.id}`} className="rounded-full bg-[#FF6B6B] px-5 py-3 text-center text-sm font-semibold text-white">
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function ResortsPage() {
  const { resorts } = useResorts();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"All" | ResortCategory>("All");
  const [stars, setStars] = useState<"All" | 3 | 4 | 5>("All");
  const [maxPrice, setMaxPrice] = useState(2000);
  const [activeToggles, setActiveToggles] = useState<Record<(typeof toggles)[number]["key"], boolean>>({
    beachfront: false,
    allInclusive: false,
    familyFriendly: false,
    adultsOnly: false,
  });
  const [sortMode, setSortMode] = useState<SortMode>("newest");

  const isFiltered =
    search.trim() !== "" ||
    category !== "All" ||
    stars !== "All" ||
    maxPrice !== 2000 ||
    Object.values(activeToggles).some(Boolean);

  const filteredResorts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = resorts.filter((resort) => {
      const matchesSearch = !query || resort.name.toLowerCase().includes(query) || resort.country.toLowerCase().includes(query);
      const matchesCategory = category === "All" || resort.category === category;
      const matchesStars = stars === "All" || resort.stars === stars;
      const matchesPrice = resort.pricePerNight <= maxPrice;
      const matchesToggles = toggles.every((toggle) => !activeToggles[toggle.key] || resort[toggle.key]);

      return matchesSearch && matchesCategory && matchesStars && matchesPrice && matchesToggles;
    });

    return filtered.sort((a, b) => {
      if (sortMode === "price-asc") return a.pricePerNight - b.pricePerNight;
      if (sortMode === "price-desc") return b.pricePerNight - a.pricePerNight;
      if (sortMode === "stars-desc") return b.stars - a.stars;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [activeToggles, category, maxPrice, resorts, search, sortMode, stars]);

  return (
    <main className="min-h-screen bg-[#FFFBF5] px-5 py-10 text-[#2D2D2D] sm:px-8 lg:px-10">
      <section className="mx-auto max-w-7xl">
        <header className="rounded-4xl border border-[#DDD] bg-white/85 p-6 shadow-2xl shadow-[#FF6B6B]/15 sm:p-8 lg:p-10">
          <p className="text-xs uppercase tracking-[0.3em] text-[#FF6B6B]">Resorts</p>
          <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-5xl font-semibold leading-tight sm:text-7xl">Find Your Perfect Resort</h1>
              <p className="mt-5 max-w-2xl text-base leading-8 text-[#666]">Hand-picked luxury and boutique resorts around the world</p>
            </div>
            <span className="w-fit rounded-full bg-[#FFD93D]/25 px-5 py-3 font-semibold">{resorts.length} resorts</span>
          </div>
        </header>

        <section className="sticky top-4 z-20 mt-6 rounded-4xl border border-[#DDD] bg-white/95 p-5 shadow-xl shadow-[#FF6B6B]/10 backdrop-blur">
          <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name or country"
              className="rounded-3xl border border-[#DDD] bg-white px-4 py-3 outline-none focus:border-[#FF6B6B]"
            />
            <select value={sortMode} onChange={(event) => setSortMode(event.target.value as SortMode)} className="rounded-3xl border border-[#DDD] bg-white px-4 py-3 outline-none focus:border-[#FF6B6B]">
              <option value="price-asc">Price low→high</option>
              <option value="price-desc">Price high→low</option>
              <option value="newest">Newest first</option>
              <option value="stars-desc">Stars high→low</option>
            </select>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {(["All", ...resortCategories] as const).map((item) => (
              <button key={item} type="button" onClick={() => setCategory(item)} className={`rounded-full border px-4 py-2 text-sm font-semibold ${category === item ? "border-[#FF6B6B] bg-[#FF6B6B]/15 text-[#FF6B6B]" : "border-[#DDD] bg-white"}`}>
                {item}
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {(["All", 3, 4, 5] as const).map((item) => (
              <button key={item} type="button" onClick={() => setStars(item)} className={`rounded-full border px-4 py-2 text-sm font-semibold ${stars === item ? "border-[#FFD93D] bg-[#FFD93D]/25" : "border-[#DDD] bg-white"}`}>
                {item === "All" ? "All stars" : "★".repeat(item)}
              </button>
            ))}
          </div>

          <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_1.2fr_auto] lg:items-center">
            <label className="grid gap-2 text-sm font-semibold">
              Max price per night: USD {maxPrice}
              <input type="range" min="0" max="2000" step="50" value={maxPrice} onChange={(event) => setMaxPrice(Number(event.target.value))} style={{ accentColor: "#FF6B6B" }} />
            </label>
            <div className="flex flex-wrap gap-2">
              {toggles.map((toggle) => (
                <button
                  key={toggle.key}
                  type="button"
                  onClick={() => setActiveToggles((current) => ({ ...current, [toggle.key]: !current[toggle.key] }))}
                  className={`rounded-full border px-4 py-2 text-sm font-semibold ${activeToggles[toggle.key] ? "border-[#20C997] bg-[#20C997]/15" : "border-[#DDD] bg-white"}`}
                >
                  {toggle.label}
                </button>
              ))}
            </div>
            {isFiltered ? (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                  setStars("All");
                  setMaxPrice(2000);
                  setActiveToggles({ beachfront: false, allInclusive: false, familyFriendly: false, adultsOnly: false });
                }}
                className="rounded-full border border-[#DDD] bg-white px-5 py-3 text-sm font-semibold"
              >
                Clear filters
              </button>
            ) : null}
          </div>
        </section>

        <div className="mt-8 flex items-center justify-between gap-4">
          <p className="text-sm font-semibold text-[#666]">
            Showing {filteredResorts.length} of {resorts.length} resorts
          </p>
        </div>

        {filteredResorts.length > 0 ? (
          <section className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredResorts.map((resort) => (
              <ResortCard key={resort.id} resort={resort} />
            ))}
          </section>
        ) : (
          <section className="mt-5 rounded-4xl border border-[#DDD] bg-white p-10 text-center shadow-xl shadow-[#FF6B6B]/10">
            <h2 className="text-3xl font-semibold">No resorts match your filters</h2>
            <p className="mt-3 text-[#666]">Try widening your price range or clearing one of the style filters.</p>
          </section>
        )}
      </section>
    </main>
  );
}
