export interface Destination {
  id: string;
  name: string;
  district: string;
  area: string;
  category: string;
  tags: CategoryTag[];
  offbeat: boolean;
  shortDescription: string;
  description: string;
  geography: string;
  bestTime: string;
  duration: string;
  image: string;
  lat: number;
  lng: number;
  altitude: string;
  access: {
    airport: string;
    railway: string;
    road: string;
  };
  seasons: { season: string; note: string }[];
  attractions: { name: string; note: string }[];
  stay: { type: string; note: string }[];
  food: string[];
  tips: string[];
  expenses: { item: string; estimate: string }[];
  nearby: NearbyPlace[];
}

export type CategoryTag =
  | 'Mountains'
  | 'Forests'
  | 'Wildlife'
  | 'Tea Gardens'
  | 'Rivers'
  | 'Waterfalls'
  | 'Adventure'
  | 'Trekking'
  | 'Photography'
  | 'Peaceful Getaways';

export interface NearbyPlace {
  name: string;
  type: 'Restaurant' | 'Cafe' | 'Hotel' | 'Homestay' | 'Hospital' | 'Pharmacy' | 'ATM' | 'Fuel Station' | 'Attraction';
  note: string;
  distance?: string;
}

export const CATEGORY_TAGS: CategoryTag[] = [
  'Mountains',
  'Forests',
  'Wildlife',
  'Tea Gardens',
  'Rivers',
  'Waterfalls',
  'Adventure',
  'Trekking',
  'Photography',
  'Peaceful Getaways',
];

export interface TripPlan {
  id: string;
  name: string;
  createdAt: number;
  start: string;
  destination: string;
  startDate: string;
  endDate: string;
  travellers: number;
  days: number;
  budget: number;
  transport: string;
  interests: string[];
  engine: 'rules' | 'ai';
  itinerary: ItineraryDay[];
  totals: { total: number; perPerson: number; perDay: number };
  destinationIds: string[];
}

export interface ItineraryDay {
  day: number;
  title: string;
  base: string;
  morning: string;
  afternoon: string;
  evening: string;
  stay: string;
  food: string;
  dailyCost: number;
  travelMinutes: number;
}

export interface SavedTrip {
  id: string;
  name: string;
  destination: string;
  startDate: string;
  endDate?: string;
  days: number;
  travellers: number;
  totalBudget: number;
  createdAt: number;
  itinerary: ItineraryDay[];
  start: string;
  transport: string;
  interests: string[];
  perPerson: number;
  notes?: string;
  persona?: string;
}

export interface Favorite {
  id: string;
  name: string;
  district: string;
  image: string;
  addedAt: number;
}
