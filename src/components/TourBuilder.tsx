"use client";

import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { ArrowRight, HeartHandshake, MapPin, Printer, Sparkles, Star, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { countries } from "@/data/countries";
import { hotels, type Hotel } from "@/data/hotels";
import { flights, type FlightRoute } from "@/data/flights";
import { countryActivities, type Activity } from "@/data/countryActivities";

const mealPlans = [
  { id: "breakfast", label: "Breakfast only", daily: 22 },
  { id: "lunch", label: "Breakfast + lunch", daily: 45 },
  { id: "dinner", label: "Breakfast + lunch + dinner", daily: 72 },
  { id: "all", label: "All inclusive", daily: 108 },
];

const origins = [
  { id: "tashkent", label: "Tashkent" },
  { id: "new-york", label: "New York" },
  { id: "london", label: "London" },
  { id: "dubai", label: "Dubai" },
  { id: "singapore", label: "Singapore" },
] as const;

const categoryOptions = [
  "All",
  "Beach",
  "Mountain",
  "Museum",
  "Food",
  "Nightlife",
  "Adventure",
  "Luxury",
  "Culture",
  "Wellness",
  "Water",
  "Wildlife",
  "Historic",
];

const styleOptions = ["All", "Luxury", "Adventure", "Culture", "Beach", "Nature", "City", "Romance", "Family"];
const tierOrder: Hotel["tier"][] = ["budget", "comfort", "luxury", "ultra"];

function averageRange(range: [number, number]) {
  return Math.round((range[0] + range[1]) / 2);
}

function getCountryHotels(countrySlug: string) {
  return hotels.filter((hotel) => hotel.countrySlug === countrySlug);
}

function getDefaultHotelId(countrySlug: string) {
  const countryHotels = getCountryHotels(countrySlug);
  return (
    countryHotels.find((hotel) => hotel.tier === "comfort") ??
    countryHotels[0] ??
    null
  )?.id ?? "";
}

function getFallbackHotel(countrySlug: string): Hotel {
  const country = countries.find((item) => item.slug === countrySlug) ?? countries[0];
  const hotel = country.hotels[0];
  return {
    id: `${country.slug}-fallback-hotel`,
    countrySlug: country.slug,
    name: `${country.name} local hotel estimate`,
    stars: hotel?.stars === 5 || hotel?.stars === 4 || hotel?.stars === 3 ? hotel.stars : 4,
    tier: "comfort",
    nightlyUSD: hotel?.nightly ?? [120, 220],
    highlights: ["Route estimate", "Local hotel database pending", "Editable proposal"],
    zone: country.capital,
  };
}

function getActivityById(activityId: string) {
  return countryActivities.find((activity) => activity.id === activityId);
}

export function TourBuilder() {
  const searchParams = useSearchParams();
  const { text } = useLanguage();
  const countryParam = searchParams.get("country");
  const initialCountry =
    countries.find((item) => item.slug === countryParam) ??
    countries.find((item) => item.slug === "japan") ??
    countries[0];
  const [selectedSlug, setSelectedSlug] = useState(initialCountry.slug);
  const [destinationQuery, setDestinationQuery] = useState(initialCountry.name);
  const [selectedHotelId, setSelectedHotelId] = useState(getDefaultHotelId(initialCountry.slug));
  const [days, setDays] = useState(9);
  const [people, setPeople] = useState(2);
  const [origin, setOrigin] = useState<(typeof origins)[number]["id"]>("tashkent");
  const [mealPlan, setMealPlan] = useState(mealPlans[3].id);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedStyle, setSelectedStyle] = useState("All");
  const [activitySearch, setActivitySearch] = useState("");
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  const [costView, setCostView] = useState<"total" | "perPerson">("total");

  const destinationMatches = useMemo(() => {
    const query = destinationQuery.trim().toLowerCase();
    if (!query) return countries.slice(0, 6);

    return countries
      .filter((item) => {
        const text = `${item.name} ${item.region} ${item.travelVibe} ${item.travelStyle} ${item.styleTags.join(" ")}`.toLowerCase();
        return text.includes(query);
      })
      .slice(0, 8);
  }, [destinationQuery]);

  const country = useMemo(
    () => countries.find((item) => item.slug === selectedSlug) ?? countries[0],
    [selectedSlug],
  );

  const countryHotels = useMemo(() => getCountryHotels(selectedSlug), [selectedSlug]);
  const selectedHotel = useMemo(
    () => countryHotels.find((hotel) => hotel.id === selectedHotelId) ?? countryHotels[0] ?? getFallbackHotel(selectedSlug),
    [countryHotels, selectedHotelId, selectedSlug],
  );
  const countryActivitiesForRoute = useMemo(
    () => countryActivities.filter((activity) => activity.countrySlug === selectedSlug),
    [selectedSlug],
  );
  const selectedFlight = useMemo(
    () => flights.find((flight) => flight.originId === origin && flight.countrySlug === selectedSlug),
    [origin, selectedSlug],
  );
  const fallbackFlightRange = useMemo((): [number, number] => {
    const [min, max] = country.flightEstimateRange.replace(/[^0-9-]/g, "").split("-").map(Number);
    return [min || 650, max || min || 950];
  }, [country.flightEstimateRange]);

  const selectCountry = (slug: string, name: string) => {
    setSelectedSlug(slug);
    setDestinationQuery(name);
    setSelectedHotelId(getDefaultHotelId(slug));
    setSelectedActivities([]);
    setActivitySearch("");
  };

  const flightCost = useMemo(() => {
    const average = averageRange(selectedFlight?.priceUSD ?? fallbackFlightRange);
    return average * people;
  }, [fallbackFlightRange, people, selectedFlight]);

  const hotelCost = useMemo(() => {
    const rooms = Math.max(1, Math.ceil(people / 2));
    return averageRange(selectedHotel.nightlyUSD) * days * rooms;
  }, [selectedHotel, days, people]);

  const mealCost = useMemo(() => {
    const plan = mealPlans.find((item) => item.id === mealPlan) ?? mealPlans[0];
    return plan.daily * people * days;
  }, [mealPlan, people, days]);

  const filteredActivities = useMemo(() => {
    const query = activitySearch.trim().toLowerCase();
    return countryActivitiesForRoute.filter((activity) => {
      const matchesCategory = selectedCategory === "All" || activity.category === selectedCategory;
      const matchesStyle = selectedStyle === "All" || activity.tags.some((tag) => tag.toLowerCase() === selectedStyle.toLowerCase());
      const matchesQuery = !query || activity.title.toLowerCase().includes(query) || activity.description.toLowerCase().includes(query);
      return matchesCategory && matchesStyle && matchesQuery;
    });
  }, [activitySearch, countryActivitiesForRoute, selectedCategory, selectedStyle]);

  const selectedActivityItems = useMemo(
    () => selectedActivities.map(getActivityById).filter((activity): activity is Activity => Boolean(activity)),
    [selectedActivities],
  );

  const activityCost = useMemo(
    () => selectedActivityItems.reduce((sum, activity) => sum + activity.costUSD * people, 0),
    [people, selectedActivityItems],
  );

  const totalCost = useMemo(() => flightCost + hotelCost + mealCost + activityCost, [flightCost, hotelCost, mealCost, activityCost]);
  const perPersonCost = Math.round(totalCost / Math.max(1, people));
  const displayedCost = costView === "total" ? totalCost : perPersonCost;
  const hotelNightlyAverage = averageRange(selectedHotel.nightlyUSD);
  const flightRange = selectedFlight?.priceUSD ?? fallbackFlightRange;
  const telegramMessage = encodeURIComponent(
    `Hi, I want to book this Traveler Atlas tour: ${country.name}, ${days} days, ${people} people, ${selectedHotel.name}, total USD ${totalCost.toLocaleString()}.`,
  );

  return (
    <main className="min-h-screen bg-[#FFFBF5] text-[#2D2D2D]">
      <div className="pointer-events-none fixed inset-0 opacity-30 bg-[radial-gradient(circle_at_top,rgba(255,107,107,0.15),transparent_22%),radial-gradient(circle_at_80%_20%,rgba(160,230,201,0.12),transparent_20%)]" />
      <div className="relative mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-8 xl:flex-row xl:items-start">
          <section className="space-y-6 xl:w-[55%]">
            <div className="rounded-4xl border-2 border-[#FF6B6B] bg-[#FFFBF5] p-8 shadow-lg shadow-[#FF6B6B]/20">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-[#FF6B6B]">{text.common.tourBuilder}</p>
                  <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#2D2D2D] sm:text-5xl">
                    {text.tours.title}
                  </h1>
                </div>
                <div className="rounded-3xl bg-[#FFD93D] px-4 py-3 text-sm font-semibold text-[#2D2D2D]">{text.tours.mockRealistic}</div>
              </div>
              <p className="mt-6 max-w-3xl text-base leading-8 text-[#666]">
                {text.tours.subtitle}
              </p>
            </div>

            <div className="rounded-4xl border-2 border-[#20C997] bg-[#FFFBF5] p-8 shadow-lg shadow-[#20C997]/20">
              <div className="grid gap-6">
                <div className="grid gap-3">
                  <label className="text-sm uppercase tracking-[0.28em] text-[#999]">Destination</label>
                  <input
                    value={destinationQuery}
                    onChange={(event) => setDestinationQuery(event.target.value)}
                    placeholder={text.tours.destinationPlaceholder}
                    className="rounded-3xl border-2 border-[#A8E6CF] bg-[#FFFBF5] px-4 py-4 text-[#2D2D2D] outline-none transition focus:border-[#FF6B6B]"
                  />
                  <div className="mt-2 grid gap-2">
                    {destinationMatches.map((option) => (
                      <button
                        key={option.slug}
                        type="button"
                        onClick={() => selectCountry(option.slug, option.name)}
                        className="rounded-3xl border-2 border-[#DDD] bg-white px-4 py-3 text-left text-sm text-[#666] transition hover:border-[#FF6B6B] hover:bg-[#FF6B6B]/10"
                      >
                        <div className="font-semibold text-[#2D2D2D]">{option.name}</div>
                        <p className="mt-1 text-xs text-[#999]">{option.region} · {option.travelVibe}</p>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-sm uppercase tracking-[0.28em] text-[#999]">{text.tours.originLabel}</label>
                      <div className="mt-3 grid gap-2">
                      {origins.map((option) => (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setOrigin(option.id)}
                          className={`rounded-3xl border px-4 py-4 text-sm text-left transition ${
                            origin === option.id
                              ? 'border-[#FF6B6B] bg-[#FF6B6B]/15 text-[#2D2D2D]'
                              : 'border-[#DDD] bg-white text-[#666] hover:border-[#FF6B6B]/40'
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-sm uppercase tracking-[0.28em] text-[#999]">{text.tours.durationLabel}</label>
                    <input
                      type="number"
                      min={3}
                      max={30}
                      value={days}
                      onChange={(event) => setDays(Math.max(3, Number(event.target.value) || 3))}
                      className="mt-2 w-full rounded-3xl border border-[#DDD] bg-white px-4 py-4 text-[#2D2D2D] outline-none transition focus:border-[#FF6B6B]/60"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-sm uppercase tracking-[0.28em] text-[#999]">{text.tours.peopleLabel}</label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={people}
                      onChange={(event) => setPeople(Math.max(1, Number(event.target.value) || 1))}
                      className="mt-2 w-full rounded-3xl border border-[#DDD] bg-white px-4 py-4 text-[#2D2D2D] outline-none transition focus:border-[#FF6B6B]/60"
                    />
                  </div>
                  <FlightPicker origin={origin} selectedFlight={selectedFlight} fallbackFlightRange={fallbackFlightRange} />
                </div>

                <HotelPicker
                  countryHotels={countryHotels}
                  selectedHotel={selectedHotel}
                  selectedHotelId={selectedHotelId}
                  setSelectedHotelId={setSelectedHotelId}
                />

                <div>
                  <label className="text-sm uppercase tracking-[0.28em] text-[#999]">{text.tours.mealPlanLabel}</label>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {mealPlans.map((plan) => (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => setMealPlan(plan.id)}
                        className={`rounded-3xl border px-4 py-4 text-left text-sm transition ${
                          mealPlan === plan.id
                            ? "border-[#FF6B6B] bg-[#FF6B6B]/15 text-[#2D2D2D]"
                            : "border-[#DDD] bg-white text-[#666] hover:border-[#FF6B6B]/40"
                        }`}
                      >
                        <p className="font-semibold">{text.tours.mealPlanLabels[plan.id as keyof typeof text.tours.mealPlanLabels] ?? plan.label}</p>
                        <p className="mt-2 text-xs text-[#999]">USD {plan.daily}/person/day</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <label className="text-sm uppercase tracking-[0.28em] text-[#999]">{text.tours.activitiesTitle}</label>
                      <p className="mt-2 text-sm text-[#999]">{text.tours.activitiesSubtitle}</p>
                    </div>
                    <div className="grid w-full gap-3 sm:w-auto sm:grid-cols-2">
                      <select
                        value={selectedCategory}
                        onChange={(event) => setSelectedCategory(event.target.value)}
                        className="rounded-3xl border border-[#DDD] bg-white px-4 py-4 text-[#2D2D2D] outline-none transition focus:border-[#FF6B6B]/60"
                      >
                        {categoryOptions.map((category) => (
                          <option key={category} value={category}>{text.tours.categoryOptions[category as keyof typeof text.tours.categoryOptions] ?? category}</option>
                        ))}
                      </select>
                      <select
                        value={selectedStyle}
                        onChange={(event) => setSelectedStyle(event.target.value)}
                        className="rounded-3xl border border-[#DDD] bg-white px-4 py-4 text-[#2D2D2D] outline-none transition focus:border-[#FF6B6B]/60"
                      >
                        {styleOptions.map((style) => (
                          <option key={style} value={style}>{text.tours.styleOptions[style as keyof typeof text.tours.styleOptions] ?? style}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <input
                      value={activitySearch}
                      onChange={(event) => setActivitySearch(event.target.value)}
                      placeholder={text.tours.activitySearchPlaceholder}
                      className="rounded-3xl border border-[#DDD] bg-white px-4 py-4 text-[#2D2D2D] outline-none transition focus:border-[#FF6B6B]/60"
                    />
                    <div className="flex items-center rounded-3xl border border-[#DDD] bg-white px-4 py-4 text-sm text-[#666]">
                      {filteredActivities.length} {text.tours.experiencesFound}
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3">
                    {filteredActivities.slice(0, 12).map((activity) => {
                      const active = selectedActivities.includes(activity.id);
                      return (
                        <button
                          key={activity.id}
                          type="button"
                          onClick={() => {
                            setSelectedActivities((current) =>
                              current.includes(activity.id)
                                ? current.filter((item) => item !== activity.id)
                                : [...current, activity.id],
                            );
                          }}
                          className={`rounded-3xl border px-4 py-4 text-left transition ${
                            active
                              ? "border-[#FF6B6B] bg-[#FF6B6B]/15 text-[#2D2D2D]"
                              : "border-[#DDD] bg-white text-[#666] hover:border-[#FF6B6B]/40"
                          }`}
                        >
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <div className="font-semibold text-[#2D2D2D]">{activity.title}</div>
                              <p className="mt-2 text-sm text-[#999]">{activity.description}</p>
                            </div>
                            <div className="space-y-1 text-right text-sm">
                              <span className="font-semibold text-[#2D2D2D]">USD {activity.costUSD}</span>
                              <span className="block text-[#AAA]">{activity.category}</span>
                              {activity.durationHours ? <span className="block text-[#999]">~{activity.durationHours}h</span> : null}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-4xl border border-[#DDD] bg-white p-8 shadow-2xl shadow-[#FF6B6B]/20 backdrop-blur">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="rounded-3xl border border-[#DDD] bg-white p-5">
                  <p className="text-xs uppercase tracking-[0.24em] text-[#999]">{text.tours.destinationPanelTitle}</p>
                  <p className="mt-3 text-xl font-semibold text-[#2D2D2D]">{country.name}</p>
                  <p className="mt-2 text-sm text-[#666]">{country.travelVibe} {text.tours.routeLabel} · {text.tours.bestSeasonLabel} {country.bestSeason}</p>
                </div>
                <div className="rounded-3xl border border-[#DDD] bg-white p-5">
                  <p className="text-xs uppercase tracking-[0.24em] text-[#999]">{text.tours.hotelChoiceLabel}</p>
                  <p className="mt-3 text-xl font-semibold text-[#2D2D2D]">{selectedHotel.name}</p>
                  <p className="mt-2 text-sm text-[#666]">{selectedHotel.nightlyUSD[0]}-{selectedHotel.nightlyUSD[1]} USD / night</p>
                </div>
              </div>
            </div>
          </section>

          <aside className="xl:w-[42%] xl:sticky xl:top-20">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-4xl border border-[#DDD] bg-white p-8 shadow-2xl shadow-[#FF6B6B]/20 backdrop-blur"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-[#FF6B6B]">{text.tours.estimateSummaryTitle}</p>
                  <h2 className="mt-3 text-3xl font-semibold text-[#2D2D2D]">{text.tours.costBreakdownTitle}</h2>
                </div>
                <div className="rounded-3xl bg-[#FFD93D] px-4 py-3 text-sm font-semibold text-[#2D2D2D]">
                  USD {displayedCost.toLocaleString()}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2 rounded-3xl border border-[#DDD] bg-white p-2">
                {(["total", "perPerson"] as const).map((view) => (
                  <button
                    key={view}
                    type="button"
                    onClick={() => setCostView(view)}
                    className={`rounded-2xl px-4 py-2 text-sm font-semibold transition ${
                      costView === view ? "bg-[#FF6B6B] text-white" : "text-[#666] hover:bg-[#FF6B6B]/10"
                    }`}
                  >
                    {view === "total" ? "Total" : "Per person"}
                  </button>
                ))}
              </div>

              <div className="mt-8 space-y-4">
                {[
                  { label: `${text.tours.flightEstimateLabel} (${people} pax)`, value: flightCost },
                  { label: text.tours.hotelCostLabel, value: hotelCost },
                  { label: text.tours.mealCostLabel, value: mealCost },
                  { label: text.tours.activitiesCostLabel, value: activityCost },
                ].map((item) => (
                  <CostRow key={item.label} label={item.label} value={item.value} totalCost={totalCost} />
                ))}
              </div>

              {selectedActivityItems.length ? (
                <div className="mt-8 rounded-3xl border border-[#DDD] bg-white p-5">
                  <p className="text-sm uppercase tracking-[0.24em] text-[#999]">Selected experiences</p>
                  <div className="mt-4 grid gap-3">
                    {selectedActivityItems.map((activity) => (
                      <div key={activity.id} className="flex items-start justify-between gap-3 rounded-2xl border border-[#DDD] p-3 text-sm">
                        <div>
                          <p className="font-semibold text-[#2D2D2D]">{activity.title}</p>
                          <p className="mt-1 text-[#999]">USD {activity.costUSD}/person {activity.durationHours ? `· ~${activity.durationHours}h` : ""}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedActivities((current) => current.filter((item) => item !== activity.id))}
                          className="rounded-full border border-[#DDD] p-1 text-[#999] transition hover:border-[#FF6B6B] hover:text-[#FF6B6B]"
                          aria-label={`Remove ${activity.title}`}
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="mt-8 rounded-3xl border border-[#DDD] bg-white p-5">
                <div className="flex items-center gap-3 text-[#666]">
                  <Sparkles className="h-5 w-5 text-[#FF6B6B]" />
                  <span className="text-sm uppercase tracking-[0.24em]">{text.tours.insightLabel}</span>
                </div>
                <p className="mt-4 text-sm leading-7 text-[#666]">
                  {text.tours.insightDescription}
                </p>
              </div>

              <div className="mt-8 grid gap-4">
                <div className="rounded-3xl border border-[#DDD] bg-white p-5">
                  <p className="text-sm uppercase tracking-[0.24em] text-[#999]">{text.tours.whyItWorksTitle}</p>
                  <ul className="mt-4 space-y-3 text-sm text-[#666]">
                    <li className="flex items-start gap-2"><Star className="mt-1 h-4 w-4 text-[#FF6B6B]" /> {text.tours.whyItWorksPoint1}</li>
                    <li className="flex items-start gap-2"><MapPin className="mt-1 h-4 w-4 text-[#FF6B6B]" /> {text.tours.whyItWorksPoint2}</li>
                    <li className="flex items-start gap-2"><HeartHandshake className="mt-1 h-4 w-4 text-[#FF6B6B]" /> {text.tours.whyItWorksPoint3}</li>
                  </ul>
                </div>

                <Link
                  href={`https://t.me/traveleratlas?text=${telegramMessage}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-3xl bg-[#FFD93D] px-5 py-4 text-sm font-semibold text-[#2D2D2D] transition hover:bg-white"
                >
                  {text.tours.contactPlanner}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          </aside>
        </div>

        <TourSummary
          countryName={country.name}
          days={days}
          people={people}
          totalCost={totalCost}
          perPersonCost={perPersonCost}
          flightCost={flightCost}
          flightRange={flightRange}
          selectedFlight={selectedFlight}
          originLabel={origins.find((item) => item.id === origin)?.label ?? origin}
          selectedHotel={selectedHotel}
          hotelNightlyAverage={hotelNightlyAverage}
          selectedActivityItems={selectedActivityItems}
          telegramMessage={telegramMessage}
        />
      </div>
    </main>
  );
}

function HotelPicker({
  countryHotels,
  selectedHotel,
  selectedHotelId,
  setSelectedHotelId,
}: {
  countryHotels: Hotel[];
  selectedHotel: Hotel;
  selectedHotelId: string;
  setSelectedHotelId: (hotelId: string) => void;
}) {
  const groupedHotels = tierOrder.map((tier) => ({
    tier,
    hotels: countryHotels.filter((hotel) => hotel.tier === tier),
  })).filter((group) => group.hotels.length);

  if (!countryHotels.length) {
    return (
      <div className="rounded-3xl border border-[#DDD] bg-white p-5">
        <p className="text-sm uppercase tracking-[0.24em] text-[#999]">Hotel database</p>
        <p className="mt-3 text-lg font-semibold text-[#2D2D2D]">{selectedHotel.name}</p>
        <p className="mt-2 text-sm text-[#666]">Hotel route not in database yet — using country estimate.</p>
      </div>
    );
  }

  return (
    <div>
      <label className="text-sm uppercase tracking-[0.28em] text-[#999]">Hotel selection</label>
      <div className="mt-3 grid gap-4">
        {groupedHotels.map((group) => (
          <div key={group.tier} className="rounded-3xl border border-[#DDD] bg-white p-4">
            <p className="text-xs uppercase tracking-[0.24em] text-[#FF6B6B]">{group.tier}</p>
            <div className="mt-3 grid gap-3">
              {group.hotels.map((hotel) => (
                <button
                  key={hotel.id}
                  type="button"
                  onClick={() => setSelectedHotelId(hotel.id)}
                  className={`rounded-3xl border px-4 py-4 text-left transition ${
                    selectedHotelId === hotel.id
                      ? "border-[#FF6B6B] bg-[#FF6B6B]/15 text-[#2D2D2D]"
                      : "border-[#DDD] bg-white text-[#666] hover:border-[#FF6B6B]/40"
                  }`}
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="font-semibold text-[#2D2D2D]">{hotel.name}</p>
                      <p className="mt-1 text-sm text-[#999]">{hotel.zone} · {"★".repeat(hotel.stars)}</p>
                    </div>
                    <p className="text-sm font-semibold text-[#2D2D2D]">USD {hotel.nightlyUSD[0]}-{hotel.nightlyUSD[1]}</p>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {hotel.highlights.map((highlight) => (
                      <span key={highlight} className="rounded-full bg-[#FFD93D]/20 px-3 py-1 text-xs text-[#2D2D2D]">
                        {highlight}
                      </span>
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FlightPicker({
  origin,
  selectedFlight,
  fallbackFlightRange,
}: {
  origin: string;
  selectedFlight: FlightRoute | undefined;
  fallbackFlightRange: [number, number];
}) {
  return (
    <div>
      <label className="text-sm uppercase tracking-[0.28em] text-[#999]">Flight route</label>
      <div className="mt-2 rounded-3xl border border-[#DDD] bg-white px-4 py-4 text-sm text-[#666]">
        {selectedFlight ? (
          <div className="grid gap-2">
            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold text-[#2D2D2D]">{selectedFlight.airline}</span>
              <span className="rounded-full bg-[#20C997]/15 px-3 py-1 text-xs font-semibold text-[#2D2D2D]">{selectedFlight.durationHours}h</span>
            </div>
            <p>USD {selectedFlight.priceUSD[0]}-{selectedFlight.priceUSD[1]} round trip / person</p>
            {selectedFlight.note ? <p className="text-[#999]">{selectedFlight.note}</p> : null}
          </div>
        ) : (
          <div className="grid gap-2">
            <p className="font-semibold text-[#2D2D2D]">Route not in database — estimate used</p>
            <p>Origin: {origin} · USD {fallbackFlightRange[0]}-{fallbackFlightRange[1]} round trip / person</p>
          </div>
        )}
      </div>
    </div>
  );
}

function CostRow({ label, value, totalCost }: { label: string; value: number; totalCost: number }) {
  const percentage = totalCost > 0 ? Math.max(4, Math.round((value / totalCost) * 100)) : 0;
  return (
    <div className="rounded-3xl border border-[#DDD] bg-white p-5">
      <div className="flex items-center justify-between gap-3 text-sm text-[#999]">
        <span>{label}</span>
        <span>USD {value.toLocaleString()}</span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#DDD]/40">
        <div className="h-full rounded-full bg-[#FF6B6B]" style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}

function TourSummary({
  countryName,
  days,
  people,
  totalCost,
  perPersonCost,
  flightCost,
  flightRange,
  selectedFlight,
  originLabel,
  selectedHotel,
  hotelNightlyAverage,
  selectedActivityItems,
  telegramMessage,
}: {
  countryName: string;
  days: number;
  people: number;
  totalCost: number;
  perPersonCost: number;
  flightCost: number;
  flightRange: [number, number];
  selectedFlight: FlightRoute | undefined;
  originLabel: string;
  selectedHotel: Hotel;
  hotelNightlyAverage: number;
  selectedActivityItems: Activity[];
  telegramMessage: string;
}) {
  return (
    <section className="mt-10 rounded-4xl border border-[#DDD] bg-white p-8 shadow-2xl shadow-[#FF6B6B]/20 backdrop-blur">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[#FF6B6B]">Tour Summary</p>
          <h2 className="mt-3 text-4xl font-semibold text-[#2D2D2D]">
            {countryName} · {days} days · {people} people
          </h2>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href={`https://t.me/traveleratlas?text=${telegramMessage}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-3xl bg-[#FFD93D] px-5 py-4 text-sm font-semibold text-[#2D2D2D] transition hover:bg-white"
          >
            Book this tour via Telegram
            <ArrowRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 rounded-3xl border border-[#DDD] bg-white px-5 py-4 text-sm font-semibold text-[#2D2D2D] transition hover:border-[#FF6B6B]"
          >
            <Printer className="h-4 w-4" />
            Print / Save as PDF
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-4">
        <SummaryStat label="Total cost" value={`USD ${totalCost.toLocaleString()}`} />
        <SummaryStat label="Per person" value={`USD ${perPersonCost.toLocaleString()}`} />
        <SummaryStat label="Flight" value={`USD ${flightCost.toLocaleString()}`} />
        <SummaryStat label="Hotel per night" value={`USD ${hotelNightlyAverage.toLocaleString()}`} />
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        <div className="rounded-3xl border border-[#DDD] bg-white p-5">
          <p className="text-xs uppercase tracking-[0.24em] text-[#999]">Flight details</p>
          <h3 className="mt-3 text-xl font-semibold text-[#2D2D2D]">{selectedFlight?.airline ?? "Estimated route"}</h3>
          <p className="mt-2 text-sm text-[#666]">{originLabel} to {countryName}</p>
          <p className="mt-2 text-sm text-[#666]">USD {flightRange[0]}-{flightRange[1]} · {selectedFlight ? `${selectedFlight.durationHours}h` : "duration pending"}</p>
          <p className="mt-3 inline-flex rounded-full bg-[#20C997]/15 px-3 py-1 text-xs text-[#2D2D2D]">{selectedFlight?.note ?? "Route not in database — estimate used"}</p>
        </div>

        <div className="rounded-3xl border border-[#DDD] bg-white p-5">
          <p className="text-xs uppercase tracking-[0.24em] text-[#999]">Hotel</p>
          <h3 className="mt-3 text-xl font-semibold text-[#2D2D2D]">{selectedHotel.name}</h3>
          <p className="mt-2 text-sm text-[#666]">{selectedHotel.zone} · {"★".repeat(selectedHotel.stars)}</p>
          <p className="mt-2 text-sm text-[#666]">{selectedHotel.tier} · USD {selectedHotel.nightlyUSD[0]}-{selectedHotel.nightlyUSD[1]} / night</p>
        </div>

        <div className="rounded-3xl border border-[#DDD] bg-white p-5">
          <p className="text-xs uppercase tracking-[0.24em] text-[#999]">Activities</p>
          <div className="mt-3 grid gap-2">
            {selectedActivityItems.length ? selectedActivityItems.map((activity) => (
              <div key={activity.id} className="rounded-2xl border border-[#DDD] p-3 text-sm">
                <p className="font-semibold text-[#2D2D2D]">{activity.title}</p>
                <p className="mt-1 text-[#666]">USD {activity.costUSD}/person {activity.durationHours ? `· ~${activity.durationHours}h` : ""}</p>
              </div>
            )) : <p className="text-sm text-[#666]">No activities selected yet.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

function SummaryStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-[#DDD] bg-white p-5">
      <p className="text-xs uppercase tracking-[0.2em] text-[#999]">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-[#2D2D2D]">{value}</p>
    </div>
  );
}
