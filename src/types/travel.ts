export type ExperienceCategory =
  | 'Beaches and coastlines'
  | 'Mountains and hiking'
  | 'Deserts and camping'
  | 'History and heritage'
  | 'Wildlife and nature'
  | 'Food and local culture'
  | 'Adventure activities'
  | 'Luxury escapes';

export type OmanRegion =
  | 'Muscat Governorate'
  | 'Dhofar Governorate'
  | 'Ad Dakhiliyah Governorate'
  | 'Ash Sharqiyah South'
  | 'Ash Sharqiyah North'
  | 'Al Batinah North'
  | 'Al Batinah South'
  | 'Ad Dhahirah'
  | 'Al Buraimi'
  | 'Al Wusta'
  | 'Musandam Governorate';

export type TravelSeason =
  | 'Winter (Oct–Apr)'
  | 'Khareef Monsoon (Jun–Sep)'
  | 'Spring Rose Harvest (Mar–May)'
  | 'Turtle Nesting Peak (May–Sep)';

export type AccommodationCategory =
  | 'Hotels'
  | 'Resorts'
  | 'Guesthouses'
  | 'Desert camps'
  | 'Mountain stays';

export type ActivityCategory =
  | 'Guided tours'
  | 'Hiking'
  | 'Snorkeling'
  | 'Diving'
  | 'Desert experiences'
  | 'Cultural tours'
  | 'Wildlife experiences';

export type CurrencyCode = 'OMR' | 'USD' | 'EUR' | 'GBP' | 'AED';

export interface NearbyAttraction {
  name: string;
  type: string;
  distanceKm: number;
  summary: string;
  coordinates: [number, number];
}

export interface Destination {
  id: string;
  slug: string;
  name: string;
  governorate: OmanRegion;
  shortDescription: string;
  overview: string;
  coordinates: [number, number]; // [latitude, longitude] verified
  bestTimeToVisit: string;
  recommendedDays: number;
  categories: ExperienceCategory[];
  suitableSeasons: TravelSeason[];
  heroImage: string;
  galleryImages: { url: string; caption: string; alt: string }[];
  attractions: NearbyAttraction[];
  suggestedActivityIds: string[];
  practicalAdvice: {
    dressCode: string;
    vehicleRequirement: string;
    accessibilityAndDifficulty: string;
    safetyNotes: string;
  };
  verification: {
    verified: boolean;
    lastChecked: string;
    sourceNote: string;
  };
  popularityRank: number;
  relatedDestinationIds: string[];
}

export interface ActivityListing {
  id: string;
  destinationId: string;
  destinationName: string;
  title: string;
  category: ActivityCategory;
  experienceTag: ExperienceCategory;
  durationHours: number;
  difficulty: 'Easy' | 'Moderate' | 'Challenging';
  description: string;
  image: string;
  coordinates: [number, number];
  indicativeCostOmr: number | null; // null if free public access or inquiry-only
  priceVerificationNote: string;
  lastChecked: string;
  inquirySubject: string;
}

export interface AccommodationListing {
  id: string;
  destinationId: string;
  destinationName: string;
  name: string;
  category: AccommodationCategory;
  locationLabel: string;
  coordinates: [number, number];
  description: string;
  highlights: string[];
  image: string;
  indicativeNightlyOmr: number;
  priceVerificationNote: string;
  lastChecked: string;
  officialInquiryUrl: string;
}

export interface SampleItinerary {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  durationDays: number;
  majorStops: string[]; // destination IDs
  tripStyle: string;
  pace: 'Relaxed' | 'Balanced' | 'Active';
  estimatedBudgetOmr: number;
  currencyAssumptions: string;
  heroImage: string;
  seasonRecommendation: string;
  days: {
    day: number;
    destinationId: string;
    headline: string;
    summary: string;
    activities: string[];
  }[];
}

export interface TripStopItem {
  id: string;
  title: string;
  category: string;
  durationHours: number;
  timeSlot: 'Morning' | 'Afternoon' | 'Evening';
  notes: string;
  activityId?: string;
}

export interface TripItineraryDay {
  id: string;
  dayNumber: number;
  date: string; // YYYY-MM-DD
  destinationId: string;
  accommodationId?: string;
  notes: string;
  items: TripStopItem[];
}

export interface TripBudgetBreakdown {
  accommodation: number;
  transportation: number;
  food: number;
  activities: number;
  tickets: number;
  shopping: number;
  miscellaneous: number;
}

export interface UserTrip {
  id: string;
  userId: string;
  name: string;
  status: 'draft' | 'upcoming' | 'completed';
  startDate: string;
  endDate: string;
  adults: number;
  children: number;
  startingLocation: string; // destinationId
  interests: string[];
  pace: 'Relaxed' | 'Balanced' | 'Active';
  budgetTier: 'Essential' | 'Mid-Range' | 'Luxury';
  targetBudgetOmr: number;
  transportPreference: '4x4 Rental SUV' | 'Standard Saloon Car' | 'Private Chauffeur & Guide' | 'Domestic Flights + Local Transfers';
  accommodationPreference: AccommodationCategory;
  selectedDestinationIds: string[];
  days: TripItineraryDay[];
  budget: TripBudgetBreakdown;
  generalNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface SavedFavorite {
  id: string;
  userId: string;
  itemType: 'destination' | 'activity' | 'accommodation' | 'itinerary';
  itemId: string;
  savedAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  homeCountry: string;
  preferredCurrency: CurrencyCode;
  preferredPace: 'Relaxed' | 'Balanced' | 'Active';
  selectedRegionIds?: string[];
  travelInterests: string[];
  savedNotes: string;
  recentlyViewedDestinationIds: string[];
  createdAt: string;
}

export interface WeatherForecastResponse {
  destinationId: string;
  destinationName: string;
  coordinates: [number, number];
  isLiveApi: boolean;
  fetchedAtUtc: string;
  units: {
    temperature: '°C';
    windspeed: 'km/h';
  };
  current: {
    temperature: number;
    windspeed: number;
    weatherCode: number;
    conditionLabel: string;
  } | null;
  daily: {
    date: string;
    tempMax: number;
    tempMin: number;
    weatherCode: number;
    conditionLabel: string;
    precipitationSumMm: number;
  }[];
  seasonalGuidanceNote: string;
}
