"use client";

import { useCallback, useState } from "react";
import type { Amenity, Resort, ResortCategory } from "@/types/resort";

const STORAGE_KEY = "ta_resorts";

export const resortCategories: ResortCategory[] = [
  "Beach",
  "Mountain",
  "City",
  "Desert",
  "Jungle",
  "Island",
  "Ski",
  "Wellness",
];

export const resortAmenities: Amenity[] = [
  "Pool",
  "Spa",
  "Gym",
  "Restaurant",
  "Bar",
  "Kids Club",
  "Water Sports",
  "Private Beach",
  "Airport Transfer",
  "Free WiFi",
  "Room Service",
  "Concierge",
];

const seedResorts: Resort[] = [
  {
    id: "seed-anantara-kihavah",
    name: "Anantara Kihavah Maldives Villas",
    country: "Maldives",
    countrySlug: "maldives",
    region: "Baa Atoll",
    category: "Island",
    stars: 5,
    pricePerNight: 980,
    description: "A private-island resort with overwater villas, reef access and a polished barefoot-luxury atmosphere in the UNESCO-listed Baa Atoll.",
    highlights: ["Overwater pool villas", "House reef snorkeling", "Underwater dining"],
    amenities: ["Pool", "Spa", "Restaurant", "Bar", "Water Sports", "Private Beach", "Airport Transfer", "Free WiFi", "Room Service", "Concierge"],
    imageUrl: "https://images.unsplash.com/photo-1573843981267-be1999ff37cd?auto=format&fit=crop&w=1400&q=80",
    beachfront: true,
    allInclusive: false,
    familyFriendly: true,
    adultsOnly: false,
    createdAt: "2025-01-08T10:00:00.000Z",
  },
  {
    id: "seed-six-senses-yao-noi",
    name: "Six Senses Yao Noi",
    country: "Thailand",
    countrySlug: "thailand",
    region: "Phang Nga Bay",
    category: "Island",
    stars: 5,
    pricePerNight: 740,
    description: "A serene island hideaway with dramatic limestone views, private pool villas and a strong wellness program between Phuket and Krabi.",
    highlights: ["Private pool villas", "Phang Nga Bay views", "Wellness-led dining"],
    amenities: ["Pool", "Spa", "Gym", "Restaurant", "Bar", "Water Sports", "Private Beach", "Airport Transfer", "Free WiFi", "Concierge"],
    imageUrl: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1400&q=80",
    beachfront: true,
    allInclusive: false,
    familyFriendly: true,
    adultsOnly: false,
    createdAt: "2025-01-20T10:00:00.000Z",
  },
  {
    id: "seed-amanjena",
    name: "Amanjena",
    country: "Morocco",
    countrySlug: "morocco",
    region: "Marrakech",
    category: "Desert",
    stars: 5,
    pricePerNight: 890,
    description: "A tranquil palace-style resort near Marrakech with reflecting pools, private pavilions and easy access to the medina and Atlas foothills.",
    highlights: ["Palace-style pavilions", "Atlas Mountain day trips", "Private courtyard suites"],
    amenities: ["Pool", "Spa", "Gym", "Restaurant", "Bar", "Airport Transfer", "Free WiFi", "Room Service", "Concierge"],
    imageUrl: "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1400&q=80",
    beachfront: false,
    allInclusive: false,
    familyFriendly: true,
    adultsOnly: false,
    createdAt: "2025-02-02T10:00:00.000Z",
  },
  {
    id: "seed-bulgari-bali",
    name: "Bulgari Resort Bali",
    country: "Indonesia",
    countrySlug: "indonesia",
    region: "Uluwatu, Bali",
    category: "Beach",
    stars: 5,
    pricePerNight: 1120,
    description: "A cliffside luxury resort above the Indian Ocean with villa privacy, Italian design and access to a dramatic private beach.",
    highlights: ["Cliffside ocean villas", "Private beach elevator", "Sunset dining"],
    amenities: ["Pool", "Spa", "Gym", "Restaurant", "Bar", "Private Beach", "Airport Transfer", "Free WiFi", "Room Service", "Concierge"],
    imageUrl: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1400&q=80",
    beachfront: true,
    allInclusive: false,
    familyFriendly: true,
    adultsOnly: false,
    createdAt: "2025-02-15T10:00:00.000Z",
  },
  {
    id: "seed-cheval-blanc-courchevel",
    name: "Cheval Blanc Courchevel",
    country: "France",
    countrySlug: "france",
    region: "Courchevel 1850",
    category: "Ski",
    stars: 5,
    pricePerNight: 1850,
    description: "An ultra-luxury alpine address with ski-in access, refined suites, Guerlain spa rituals and polished service in Courchevel 1850.",
    highlights: ["Ski-in location", "Guerlain spa", "Fine dining"],
    amenities: ["Pool", "Spa", "Gym", "Restaurant", "Bar", "Airport Transfer", "Free WiFi", "Room Service", "Concierge"],
    imageUrl: "https://images.unsplash.com/photo-1483664852095-d6cc6870702d?auto=format&fit=crop&w=1400&q=80",
    beachfront: false,
    allInclusive: false,
    familyFriendly: true,
    adultsOnly: false,
    createdAt: "2025-03-01T10:00:00.000Z",
  },
  {
    id: "seed-four-seasons-dubai",
    name: "Four Seasons Resort Dubai at Jumeirah Beach",
    country: "UAE",
    countrySlug: "uae",
    region: "Jumeirah Beach, Dubai",
    category: "City",
    stars: 5,
    pricePerNight: 620,
    description: "A beachfront city resort with easy access to Dubai dining, shopping and nightlife while keeping a relaxed resort feel by the sea.",
    highlights: ["Beachfront Dubai base", "Strong dining scene", "Family-friendly pools"],
    amenities: ["Pool", "Spa", "Gym", "Restaurant", "Bar", "Kids Club", "Private Beach", "Airport Transfer", "Free WiFi", "Room Service", "Concierge"],
    imageUrl: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1400&q=80",
    beachfront: true,
    allInclusive: false,
    familyFriendly: true,
    adultsOnly: false,
    createdAt: "2025-03-14T10:00:00.000Z",
  },
  {
    id: "seed-como-shambhala",
    name: "COMO Shambhala Estate",
    country: "Indonesia",
    countrySlug: "indonesia",
    region: "Ubud, Bali",
    category: "Wellness",
    stars: 5,
    pricePerNight: 760,
    description: "A wellness retreat in the jungle above Ubud with guided programs, holistic therapies and quiet villa-style accommodation.",
    highlights: ["Holistic wellness programs", "Jungle river setting", "Nutritional cuisine"],
    amenities: ["Pool", "Spa", "Gym", "Restaurant", "Airport Transfer", "Free WiFi", "Room Service", "Concierge"],
    imageUrl: "https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?auto=format&fit=crop&w=1400&q=80",
    beachfront: false,
    allInclusive: false,
    familyFriendly: false,
    adultsOnly: true,
    createdAt: "2025-03-28T10:00:00.000Z",
  },
  {
    id: "seed-explora-patagonia",
    name: "Explora Patagonia",
    country: "Chile",
    countrySlug: "chile",
    region: "Torres del Paine",
    category: "Mountain",
    stars: 5,
    pricePerNight: 1350,
    description: "A remote adventure lodge inside Torres del Paine with guided hikes, mountain views and an expedition-style all-inclusive model.",
    highlights: ["Guided Patagonia hikes", "Torres del Paine views", "Expedition lodge feel"],
    amenities: ["Pool", "Spa", "Restaurant", "Bar", "Airport Transfer", "Free WiFi", "Concierge"],
    imageUrl: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=80",
    beachfront: false,
    allInclusive: true,
    familyFriendly: true,
    adultsOnly: false,
    createdAt: "2025-04-10T10:00:00.000Z",
  },
];

function isResortArray(value: unknown): value is Resort[] {
  return Array.isArray(value);
}

function readResorts(): Resort[] {
  if (typeof window === "undefined") {
    return seedResorts;
  }

  const stored = window.localStorage.getItem(STORAGE_KEY);

  if (!stored) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedResorts));
    return seedResorts;
  }

  try {
    const parsed: unknown = JSON.parse(stored);
    return isResortArray(parsed) ? parsed : seedResorts;
  } catch {
    return seedResorts;
  }
}

function persistResorts(resorts: Resort[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(resorts));
}

export function useResorts() {
  const [resorts, setResorts] = useState<Resort[]>(() => readResorts());

  const commit = useCallback((nextResorts: Resort[]) => {
    setResorts(nextResorts);
    persistResorts(nextResorts);
  }, []);

  const addResort = useCallback(
    (data: Omit<Resort, "id" | "createdAt">) => {
      const resort: Resort = {
        ...data,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };

      commit([resort, ...resorts]);
      return resort;
    },
    [commit, resorts],
  );

  const updateResort = useCallback(
    (id: string, data: Partial<Resort>) => {
      commit(resorts.map((resort) => (resort.id === id ? { ...resort, ...data, id, createdAt: resort.createdAt } : resort)));
    },
    [commit, resorts],
  );

  const deleteResort = useCallback(
    (id: string) => {
      commit(resorts.filter((resort) => resort.id !== id));
    },
    [commit, resorts],
  );

  return {
    resorts,
    addResort,
    updateResort,
    deleteResort,
  };
}
