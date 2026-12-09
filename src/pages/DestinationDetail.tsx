import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, Heart, MapPin, Mountain, Plane, TrainFront, Car, CalendarDays, Sun,
  UtensilsCrossed, BedDouble, Lightbulb, Camera, Star, TreePine, Wallet, Navigation,
  AlertTriangle,
} from 'lucide-react';
import { getDestination } from '../data/engine';
import { type WeatherTheme } from '../lib/weather';
import { NBMap } from '../components/NBMap';
import { WeatherReactiveCard } from '../components/WeatherReactiveCard';
import { isFavorite, toggleFavorite } from '../lib/storage';
import type { NearbyPlace } from '../data/types';

const NEAR_ICONS: Record<NearbyPlace['type'], typeof UtensilsCrossed> = {
  Restaurant: UtensilsCrossed,
  Cafe: Camera,
  Hotel: BedDouble,
  Homestay: BedDouble,
  Hospital: Star,
  Pharmacy: Star,
  ATM: Star,
  'Fuel Station': Star,
  Attraction: Star,
};

export function DestinationDetail() {
  const { id } = useParams<{ id: string }>();
  const d = getDestination(id ?? '');
  const [imgError, setImgError] = useState(false);
  const [fav, setFav] = useState(() => (d ? isFavorite(d.id) : false));
  const [heroTheme, setHeroTheme] = useState<WeatherTheme>('cloudy');

  if (!d) {
    return (
      <div className="section-pad flex min-h-screen flex-col items-center justify-center pt-24 text-center">
        <MapPin className="h-12 w-12 text-sage-400" />
        <h1 className="mt-4 font-display text-3xl font-bold">Destination not found</h1>
        <p className="mt-2 text-charcoal/60">The page you're looking for doesn't exist in our database.</p>
        <Link to="/explore" className="btn-primary mt-6">Back to Explore</Link>
      </div>
    );
  }

  const onFav = () => {
    const { isFav } = toggleFavorite({ id: d.id, name: d.name, district: d.district, image: d.image, addedAt: Date.now() });
    setFav(isFav);
  };

  const heroWeatherOverlay =
    heroTheme === 'sunny'
      ? 'from-charcoal/80 via-amber-900/20 to-amber-500/15'
      : heroTheme === 'foggy'
        ? 'from-charcoal/80 via-slate-500/35 to-white/25'
        : heroTheme === 'rainy'
          ? 'from-charcoal/90 via-slate-900/50 to-mountain-600/30'
          : 'from-charcoal/85 via-charcoal/30 to-charcoal/40';

  return (
    <div className="min-h-screen pb-20">
      {/* Cover */}
      <div className="relative h-[55vh] min-h-[380px] overflow-hidden">
        {imgError ? (
          <div className="h-full w-full bg-gradient-to-br from-forest-600 to-mountain-500" />
        ) : (
          <img src={d.image} alt={d.name} onError={() => setImgError(true)} className="h-full w-full object-cover" />
        )}
        <div className={`absolute inset-0 bg-gradient-to-t transition-all duration-700 ${heroWeatherOverlay}`} />
        <div className="section-pad absolute bottom-0 left-0 right-0 pb-8">
          <Link to="/explore" className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-bold text-white backdrop-blur transition hover:bg-white/25">
            <ArrowLeft className="h-3.5 w-3.5" /> All destinations
          </Link>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-sage-300 px-3 py-1 text-[11px] font-bold text-forest-800">{d.category}</span>
                {d.offbeat && <span className="rounded-full bg-forest-600 px-3 py-1 text-[11px] font-bold text-white">Hidden Gem</span>}
              </div>
              <h1 className="mt-3 font-display text-4xl font-bold text-white sm:text-6xl">{d.name}</h1>
              <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-white/85">
                <MapPin className="h-4 w-4" /> {d.district} · {d.area} · {d.altitude}
              </p>
            </div>
            <button onClick={onFav} className={`btn-secondary ${fav ? '!bg-rose-500 !text-white !border-rose-500' : ''}`}>
              <Heart className={`h-4 w-4 ${fav ? 'fill-current' : ''}`} /> {fav ? 'Saved' : 'Add to Favourites'}
            </button>
          </div>
        </div>
      </div>

      <div className="section-pad mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
        {/* Main column */}
        <div className="space-y-10">
          <section>
            <h2 className="section-title">Overview</h2>
            <p className="mt-3 leading-relaxed text-charcoal/80">{d.description}</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="clay p-5">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-mountain-500"><Mountain className="h-4 w-4" /> Geography</p>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/75">{d.geography}</p>
              </div>
              <div className="clay p-5">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-mountain-500"><CalendarDays className="h-4 w-4" /> Quick facts</p>
                <ul className="mt-2 space-y-1.5 text-sm text-charcoal/75">
                  <li><strong>Best time:</strong> {d.bestTime}</li>
                  <li><strong>Recommended stay:</strong> {d.duration}</li>
                  <li><strong>Altitude:</strong> {d.altitude}</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="section-title">Getting There</h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              {[
                { icon: Plane, label: 'Nearest airport', val: d.access.airport },
                { icon: TrainFront, label: 'Nearest railway', val: d.access.railway },
                { icon: Car, label: 'By road', val: d.access.road },
              ].map(({ icon: Icon, label, val }) => (
                <div key={label} className="clay p-5">
                  <Icon className="h-5 w-5 text-forest-600" />
                  <p className="mt-3 text-xs font-bold uppercase tracking-wide text-mountain-500">{label}</p>
                  <p className="mt-1 text-sm leading-relaxed text-charcoal/75">{val}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="section-title">Seasonal Guide</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {d.seasons.map((s) => (
                <div key={s.season} className="flex items-start gap-3 rounded-2xl bg-forest-50 p-4">
                  <Sun className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" />
                  <div>
                    <p className="text-sm font-bold text-charcoal">{s.season}</p>
                    <p className="text-sm text-charcoal/70">{s.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="section-title">Nearby Attractions</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {d.attractions.map((a) => (
                <div key={a.name} className="clay flex items-start gap-3 p-4">
                  <TreePine className="mt-0.5 h-5 w-5 shrink-0 text-forest-500" />
                  <div>
                    <p className="font-semibold text-charcoal">{a.name}</p>
                    <p className="text-sm text-charcoal/65">{a.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-6 sm:grid-cols-2">
            <div>
              <h2 className="section-title">Stay Options</h2>
              <div className="mt-3 space-y-3">
                {d.stay.map((s) => (
                  <div key={s.type} className="flex items-start gap-3 rounded-2xl border border-forest-100 p-4">
                    <BedDouble className="mt-0.5 h-4 w-4 shrink-0 text-mountain-500" />
                    <div>
                      <p className="font-semibold text-charcoal">{s.type}</p>
                      <p className="text-sm text-charcoal/65">{s.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h2 className="section-title">Local Food & Experiences</h2>
              <div className="mt-3 space-y-2">
                {d.food.map((f) => (
                  <div key={f} className="flex items-center gap-3 rounded-2xl bg-cream-dark/70 p-3.5">
                    <UtensilsCrossed className="h-4 w-4 shrink-0 text-forest-600" />
                    <p className="text-sm text-charcoal/80">{f}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section>
            <h2 className="section-title">Estimated Travel Expenses</h2>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-charcoal/55">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-500" /> Clearly labelled sample estimates — not verified live prices.
            </p>
            <div className="mt-3 overflow-hidden rounded-2xl border border-forest-100">
              {d.expenses.map((e, i) => (
                <div key={e.item} className={`flex items-center justify-between px-5 py-3.5 ${i % 2 ? 'bg-forest-50/60' : 'bg-white'}`}>
                  <span className="text-sm text-charcoal/75">{e.item}</span>
                  <span className="text-sm font-bold text-forest-700">{e.estimate}</span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="section-title">Nearby Places & Facilities</h2>
            <p className="mt-1 text-xs text-charcoal/55">
              Verified where possible; otherwise sample listings — confirm locally on the ground.
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {d.nearby.map((n) => {
                const Icon = NEAR_ICONS[n.type];
                return (
                  <div key={n.name} className="flex items-start gap-3 rounded-2xl border border-forest-100 p-4">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-mountain-500" />
                    <div>
                      <p className="text-sm font-semibold text-charcoal">
                        {n.name} <span className="sample-tag ml-1">{n.type}</span>
                      </p>
                      <p className="text-sm text-charcoal/65">{n.note}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          {/* Weather-Reactive Card */}
          <WeatherReactiveCard
            lat={d.lat}
            lng={d.lng}
            locationName={`${d.name} · ${d.altitude}`}
            onThemeChange={(theme) => setHeroTheme(theme)}
          />

          {/* Map */}
          <div className="clay overflow-hidden">
            <div className="p-5 pb-0">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-mountain-500">
                <Navigation className="h-4 w-4" /> Map location
              </p>
            </div>
            <NBMap className="mt-3 h-64 !rounded-none" points={[{ id: d.id, name: d.name, lat: d.lat, lng: d.lng }]} fitAll={false} zoom={10} />
            <div className="p-5">
              <p className="text-xs text-charcoal/55">Coordinates: {d.lat.toFixed(4)}, {d.lng.toFixed(4)} · OpenStreetMap</p>
            </div>
          </div>

          {/* Tips */}
          <div className="clay p-6">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-mountain-500">
              <Lightbulb className="h-4 w-4 text-amber-500" /> Travel tips
            </p>
            <ul className="mt-3 space-y-2.5">
              {d.tips.map((t) => (
                <li key={t} className="flex items-start gap-2.5 text-sm leading-relaxed text-charcoal/75">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sage-400" /> {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Budget nudge */}
          <Link to="/planner" state={{ destinationIds: [d.id] }} className="clay flex items-center gap-4 p-5 transition hover:-translate-y-1 hover:shadow-glass">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-forest-600 text-white">
              <Wallet className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display font-bold text-charcoal">Plan a trip here</p>
              <p className="text-sm text-charcoal/60">Get a day-wise itinerary with sample budgets</p>
            </div>
          </Link>
        </aside>
      </div>
    </div>
  );
}
