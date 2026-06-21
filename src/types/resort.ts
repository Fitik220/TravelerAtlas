export type Resort = {
  id: string;
  name: string;
  country: string;
  countrySlug: string;
  region: string;
  category: ResortCategory;
  stars: 3 | 4 | 5;
  pricePerNight: number;
  description: string;
  highlights: string[];
  amenities: Amenity[];
  imageUrl: string;
  beachfront: boolean;
  allInclusive: boolean;
  familyFriendly: boolean;
  adultsOnly: boolean;
  createdAt: string;
};

export type ResortCategory =
  | "Beach"
  | "Mountain"
  | "City"
  | "Desert"
  | "Jungle"
  | "Island"
  | "Ski"
  | "Wellness";

export type Amenity =
  | "Pool"
  | "Spa"
  | "Gym"
  | "Restaurant"
  | "Bar"
  | "Kids Club"
  | "Water Sports"
  | "Private Beach"
  | "Airport Transfer"
  | "Free WiFi"
  | "Room Service"
  | "Concierge";
