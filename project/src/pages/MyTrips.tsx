import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart, Trash2, Download, CalendarRange, Users, Wallet, MapPin, Compass, ImageOff,
  ChevronDown, ChevronUp, Info,
} from 'lucide-react';
import { deleteTrip, getFavorites, getTrips } from '../lib/storage';
import type { Favorite, SavedTrip } from '../data/types';
import { downloadTextFile, tripToText } from '../lib/download';

export function MyTrips() {
  const [trips, setTrips] = useState<SavedTrip[]>(() => getTrips());
  const [favs, setFavs] = useState<Favorite[]>(() => getFavorites());
  const [expanded, setExpanded] = useState<string | null>(null);

  const removeTrip = (id: string) => setTrips(deleteTrip(id));
  const removeFav = (id: string) => {
    const favsNow = getFavorites().filter((f) => f.id !== id);
    setFavs(favsNow);
    localStorage.setItem('nb_favs_v1', JSON.stringify(favsNow));
  };

  const exportTrip = (t: SavedTrip) =>
    downloadTextFile(
      `${t.name.replace(/[^\w]+/g, '_')}.txt`,
      tripToText({
        name: t.name,
        start: t.start,
        destination: t.destination,
        startDate: t.startDate,
        endDate: t.startDate,
        travellers: t.travellers,
        transport: t.transport,
        itinerary: t.itinerary,
        totals: { total: t.totalBudget, perPerson: t.perPerson, perDay: Math.round(t.totalBudget / Math.max(1, t.days)) },
      }),
    );

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="section-pad">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-mountain-500">My Trips</p>
          <h1 className="mt-2 font-display text-4xl font-bold text-charcoal sm:text-5xl">Your travel plans, all in one place</h1>
          <p className="mt-3 text-charcoal/65">
            Saved itineraries and favourite destinations live in this browser — they'll still be here next time you
            visit from the same device.
          </p>
        </div>

        {/* Saved itineraries */}
        <section className="mb-14">
          <h2 className="mb-5 flex items-center gap-2 font-display text-2xl font-bold text-charcoal">
            <CalendarRange className="h-6 w-6 text-forest-600" /> Saved itineraries
            <span className="rounded-full bg-forest-100 px-2.5 py-0.5 text-sm font-bold text-forest-700">{trips.length}</span>
          </h2>

          {trips.length === 0 ? (
            <div className="clay mx-auto max-w-lg p-10 text-center">
              <Compass className="mx-auto h-10 w-10 text-sage-400" />
              <h3 className="mt-4 font-display text-xl font-bold text-charcoal">No saved trips yet</h3>
              <p className="mt-2 text-sm text-charcoal/60">
                Build an itinerary in the Trip Planner and hit <strong>Save to My Trips</strong> — it will show up here.
              </p>
              <Link to="/planner" className="btn-primary mt-6">Open Trip Planner</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {trips.map((t) => (
                <div key={t.id} className="clay overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-4 p-6">
                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-bold text-charcoal">{t.name}</h3>
                      <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-charcoal/60">
                        <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-forest-600" /> {t.destination}</span>
                        <span className="flex items-center gap-1"><CalendarRange className="h-3.5 w-3.5 text-forest-600" /> {t.startDate} · {t.days}d</span>
                        <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5 text-forest-600" /> {t.travellers}</span>
                        <span className="flex items-center gap-1"><Wallet className="h-3.5 w-3.5 text-forest-600" /> ₹{t.totalBudget.toLocaleString('en-IN')} (sample)</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => setExpanded(expanded === t.id ? null : t.id)} className="btn-ghost border border-forest-100">
                        {expanded === t.id ? <><ChevronUp className="h-4 w-4" /> Hide</> : <><ChevronDown className="h-4 w-4" /> View plan</>}
                      </button>
                      <button onClick={() => exportTrip(t)} className="btn-ghost border border-forest-100"><Download className="h-4 w-4" /> Download</button>
                      <button
                        onClick={() => { if (window.confirm('Delete this saved trip?')) removeTrip(t.id); }}
                        aria-label="Delete trip"
                        className="grid h-9 w-9 place-items-center rounded-full text-charcoal/40 transition hover:bg-rose-50 hover:text-rose-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {expanded === t.id && (
                    <div className="space-y-4 border-t border-forest-50 bg-cream/50 p-6">
                      {t.itinerary.map((d) => (
                        <div key={d.day} className="rounded-2xl border border-forest-100 bg-white p-5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-display font-bold text-charcoal">Day {d.day} · {d.title}</p>
                            <p className="text-xs font-bold text-mountain-500">₹{d.dailyCost.toLocaleString('en-IN')}/person</p>
                          </div>
                          <dl className="mt-3 space-y-1.5 text-sm text-charcoal/75">
                            <div><dt className="inline font-semibold">Morning: </dt><dd className="inline">{d.morning}</dd></div>
                            <div><dt className="inline font-semibold">Afternoon: </dt><dd className="inline">{d.afternoon}</dd></div>
                            <div><dt className="inline font-semibold">Evening: </dt><dd className="inline">{d.evening}</dd></div>
                            <div className="pt-1 text-xs text-charcoal/55">Stay: {d.stay} · Food: {d.food}</div>
                          </dl>
                        </div>
                      ))}
                      <p className="flex items-start gap-2 text-xs text-charcoal/55">
                        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Generated {new Date(t.createdAt).toLocaleDateString('en-IN')} — all costs are sample estimates.
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Favourites */}
        <section>
          <h2 className="mb-5 flex items-center gap-2 font-display text-2xl font-bold text-charcoal">
            <Heart className="h-6 w-6 text-rose-500" /> Favourite destinations
            <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-sm font-bold text-rose-600">{favs.length}</span>
          </h2>

          {favs.length === 0 ? (
            <div className="clay mx-auto max-w-lg p-10 text-center">
              <Heart className="mx-auto h-10 w-10 text-sage-400" />
              <h3 className="mt-4 font-display text-xl font-bold text-charcoal">No favourites yet</h3>
              <p className="mt-2 text-sm text-charcoal/60">
                Tap the heart on any destination card to keep it here for later.
              </p>
              <Link to="/explore" className="btn-primary mt-6">Find favourites</Link>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {favs.map((f) => (
                <div key={f.id} className="clay overflow-hidden">
                  <div className="relative h-36">
                    <img
                      src={f.image}
                      alt={f.name}
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 grid place-items-center text-sage-400">
                      <ImageOff className="h-6 w-6 opacity-0" />
                    </div>
                    <button
                      onClick={() => removeFav(f.id)}
                      aria-label={`Remove ${f.name} from favourites`}
                      className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-rose-500 text-white shadow"
                    >
                      <Heart className="h-4 w-4 fill-current" />
                    </button>
                  </div>
                  <div className="p-4">
                    <p className="font-display font-bold text-charcoal">{f.name}</p>
                    <p className="text-xs text-mountain-500">{f.district}</p>
                    <Link to={`/destination/${f.id}`} className="btn-ghost mt-3 w-full !justify-center border border-forest-100">View details</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
