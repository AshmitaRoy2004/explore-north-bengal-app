import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart, Trash2, Download, CalendarRange, Users, Wallet, MapPin, Compass, ImageOff,
  ChevronDown, ChevronUp, Info, Printer, BookText, Sparkles, Check, Bus, Sun, Utensils,
} from 'lucide-react';
import { deleteTrip, getFavorites, getTrips, removeFavorite, updateTripNotes } from '../lib/storage';
import { DESTINATIONS } from '../data/destinations';
import type { Favorite, SavedTrip } from '../data/types';
import { downloadTextFile, tripToText } from '../lib/download';

function resolveCoverImage(trip: SavedTrip): string {
  const firstStop = trip.itinerary[0]?.base ?? trip.destination.split(',')[0]?.trim() ?? '';
  const match = DESTINATIONS.find(
    (d) => d.name.toLowerCase() === firstStop.toLowerCase() || trip.destination.toLowerCase().includes(d.name.toLowerCase()),
  );
  return match?.image ?? DESTINATIONS[0].image;
}

function resolveEndDate(trip: SavedTrip): string {
  if (trip.endDate) return trip.endDate;
  const ms = new Date(trip.startDate).getTime();
  if (Number.isNaN(ms)) return trip.startDate;
  return new Date(ms + Math.max(0, trip.days - 1) * 864e5).toISOString().slice(0, 10);
}

export function MyTrips() {
  const [trips, setTrips] = useState<SavedTrip[]>(() => getTrips());
  const [favs, setFavs] = useState<Favorite[]>(() => getFavorites());
  const [expanded, setExpanded] = useState<string | null>(() => getTrips()[0]?.id ?? null);
  const [printingId, setPrintingId] = useState<string | null>(null);
  const [savedNoteId, setSavedNoteId] = useState<string | null>(null);

  const removeTrip = (id: string) => setTrips(deleteTrip(id));
  const onRemoveFav = (id: string) => setFavs(removeFavorite(id));

  const onNotesChange = (id: string, notes: string) => {
    setTrips(updateTripNotes(id, notes));
    setSavedNoteId(id);
    window.setTimeout(() => {
      setSavedNoteId((curr) => (curr === id ? null : curr));
    }, 1500);
  };

  const exportTrip = (t: SavedTrip) =>
    downloadTextFile(
      `${t.name.replace(/[^\w]+/g, '_')}.txt`,
      tripToText({
        name: t.name,
        start: t.start,
        destination: t.destination,
        startDate: t.startDate,
        endDate: resolveEndDate(t),
        travellers: t.travellers,
        transport: t.transport,
        notes: t.notes,
        itinerary: t.itinerary,
        totals: {
          total: t.totalBudget,
          perPerson: t.perPerson,
          perDay: Math.round(t.totalBudget / Math.max(1, t.days)),
        },
      }),
    );

  const printJournal = (t: SavedTrip) => {
    setExpanded(t.id);
    setPrintingId(t.id);
    window.setTimeout(() => {
      window.print();
      setPrintingId(null);
    }, 120);
  };

  const totalSavedDays = useMemo(() => trips.reduce((sum, t) => sum + t.days, 0), [trips]);

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="section-pad">
        <div className="no-print mb-10 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-mountain-500">Digital Travel Journal</p>
            <h1 className="mt-2 font-display text-4xl font-bold text-charcoal sm:text-5xl">
              Your North Bengal journeys, kept in one journal
            </h1>
            <p className="mt-3 text-charcoal/65">
              Saved itineraries, personal field notes and favourite destinations live safely in this browser — export
              them as text or print a clean travel booklet anytime.
            </p>
          </div>

          {trips.length > 0 && (
            <div className="glass flex items-center gap-5 rounded-3xl px-5 py-3.5 text-xs font-bold text-charcoal">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-mountain-500">Trips</p>
                <p className="font-display text-xl text-forest-700">{trips.length}</p>
              </div>
              <div className="h-8 w-px bg-forest-100" />
              <div>
                <p className="text-[10px] uppercase tracking-wider text-mountain-500">Days planned</p>
                <p className="font-display text-xl text-forest-700">{totalSavedDays}</p>
              </div>
              <div className="h-8 w-px bg-forest-100" />
              <div>
                <p className="text-[10px] uppercase tracking-wider text-mountain-500">Favourites</p>
                <p className="font-display text-xl text-rose-500">{favs.length}</p>
              </div>
            </div>
          )}
        </div>

        {/* Saved itineraries as visual journal cards */}
        <section className="mb-16">
          <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-charcoal">
              <BookText className="h-6 w-6 text-forest-600" /> Saved Travel Journals
              <span className="rounded-full bg-forest-100 px-2.5 py-0.5 text-sm font-bold text-forest-700">
                {trips.length}
              </span>
            </h2>
            <Link to="/planner" className="btn-secondary !py-2 text-xs">
              <Sparkles className="h-3.5 w-3.5" /> Plan another trip
            </Link>
          </div>

          {trips.length === 0 ? (
            <div className="clay mx-auto max-w-lg p-10 text-center">
              <Compass className="mx-auto h-10 w-10 text-sage-400" />
              <h3 className="mt-4 font-display text-xl font-bold text-charcoal">Your travel journal is empty</h3>
              <p className="mt-2 text-sm text-charcoal/60">
                Build an itinerary in the Trip Planner and hit <strong>Save to My Trips</strong> — it will appear here
                as a visual journal card with notes and print export.
              </p>
              <Link to="/planner" className="btn-primary mt-6">Open Trip Planner</Link>
            </div>
          ) : (
            <div className="space-y-6">
              {trips.map((t) => {
                const cover = resolveCoverImage(t);
                const endDate = resolveEndDate(t);
                const isOpen = expanded === t.id;
                const hideOnPrint = printingId !== null && printingId !== t.id;

                return (
                  <article
                    key={t.id}
                    className={`clay overflow-hidden transition-shadow hover:shadow-glass ${hideOnPrint ? 'print:hidden' : ''}`}
                  >
                    <div className="grid md:grid-cols-[260px_1fr]">
                      {/* Journal Visual Cover */}
                      <div className="relative min-h-[200px] overflow-hidden bg-forest-800">
                        <img src={cover} alt={t.destination} className="h-full w-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/25 to-transparent" />
                        <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
                          <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold text-forest-800 backdrop-blur">
                            {t.days} Day{t.days > 1 ? 's' : ''}
                          </span>
                          {t.persona && (
                            <span className="rounded-full bg-sage-300 px-2.5 py-0.5 text-[10px] font-bold text-forest-900">
                              {t.persona}
                            </span>
                          )}
                        </div>
                        <div className="absolute bottom-4 left-4 right-4 text-white">
                          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-sage-200">
                            {t.start} →
                          </p>
                          <h3 className="mt-0.5 font-display text-xl font-bold leading-snug">{t.name}</h3>
                        </div>
                      </div>

                      {/* Journal Metadata + Actions */}
                      <div className="flex flex-col justify-between p-6">
                        <div>
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                              <p className="flex items-center gap-1.5 text-sm font-bold text-forest-700">
                                <MapPin className="h-4 w-4 shrink-0" /> {t.destination}
                              </p>
                              <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-xs font-semibold text-charcoal/65">
                                <span className="flex items-center gap-1.5">
                                  <CalendarRange className="h-3.5 w-3.5 text-mountain-500" /> {t.startDate} to {endDate}
                                </span>
                                <span className="flex items-center gap-1.5">
                                  <Users className="h-3.5 w-3.5 text-mountain-500" /> {t.travellers} traveller{t.travellers > 1 ? 's' : ''}
                                </span>
                                <span className="flex items-center gap-1.5">
                                  <Bus className="h-3.5 w-3.5 text-mountain-500" /> {t.transport}
                                </span>
                              </div>
                            </div>

                            <div className="rounded-2xl bg-forest-50 px-4 py-2.5 text-right">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-mountain-500">
                                Est. Total (sample)
                              </p>
                              <p className="font-display text-xl font-bold text-forest-700">
                                ₹{t.totalBudget.toLocaleString('en-IN')}
                              </p>
                              <p className="text-[11px] text-charcoal/55">
                                ₹{t.perPerson.toLocaleString('en-IN')} / person
                              </p>
                            </div>
                          </div>

                          {/* Personal Journal Notes */}
                          <div className="mt-4 rounded-2xl border border-forest-100 bg-cream/55 p-3.5">
                            <div className="mb-1.5 flex items-center justify-between">
                              <label
                                htmlFor={`notes-${t.id}`}
                                className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-mountain-500"
                              >
                                <BookText className="h-3.5 w-3.5 text-forest-600" /> Personal Journal Notes
                              </label>
                              {savedNoteId === t.id && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-forest-600">
                                  <Check className="h-3 w-3" /> Saved
                                </span>
                              )}
                            </div>
                            <textarea
                              id={`notes-${t.id}`}
                              value={t.notes ?? ''}
                              onChange={(e) => onNotesChange(t.id, e.target.value)}
                              placeholder="Jot down homestay contacts, packing reminders, sunrise timings or memories…"
                              rows={2}
                              className="w-full resize-y rounded-xl border border-forest-100/80 bg-white/85 px-3 py-2 text-xs text-charcoal placeholder:text-charcoal/40 focus:outline-none focus:ring-2 focus:ring-sage-300"
                            />
                          </div>
                        </div>

                        <div className="no-print mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-forest-50 pt-4">
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => setExpanded(isOpen ? null : t.id)}
                              className="btn-primary !py-2 !px-4 text-xs"
                            >
                              {isOpen ? (
                                <>
                                  <ChevronUp className="h-3.5 w-3.5" /> Hide Day Plan
                                </>
                              ) : (
                                <>
                                  <ChevronDown className="h-3.5 w-3.5" /> Open Day Plan
                                </>
                              )}
                            </button>
                            <button onClick={() => exportTrip(t)} className="btn-secondary !py-2 !px-4 text-xs">
                              <Download className="h-3.5 w-3.5" /> Download .txt
                            </button>
                            <button onClick={() => printJournal(t)} className="btn-secondary !py-2 !px-4 text-xs">
                              <Printer className="h-3.5 w-3.5" /> Print / PDF
                            </button>
                          </div>

                          <button
                            onClick={() => {
                              if (window.confirm('Delete this saved trip from your journal?')) removeTrip(t.id);
                            }}
                            aria-label="Delete trip"
                            className="grid h-9 w-9 place-items-center rounded-full text-charcoal/45 transition hover:bg-rose-50 hover:text-rose-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Expanded Day-by-Day Journal Pages */}
                    {isOpen && (
                      <div className="space-y-4 border-t border-forest-100 bg-cream/50 p-6">
                        <div className="grid gap-4 md:grid-cols-2">
                          {t.itinerary.map((d) => (
                            <div key={d.day} className="rounded-3xl border border-forest-100 bg-white p-5 shadow-clay-sm">
                              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-forest-50 pb-3">
                                <div>
                                  <span className="rounded-full bg-forest-600 px-2.5 py-0.5 text-[10px] font-bold text-white">
                                    Day {d.day}
                                  </span>
                                  <p className="mt-1 font-display text-base font-bold text-charcoal">{d.title}</p>
                                </div>
                                <span className="inline-flex items-center gap-1 rounded-full bg-forest-50 px-3 py-1 text-xs font-bold text-forest-700">
                                  <Wallet className="h-3 w-3" /> ₹{d.dailyCost.toLocaleString('en-IN')}/person
                                </span>
                              </div>
                              <dl className="mt-3 space-y-2 text-xs leading-relaxed text-charcoal/80">
                                <div className="flex gap-2">
                                  <dt className="shrink-0 font-bold text-amber-700">
                                    <Sun className="mr-1 inline h-3.5 w-3.5" />Morning:
                                  </dt>
                                  <dd>{d.morning}</dd>
                                </div>
                                <div className="flex gap-2">
                                  <dt className="shrink-0 font-bold text-forest-700">
                                    <Sparkles className="mr-1 inline h-3.5 w-3.5" />Afternoon:
                                  </dt>
                                  <dd>{d.afternoon}</dd>
                                </div>
                                <div className="flex gap-2">
                                  <dt className="shrink-0 font-bold text-mountain-600">
                                    <Utensils className="mr-1 inline h-3.5 w-3.5" />Evening:
                                  </dt>
                                  <dd>{d.evening}</dd>
                                </div>
                                <div className="border-t border-forest-50 pt-2 text-[11px] text-charcoal/60">
                                  <strong>Stay:</strong> {d.stay} · <strong>Food:</strong> {d.food}
                                </div>
                              </dl>
                            </div>
                          ))}
                        </div>
                        <p className="flex items-start gap-2 text-xs text-charcoal/55">
                          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Saved {new Date(t.createdAt).toLocaleDateString('en-IN')} — all costs are sample estimates, not live prices.
                        </p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Favourites */}
        <section className="no-print">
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
                <div key={f.id} className="clay tilt-card overflow-hidden">
                  <div className="relative h-36">
                    <img
                      src={f.image}
                      alt={f.name}
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      className="h-full w-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 grid place-items-center text-sage-400">
                      <ImageOff className="h-6 w-6 opacity-0" />
                    </div>
                    <button
                      onClick={() => onRemoveFav(f.id)}
                      aria-label={`Remove ${f.name} from favourites`}
                      className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-rose-500 text-white shadow transition hover:scale-110"
                    >
                      <Heart className="h-4 w-4 fill-current" />
                    </button>
                  </div>
                  <div className="p-4">
                    <p className="font-display font-bold text-charcoal">{f.name}</p>
                    <p className="text-xs text-mountain-500">{f.district}</p>
                    <Link to={`/destination/${f.id}`} className="btn-ghost mt-3 w-full !justify-center border border-forest-100">
                      View details
                    </Link>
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
