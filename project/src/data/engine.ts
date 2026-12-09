import { DESTINATIONS } from './destinations';
import type { Destination, ItineraryDay, TripPlan } from './types';

const AVG_SPEED_KMH = 28; // winding hill roads

export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Straight-line distance scaled for winding hill roads. */
export function roadKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const straight = haversineKm(a, b);
  const factor = straight < 15 ? 1.75 : straight < 40 ? 1.5 : 1.35;
  return Math.max(3, Math.round(straight * factor));
}

export function travelMinutes(km: number) {
  return Math.max(10, Math.round((km / AVG_SPEED_KMH) * 60));
}

export function getDestination(id: string) {
  return DESTINATIONS.find((d) => d.id === id);
}

/** One-night cost per person (double occupancy assumed). */
function stayPerPerson(d: Destination, style: 'Budget' | 'Standard' | 'Premium') {
  const base = style === 'Premium' ? 3500 : style === 'Standard' ? 1800 : 900;
  const remote = ['dawaipani', 'todey-tangta', 'paren', 'raimatang', 'bindu'].includes(d.id) ? 0.8 : 1;
  return Math.round(base * remote);
}

interface GenerateArgs {
  start: string;
  destinationIds: string[];
  days: number;
  travellers: number;
  budget: number;
  transport: string;
  interests: string[];
  startDate: string;
  endDate: string;
  engine?: 'rules' | 'ai';
}

const MEALS = {
  mountain: 'Breakfast at the homestay, momo-thukpa lunch on the road, early dinner at the stay',
  plains: 'Breakfast at the hotel, thali lunch, riverside dinner',
  forest: 'Breakfast before safari, packed lunch, homestay dinner',
};

function dayPlan(
  dayNum: number,
  dest: Destination,
  prev: Destination | null,
  fromLabel: string,
  travellers: number,
  style: 'Budget' | 'Standard' | 'Premium',
  transport: string,
): ItineraryDay {
  const driveKm = prev ? roadKm(prev, dest) : roadKm(GEO_FALLBACK[fromLabel] ?? GEO_FALLBACK['Siliguri'], dest);
  const driveMin = travelMinutes(driveKm);
  const isForest = dest.tags.includes('Forests') || dest.tags.includes('Wildlife');
  const isPlains = dest.altitude.includes('m') && !dest.altitude.includes('0 m') && dest.altitude.startsWith('≈1') || dest.altitude.startsWith('≈2');
  const meals = isForest ? MEALS.forest : isPlains ? MEALS.mountain : MEALS.plains;

  const stayCost = stayPerPerson(dest, style) * (dest.duration.includes('Half') ? 1 : 1);
  const foodCost = style === 'Premium' ? 1100 : style === 'Standard' ? 700 : 400;
  const activityCost = dest.tags.includes('Wildlife') ? (style === 'Budget' ? 500 : 900) : dest.tags.includes('Adventure') || dest.tags.includes('Trekking') ? 400 : 150;
  const transportCost = transport === 'Private Car/Taxi' ? Math.round((driveKm * 18) / Math.max(1, Math.min(travellers, 4))) : transport === 'Bike/Scooter' ? Math.round(driveKm * 6) : 120;

  const morning =
    dayNum === 1
      ? `Depart ${fromLabel} early (by 7 am). Drive ${driveKm} km (~${Math.floor(driveMin / 60)}h ${driveMin % 60}m) to ${dest.name} with a chai stop en route.`
      : `Sunrise near your stay in ${dest.name}, then explore: ${dest.attractions[0]?.name ?? 'the village trails'} — ${dest.attractions[0]?.note ?? ''}`;
  const afternoon =
    dayNum === 1
      ? `Arrive by midday, check in and have lunch. Afternoon visit to ${dest.attractions[1]?.name ?? dest.attractions[0]?.name ?? 'the main viewpoint'}.`
      : `Main activity day: ${dest.attractions[1]?.name ?? 'village walks'} — ${dest.attractions[1]?.note ?? 'walk with your homestay hosts'}.`;
  const evening = `Sunset point walk, then home-cooked dinner at your stay. ${dest.food[0] ? `Try: ${dest.food[0]}.` : ''}`;

  return {
    day: dayNum,
    title: dayNum === 1 ? `${fromLabel} → ${dest.name}` : `${dest.name} — ${dest.category}`,
    base: dest.name,
    morning,
    afternoon,
    evening,
    stay: dest.stay[0]?.type ?? 'Homestay',
    food: meals,
    dailyCost: stayCost + foodCost + activityCost + transportCost,
    travelMinutes: driveMin,
  };
}

// Rough coordinates for common starting points
export const GEO_FALLBACK: Record<string, { lat: number; lng: number }> = {
  Siliguri: { lat: 26.7271, lng: 88.3953 },
  'New Jalpaiguri (NJP)': { lat: 26.6885, lng: 88.4285 },
  'Bagdogra Airport': { lat: 26.6771, lng: 88.3286 },
  Kolkata: { lat: 22.5726, lng: 88.3639 },
  Malbazar: { lat: 26.6733, lng: 88.5833 },
  Alipurduar: { lat: 26.4904, lng: 89.5308 },
  Darjeeling: { lat: 27.041, lng: 88.2663 },
  Kalimpong: { lat: 27.06, lng: 88.47 },
};

export function recommendDestinations(interests: string[], budget: number, days: number, travellers: number) {
  const perPersonBudget = budget / Math.max(1, travellers);
  const dailyTarget = perPersonBudget / Math.max(1, days);

  const scored = DESTINATIONS.map((d) => {
    let score = d.offbeat ? 3 : 1;
    const matched = interests.filter((i) => d.tags.includes(i as never));
    score += matched.length * 3;
    // budget fit: remote homestay villages suit tighter budgets
    const estDaily = stayPerPerson(d, 'Standard') + 600;
    score += estDaily <= dailyTarget ? 2 : estDaily <= dailyTarget * 1.3 ? 1 : -2;
    return { d, score, matched };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored;
}

export function generateTripPlan(args: GenerateArgs): TripPlan {
  const { start, destinationIds, days, travellers, budget, transport, interests, startDate, endDate } = args;
  const style: 'Budget' | 'Standard' | 'Premium' = budget / Math.max(1, travellers * days) > 2800 ? 'Premium' : budget / Math.max(1, travellers * days) > 1600 ? 'Standard' : 'Budget';

  // Pick destinations: user-chosen first, then interest-matched recommendations to fill days
  const picked = destinationIds.map((id) => getDestination(id)).filter((d): d is Destination => Boolean(d));
  const remainingDays = Math.max(1, days - picked.length);
  const extra = recommendDestinations(interests, budget, days, travellers)
    .filter((r) => !picked.some((p) => p.id === r.d.id))
    .slice(0, remainingDays)
    .map((r) => r.d);

  const stops = [...picked, ...extra].slice(0, Math.max(1, Math.min(days, 6)));

  const itinerary: ItineraryDay[] = [];
  let prev: Destination | null = null;
  for (let i = 0; i < days; i++) {
    const dest = stops[i] ?? stops[stops.length - 1];
    itinerary.push(dayPlan(i + 1, dest, prev, start, travellers, style, transport));
    prev = dest;
  }

  const total = itinerary.reduce((s, d) => s + d.dailyCost, 0);

  return {
    id: `trip-${Date.now()}`,
    name: `${start} → ${stops[0]?.name ?? 'North Bengal'} (${days}D)`,
    createdAt: Date.now(),
    start,
    destination: stops.map((d) => d.name).join(', '),
    startDate,
    endDate,
    travellers,
    days,
    budget,
    transport,
    interests,
    engine: args.engine ?? 'rules',
    itinerary,
    totals: {
      total,
      perPerson: Math.round(total / Math.max(1, travellers)),
      perDay: Math.round(total / Math.max(1, days)),
    },
    destinationIds: stops.map((d) => d.id),
  };
}

export const BUDGET_STYLES = ['Budget', 'Standard', 'Premium'] as const;
export type BudgetStyle = (typeof BUDGET_STYLES)[number];

/** Sample per-person-per-day rates, clearly labelled as estimates in the UI. */
export const STYLE_RATES: Record<BudgetStyle, Record<string, number>> = {
  Budget: { Transportation: 250, Fuel: 120, Accommodation: 900, Food: 400, Sightseeing: 80, Activities: 100, Shopping: 60, Miscellaneous: 90 },
  Standard: { Transportation: 500, Fuel: 250, Accommodation: 1800, Food: 700, Sightseeing: 150, Activities: 250, Shopping: 150, Miscellaneous: 200 },
  Premium: { Transportation: 1100, Fuel: 500, Accommodation: 3500, Food: 1100, Sightseeing: 300, Activities: 600, Shopping: 400, Miscellaneous: 500 },
};

export const BUDGET_CATEGORIES = Object.keys(STYLE_RATES.Budget);
