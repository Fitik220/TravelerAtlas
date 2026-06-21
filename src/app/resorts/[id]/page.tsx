"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { useResorts } from "@/hooks/useResorts";

export default function ResortDetailPage() {
  const params = useParams<{ id: string }>();
  const { resorts } = useResorts();
  const [nights, setNights] = useState(7);
  const [guests, setGuests] = useState(2);

  const resort = useMemo(() => resorts.find((item) => item.id === params.id), [params.id, resorts]);
  const rooms = Math.ceil(guests / 2);
  const total = resort ? resort.pricePerNight * nights * rooms : 0;
  const telegramMessage = resort
    ? encodeURIComponent(
        `Hi! I'm interested in ${resort.name} in ${resort.country} — ${nights} nights, ${guests} guests. Total estimate: USD ${total}.`,
      )
    : "";

  if (!resort) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FFFBF5] px-5 text-[#2D2D2D]">
        <section className="max-w-xl rounded-4xl border border-[#DDD] bg-white p-8 text-center shadow-2xl shadow-[#FF6B6B]/15">
          <h1 className="text-4xl font-semibold">Resort not found</h1>
          <p className="mt-4 text-[#666]">This resort may have been removed from localStorage.</p>
          <Link href="/resorts" className="mt-6 inline-flex rounded-full bg-[#FF6B6B] px-6 py-4 font-semibold text-white">
            ← All resorts
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFFBF5] text-[#2D2D2D]">
      <section className="relative">
        <img src={resort.imageUrl} alt={resort.name} className="max-h-[480px] w-full object-cover" loading="eager" decoding="async" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
        <Link href="/resorts" className="absolute left-5 top-5 rounded-full bg-white/90 px-5 py-3 text-sm font-semibold text-[#2D2D2D] shadow">
          ← All resorts
        </Link>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:px-8 lg:grid-cols-[1fr_380px] lg:px-10">
        <article>
          <div className="rounded-4xl border border-[#DDD] bg-white/90 p-6 shadow-xl shadow-[#FF6B6B]/10 sm:p-8">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[#FF6B6B]/10 px-4 py-2 text-sm font-semibold text-[#FF6B6B]">{resort.category}</span>
              <span className="text-xl text-[#FFD93D]">{"★".repeat(resort.stars)}</span>
            </div>
            <h1 className="mt-5 text-4xl font-semibold leading-tight sm:text-6xl">{resort.name}</h1>
            <p className="mt-3 text-[#999]">
              {resort.country} · {resort.region}
            </p>
            <p className="mt-6 text-base leading-8 text-[#555]">{resort.description}</p>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <section className="rounded-4xl border border-[#DDD] bg-white/90 p-6 shadow-xl shadow-[#FF6B6B]/10">
              <h2 className="text-2xl font-semibold">Highlights</h2>
              <ul className="mt-5 grid gap-3 text-[#555]">
                {resort.highlights.map((highlight) => (
                  <li key={highlight} className="flex gap-3 leading-7">
                    <span className="mt-2 h-2 w-2 rounded-full bg-[#20C997]" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-4xl border border-[#DDD] bg-white/90 p-6 shadow-xl shadow-[#FF6B6B]/10">
              <h2 className="text-2xl font-semibold">Amenities</h2>
              <div className="mt-5 flex flex-wrap gap-2">
                {resort.amenities.map((amenity) => (
                  <span key={amenity} className="rounded-full bg-[#F5F5F5] px-3 py-2 text-sm text-[#555]">
                    {amenity}
                  </span>
                ))}
              </div>
            </section>
          </div>

          <section className="mt-6 rounded-4xl border border-[#DDD] bg-white/90 p-6 shadow-xl shadow-[#FF6B6B]/10">
            <h2 className="text-2xl font-semibold">Travel style</h2>
            <div className="mt-5 flex flex-wrap gap-2">
              {resort.beachfront ? <span className="rounded-full bg-[#FFD93D]/25 px-4 py-2 text-sm font-semibold">Beachfront</span> : null}
              {resort.allInclusive ? <span className="rounded-full bg-[#FFD93D]/25 px-4 py-2 text-sm font-semibold">All Inclusive</span> : null}
              {resort.familyFriendly ? <span className="rounded-full bg-[#FFD93D]/25 px-4 py-2 text-sm font-semibold">Family Friendly</span> : null}
              {resort.adultsOnly ? <span className="rounded-full bg-[#FFD93D]/25 px-4 py-2 text-sm font-semibold">Adults Only</span> : null}
            </div>
          </section>
        </article>

        <aside className="h-fit rounded-4xl border border-[#DDD] bg-white/95 p-6 shadow-2xl shadow-[#FF6B6B]/15 lg:sticky lg:top-6">
          <p className="text-sm uppercase tracking-[0.24em] text-[#999]">Estimate</p>
          <p className="mt-3 text-4xl font-semibold text-[#FF6B6B]">USD {resort.pricePerNight.toLocaleString()}</p>
          <p className="mt-1 text-sm text-[#666]">per night</p>

          <div className="mt-6 grid gap-4">
            <label className="grid gap-2 text-sm font-semibold">
              Nights
              <input type="number" min={1} max={30} value={nights} onChange={(event) => setNights(Math.min(30, Math.max(1, Number(event.target.value))))} className="rounded-3xl border border-[#DDD] px-4 py-3 outline-none focus:border-[#FF6B6B]" />
            </label>
            <label className="grid gap-2 text-sm font-semibold">
              Guests
              <input type="number" min={1} value={guests} onChange={(event) => setGuests(Math.max(1, Number(event.target.value)))} className="rounded-3xl border border-[#DDD] px-4 py-3 outline-none focus:border-[#FF6B6B]" />
            </label>
          </div>

          <div className="mt-6 rounded-3xl border border-[#FFD93D] bg-[#FFD93D]/15 p-5">
            <div className="flex justify-between text-sm text-[#666]">
              <span>Rooms</span>
              <span>{rooms}</span>
            </div>
            <div className="mt-2 flex justify-between text-sm text-[#666]">
              <span>Total estimate</span>
              <span className="font-semibold text-[#2D2D2D]">USD {total.toLocaleString()}</span>
            </div>
          </div>

          <a
            href={`https://t.me/traveleratlas?text=${telegramMessage}`}
            className="mt-6 flex w-full items-center justify-center rounded-full bg-[#FF6B6B] px-6 py-4 font-semibold text-white"
          >
            Book via Telegram
          </a>
          <Link href={`/tours?country=${resort.countrySlug}`} className="mt-3 flex w-full items-center justify-center rounded-full border border-[#DDD] bg-white px-6 py-4 font-semibold text-[#2D2D2D]">
            Plan a full trip
          </Link>
        </aside>
      </section>
    </main>
  );
}
