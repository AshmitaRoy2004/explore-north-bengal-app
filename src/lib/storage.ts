import type { Favorite, SavedTrip } from '../data/types';

const TRIPS_KEY = 'nb_trips_v1';
const FAVS_KEY = 'nb_favs_v1';

function read<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function write<T>(key: string, value: T[]) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or unavailable — fail silently
  }
}

export const getTrips = () => read<SavedTrip>(TRIPS_KEY);
export const saveTrip = (trip: SavedTrip) => {
  const trips = getTrips();
  const idx = trips.findIndex((t) => t.id === trip.id);
  if (idx >= 0) trips[idx] = trip;
  else trips.unshift(trip);
  write(TRIPS_KEY, trips);
  return trips;
};
export const deleteTrip = (id: string) => {
  const trips = getTrips().filter((t) => t.id !== id);
  write(TRIPS_KEY, trips);
  return trips;
};
export const updateTripNotes = (id: string, notes: string) => {
  const trips = getTrips().map((t) => (t.id === id ? { ...t, notes } : t));
  write(TRIPS_KEY, trips);
  return trips;
};
export const updateTripTitle = (id: string, name: string) => {
  const trips = getTrips().map((t) => (t.id === id ? { ...t, name } : t));
  write(TRIPS_KEY, trips);
  return trips;
};

export const getFavorites = () => read<Favorite>(FAVS_KEY);
export const toggleFavorite = (fav: Favorite) => {
  const favs = getFavorites();
  const exists = favs.some((f) => f.id === fav.id);
  const next = exists ? favs.filter((f) => f.id !== fav.id) : [fav, ...favs];
  write(FAVS_KEY, next);
  return { list: next, isFav: !exists };
};
export const removeFavorite = (id: string) => {
  const next = getFavorites().filter((f) => f.id !== id);
  write(FAVS_KEY, next);
  return next;
};
export const isFavorite = (id: string) => getFavorites().some((f) => f.id === id);
