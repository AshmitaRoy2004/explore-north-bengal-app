import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Sparkles, RefreshCw, Download, Save, Check, MapPin, Users, CalendarRange, Wallet,
  Bus, Sun, Utensils, BedDouble, ArrowRight, Info, Mountain, Clock, Printer, Pencil, Compass,
} from 'lucide-react';
import { DESTINATIONS } from '../data/destinations';
import { generateTripPlan } from '../data/engine';
import type { TripPlan } from '../data/types';
import { saveTrip } from '../lib/storage';
import { downloadTextFile, tripToText } from '../lib/download';

const TRANSPORTS = ['Shared Jeep', 'Private Car/Taxi', 'Bus', 'Bike/Scooter', 'Train + Taxi'];
const INTEREST_OPTIONS = [
  'Mountains',
  'Tea Gardens',
  'Forests',
  'Wildlife',
  'Rivers',
  'Waterfalls',
  'Trekking',
  'Photography',
  'Peaceful Getaways',
  'Adventure',
];

interface LocationState {
  start?: string;
  destinationIds?: string[];
  interests?: string[];
  days?: number;
  travellers?: number;
  budget?: number;
  transport?: string;
  persona?: string;
  autoGenerate?: boolean;
}

export function Planner() {
  const state = (useLocation().state ?? {}) as LocationState;
  const navigate = useNavigate();

  const initialDays = Math.max(1, Math.min(7, state.days ?? 3));
  const startDayMs = Date.now() + 7 * 864e5;
  const endDayMs = startDayMs + (initialDays - 1) * 864e5;

  const [form, setForm] = useState({
    start: state.start ?? 'Siliguri',
    destinationIds: state.destinationIds ?? ([] as string[]),
    startDate: new Date(startDayMs).toISOString().slice(0, 10),
    endDate: new Date(endDayMs).toISOString().slice(0, 10),
    travellers: state.travellers ?? 2,
    budget: state.budget ?? 25000,
    transport: state.transport ?? 'Private Car/Taxi',
    interests: state.interests?.length ? state.interests : (['Mountains', 'Peaceful Getaways'] as string[]),
  });
  const [plan, setPlan] = useState<TripPlan | null>(null);
  const [saved, setSaved] = useState(false);
  const [editDay, setEditDay] = useState<number | null>(null);

  const days = useMemo(() => {
    const diff = Math.round((new Date(form.endDate).getTime() - new Date(form.startDate).getTime()) / 864e5) + 1;
    return Math.max(1, Math.min(7, diff));
  }, [form.startDate, form.endDate]);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  const toggleDest = (id: string) =>
    setForm((f) => ({
      ...f,
      destinationIds: f.destinationIds.includes(id) ? f.destinationIds.filter((x) => x !== id) : [...f.destinationIds, id],
    }));

  const toggleInterest = (i: string) =>
    setForm((f) => ({ ...f, interests: f.interests.includes(i) ? f.interests.filter((x) => x !== i) : [...f.interests, i] }));

  const generate = (scroll = true) => {
    setSaved(false);
    const p = generateTripPlan({
      start: form.start,
      destinationIds: form.destinationIds,
      days,
      travellers: form.travellers,
      budget: form.budget,
      transport: form.transport,
      interests: form.interests,
      startDate: form.startDate,
      endDate: form.endDate,
      engine: 'rules',
    });
    setPlan(p);
    if (scroll) {
      setTimeout(() => document.getElementById('plan-result')?.scrollIntoView({ behavior: 'smooth' }), 80);
    }
  };

  useEffect(() => {
    if (state.autoGenerate) {
      generate(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSave = () => {
    if (!plan) return;
    saveTrip({
      id: plan.id,
      name: plan.name,
      destination: plan.destination,
      startDate: plan.startDate,
      endDate: plan.endDate,
      days: plan.days,
      travellers: plan.travellers,
      totalBudget: plan.totals.total,
      createdAt: plan.createdAt,
      itinerary: plan.itinerary,
      start: plan.start,
      transport: plan.transport,
      interests: plan.interests,
      perPerson: plan.totals.perPerson,
      persona: state.persona,
    });
    setSaved(true);
  };

  const updateDay = (dayIdx: number, field: 'morning' | 'afternoon' | 'evening', value: string) => {
    setPlan((p) => {
      if (!p) return p;
      const itinerary = p.itinerary.map((d, i) => (i === dayIdx ? { ...d, [field]: value } : d));
      return { ...p, itinerary };
    });
  };

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="section-pad">
        <div className="no-print mb-8 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-mountain-500">Trip Planner</p>
          <h1 className="mt-2 font-display text-4xl font-bold text-charcoal sm:text-5xl">Your itinerary, in seconds</h1>
          <p className="mt-3 text-charcoal/65">
            Pick what excites you — we'll build a visual day-by-day travel timeline with destination photos, stays, food
            breaks, drive times and sample costs.
          </p>
          {state.persona && (
            <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-forest-600 px-4 py-1.5 text-xs font-bold text-white shadow-clay-sm">
              <Sparkles className="h-3.5 w-3.5 text-sage-300" /> Pre-filled from quiz match: {state.persona}
            </p>
          )}
          <p className="mt-3 inline-flex items-start gap-2 rounded-2xl bg-mountain-100/70 p-3 text-xs leading-relaxed text-mountain-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            This planner runs on our built-in rules engine using the local destination database (no live AI service is
            connected). All costs are sample estimates.
          </p>
        </div>

        {/* FORM */}
        <div className="no-print glass rounded-4xl p-6 sm:p-8">
          <div className="grid gap-5 md:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-charcoal">
                <MapPin className="h-4 w-4 text-forest-600" /> Starting location
              </span>
              <input value={form.start} onChange={(e) => set('start', e.target.value)} className="input" placeholder="e.g. Siliguri" />
            </label>
            <label className="block">
              <span className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-charcoal">
                <Bus className="h-4 w-4 text-forest-600" /> Transportation preference
              </span>
              <select value={form.transport} onChange={(e) => set('transport', e.target.value)} className="input">
                {TRANSPORTS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-charcoal">
                <CalendarRange className="h-4 w-4 text-forest-600" /> Travel dates
              </span>
              <div className="flex items-center gap-2">
                <input type="date" value={form.startDate} onChange={(e) => set('startDate', e.target.value)} className="input" />
                <ArrowRight className="h-4 w-4 shrink-0 text-charcoal/40" />
                <input type="date" value={form.endDate} onChange={(e) => set('endDate', e.target.value)} className="input" />
              </div>
              <span className="mt-1 block text-xs text-charcoal/50">
                {days} day{days > 1 ? 's' : ''} of travel
              </span>
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-charcoal">
                  <Users className="h-4 w-4 text-forest-600" /> Travellers
                </span>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={form.travellers}
                  onChange={(e) => set('travellers', Math.max(1, Math.min(12, Number(e.target.value) || 1)))}
                  className="input"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-charcoal">
                  <Wallet className="h-4 w-4 text-forest-600" /> Budget (₹)
                </span>
                <input
                  type="number"
                  min={2000}
                  step={1000}
                  value={form.budget}
                  onChange={(e) => set('budget', Math.max(2000, Number(e.target.value) || 0))}
                  className="input"
                />
              </label>
            </div>
          </div>

          <div className="mt-6">
            <p className="mb-2 text-sm font-bold text-charcoal">
              Must-visit destinations <span className="font-normal text-charcoal/50">(optional — we'll fill the rest)</span>
            </p>
            <div className="thin-scroll flex max-h-32 flex-wrap gap-2 overflow-y-auto rounded-2xl border border-forest-100 bg-white/70 p-3">
              {DESTINATIONS.map((d) => (
                <button
                  key={d.id}
                  onClick={() => toggleDest(d.id)}
                  className={`chip ${form.destinationIds.includes(d.id) ? 'chip-active' : 'chip-idle'}`}
                >
                  {d.name}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <p className="mb-2 text-sm font-bold text-charcoal">Travel interests</p>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((i) => (
                <button
                  key={i}
                  onClick={() => toggleInterest(i)}
                  className={`chip ${form.interests.includes(i) ? 'chip-active' : 'chip-idle'}`}
                >
                  {i}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button onClick={() => generate(true)} className="btn-primary">
              <Sparkles className="h-4 w-4" /> Generate itinerary
            </button>
          </div>
        </div>

        {/* IMMERSIVE RESULT TIMELINE */}
        {plan && (
          <div id="plan-result" className="mt-12 scroll-mt-24">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-mountain-500">
                  Visual Travel Timeline · Rules-Based Engine
                </p>
                <h2 className="mt-1 font-display text-3xl font-bold text-charcoal">{plan.name}</h2>
                <p className="mt-1 text-xs font-semibold text-charcoal/60">
                  {plan.startDate} to {plan.endDate} · {plan.travellers} traveller{plan.travellers > 1 ? 's' : ''} · {plan.transport}
                </p>
              </div>
              <div className="no-print flex flex-wrap gap-2">
                <button onClick={() => generate(false)} className="btn-secondary !py-2.5 text-sm">
                  <RefreshCw className="h-4 w-4" /> Regenerate
                </button>
                <button
                  onClick={() => downloadTextFile(`${plan.name.replace(/[^\w]+/g, '_')}.txt`, tripToText(plan))}
                  className="btn-secondary !py-2.5 text-sm"
                >
                  <Download className="h-4 w-4" /> Download
                </button>
                <button onClick={() => window.print()} className="btn-secondary !py-2.5 text-sm">
                  <Printer className="h-4 w-4" /> Print
                </button>
                <button onClick={onSave} className="btn-primary !py-2.5 text-sm">
                  {saved ? (
                    <>
                      <Check className="h-4 w-4" /> Saved to Journal
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" /> Save to My Trips
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Summary KPI Cards */}
            <div className="mb-6 grid gap-4 sm:grid-cols-3">
              {[
                { label: 'Estimated total', val: `₹${plan.totals.total.toLocaleString('en-IN')}`, note: 'sample, all travellers' },
                { label: 'Per person', val: `₹${plan.totals.perPerson.toLocaleString('en-IN')}`, note: `vs your budget ₹${plan.budget.toLocaleString('en-IN')}` },
                { label: 'Per day', val: `₹${plan.totals.perDay.toLocaleString('en-IN')}`, note: `${plan.days} days` },
              ].map((s) => (
                <div key={s.label} className="clay p-5">
                  <p className="text-xs font-bold uppercase tracking-wide text-mountain-500">{s.label}</p>
                  <p className="mt-1 font-display text-2xl font-bold text-forest-700">{s.val}</p>
                  <p className="text-xs text-charcoal/50">{s.note}</p>
                </div>
              ))}
            </div>

            {plan.totals.total > plan.budget && (
              <p className="mb-6 rounded-2xl bg-amber-50 p-4 text-sm font-semibold text-amber-700">
                This plan is about ₹{(plan.totals.total - plan.budget).toLocaleString('en-IN')} over your budget. Try a
                shorter trip, fewer stops, or shared-jeep transport.
              </p>
            )}

            {/* Route Ribbon */}
            <div className="clay mb-8 p-6">
              <p className="flex items-center gap-2 text-sm font-bold text-charcoal">
                <MapPin className="h-4 w-4 text-forest-600" /> Journey Sequence
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-mountain-100 px-4 py-1.5 text-xs font-bold text-mountain-600">{plan.start}</span>
                {plan.itinerary.map((d, i) => {
                  const seq = plan.itinerary.slice(0, i + 1).filter((x, _, arr) => x.base === arr[i].base).length;
                  const isRepeat = i > 0 && plan.itinerary.slice(0, i).some((x) => x.base === d.base);
                  return isRepeat ? null : (
                    <span key={d.day} className="flex items-center gap-2">
                      <span className="text-charcoal/30">→</span>
                      <span className="rounded-full bg-forest-600 px-4 py-1.5 text-xs font-bold text-white">
                        {seq}. {d.base}
                      </span>
                    </span>
                  );
                })}
              </div>
              <p className="mt-3 text-xs text-charcoal/55">
                Each day below shows destination photography, drive time, stay, meal rhythm and sample per-person costs.
              </p>
            </div>

            {/* VISUAL DAY-BY-DAY TIMELINE */}
            <div className="relative space-y-8 md:pl-12">
              {/* Vertical Timeline Spine */}
              <div
                className="pointer-events-none absolute left-5 top-4 bottom-4 hidden w-0.5 bg-gradient-to-b from-forest-600 via-sage-400 to-mountain-400 md:block"
                aria-hidden="true"
              />

              {plan.itinerary.map((day, idx) => {
                const destObj = DESTINATIONS.find((x) => x.name === day.base);
                const dayDate = new Date(new Date(plan.startDate).getTime() + idx * 864e5).toLocaleDateString('en-IN', {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short',
                });

                return (
                  <div key={day.day} className="relative">
                    {/* Timeline Node Badge */}
                    <div className="absolute -left-12 top-6 hidden h-10 w-10 place-items-center rounded-full border-4 border-cream bg-forest-600 text-xs font-bold text-white shadow-clay-sm md:grid">
                      D{day.day}
                    </div>

                    <article className="clay overflow-hidden transition-shadow hover:shadow-glass">
                      {/* Destination Visual Header */}
                      <div className="grid lg:grid-cols-[290px_1fr]">
                        <div className="relative min-h-[210px] overflow-hidden bg-forest-800">
                          {destObj ? (
                            <img
                              src={destObj.image}
                              alt={destObj.name}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="h-full w-full bg-gradient-to-br from-forest-600 to-mountain-500" />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/25 to-transparent" />
                          <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                            <span className="rounded-full bg-sage-300 px-3 py-1 text-[11px] font-bold text-forest-900">
                              Day {day.day} · {dayDate}
                            </span>
                          </div>
                          <div className="absolute bottom-4 left-4 right-4 text-white">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-sage-200">
                              {destObj ? `${destObj.district} · ${destObj.altitude}` : day.base}
                            </p>
                            <h3 className="mt-0.5 font-display text-xl font-bold leading-snug">{day.title}</h3>
                            {destObj && (
                              <Link
                                to={`/destination/${destObj.id}`}
                                className="no-print mt-2 inline-flex items-center gap-1 text-xs font-semibold text-sage-200 hover:text-white"
                              >
                                <Compass className="h-3.5 w-3.5" /> Open destination guide
                              </Link>
                            )}
                          </div>
                        </div>

                        {/* Day Content + Activities + Travel Info */}
                        <div className="flex flex-col justify-between p-6">
                          {/* Travel Info & Cost Bar */}
                          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-forest-50 pb-4">
                            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-charcoal/70">
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-mountain-100/70 px-3 py-1 text-mountain-600">
                                <Clock className="h-3.5 w-3.5" /> ~{Math.floor(day.travelMinutes / 60)}h {day.travelMinutes % 60}m transit
                              </span>
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 px-3 py-1 text-forest-700">
                                <Mountain className="h-3.5 w-3.5" /> Base: {day.base}
                              </span>
                            </div>
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-600 px-3.5 py-1 text-xs font-bold text-white">
                              <Wallet className="h-3.5 w-3.5 text-sage-300" /> ₹{day.dailyCost.toLocaleString('en-IN')}/person (est.)
                            </span>
                          </div>

                          {/* Morning / Afternoon / Evening Activity Blocks */}
                          <div className="grid gap-4 sm:grid-cols-3">
                            {(
                              [
                                { slot: 'morning', label: 'Morning', icon: Sun, tone: 'bg-amber-50 border-amber-100 text-amber-700' },
                                { slot: 'afternoon', label: 'Afternoon', icon: Sparkles, tone: 'bg-forest-50 border-forest-100 text-forest-700' },
                                { slot: 'evening', label: 'Evening', icon: Utensils, tone: 'bg-mountain-100/50 border-mountain-200 text-mountain-600' },
                              ] as const
                            ).map(({ slot, label, icon: SlotIcon, tone }) => (
                              <div key={slot} className="rounded-2xl border border-forest-50 bg-cream/40 p-4">
                                <p className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${tone}`}>
                                  <SlotIcon className="h-3 w-3" /> {label}
                                </p>
                                {editDay === idx ? (
                                  <textarea
                                    value={day[slot]}
                                    onChange={(e) => updateDay(idx, slot, e.target.value)}
                                    className="input mt-2 min-h-24 text-xs"
                                  />
                                ) : (
                                  <p className="mt-2.5 text-sm leading-relaxed text-charcoal/80">{day[slot]}</p>
                                )}
                              </div>
                            ))}
                          </div>

                          {/* Stay, Food & Edit Footer */}
                          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-forest-50 pt-4 text-xs text-charcoal/75">
                            <div className="flex flex-wrap gap-x-5 gap-y-2">
                              <span className="flex items-center gap-1.5">
                                <BedDouble className="h-4 w-4 text-forest-600" /> <strong>Stay:</strong> {day.stay}
                              </span>
                              <span className="flex items-center gap-1.5">
                                <Utensils className="h-4 w-4 text-forest-600" /> <strong>Food:</strong> {day.food}
                              </span>
                            </div>
                            <button
                              onClick={() => setEditDay(editDay === idx ? null : idx)}
                              className="no-print btn-ghost !py-1.5 !text-xs border border-forest-100"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              {editDay === idx ? 'Done editing' : 'Edit day'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>

            <div className="no-print mt-8 flex flex-wrap gap-3">
              <button
                onClick={() => navigate('/route', { state: { destinationIds: plan.destinationIds, start: plan.start } })}
                className="btn-secondary"
              >
                See this route on the map <ArrowRight className="h-4 w-4" />
              </button>
              {saved && (
                <Link to="/trips" className="btn-primary">
                  Open My Travel Journal <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>
        )}

        {!plan && (
          <div className="clay mx-auto mt-12 max-w-lg p-10 text-center">
            <Sparkles className="mx-auto h-10 w-10 text-sage-400" />
            <h3 className="mt-4 font-display text-xl font-bold text-charcoal">No itinerary yet</h3>
            <p className="mt-2 text-sm text-charcoal/60">
              Fill in your trip details above and hit <strong>Generate itinerary</strong> — your visual day-by-day
              timeline will appear here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
