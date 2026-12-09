import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Sparkles, RefreshCw, Download, Save, Check, MapPin, Users, CalendarRange, Wallet,
  Bus, Sun, Utensils, BedDouble, ArrowRight, Info,
} from 'lucide-react';
import { DESTINATIONS } from '../data/destinations';
import { generateTripPlan } from '../data/engine';
import type { TripPlan } from '../data/types';
import { saveTrip } from '../lib/storage';
import { downloadTextFile, tripToText } from '../lib/download';

const TRANSPORTS = ['Shared Jeep', 'Private Car/Taxi', 'Bus', 'Bike/Scooter', 'Train + Taxi'];
const INTEREST_OPTIONS = ['Mountains', 'Tea Gardens', 'Forests', 'Wildlife', 'Rivers', 'Waterfalls', 'Trekking', 'Photography', 'Peaceful Getaways', 'Adventure'];

interface LocationState { start?: string }

export function Planner() {
  const state = (useLocation().state ?? {}) as LocationState;
  const navigate = useNavigate();

  const [form, setForm] = useState({
    start: state.start ?? 'Siliguri',
    destinationIds: [] as string[],
    startDate: new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 9 * 864e5).toISOString().slice(0, 10),
    travellers: 2,
    budget: 25000,
    transport: 'Private Car/Taxi',
    interests: ['Mountains', 'Peaceful Getaways'] as string[],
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

  const generate = () => {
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
    setTimeout(() => document.getElementById('plan-result')?.scrollIntoView({ behavior: 'smooth' }), 80);
  };

  const onSave = () => {
    if (!plan) return;
    saveTrip({
      id: plan.id,
      name: plan.name,
      destination: plan.destination,
      startDate: plan.startDate,
      days: plan.days,
      travellers: plan.travellers,
      totalBudget: plan.totals.total,
      createdAt: plan.createdAt,
      itinerary: plan.itinerary,
      start: plan.start,
      transport: plan.transport,
      interests: plan.interests,
      perPerson: plan.totals.perPerson,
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
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-mountain-500">Trip Planner</p>
          <h1 className="mt-2 font-display text-4xl font-bold text-charcoal sm:text-5xl">Your itinerary, in seconds</h1>
          <p className="mt-3 text-charcoal/65">
            Pick what excites you — we'll build a day-wise plan with stays, food breaks, drive times and sample costs.
          </p>
          <p className="mt-3 inline-flex items-start gap-2 rounded-2xl bg-mountain-100/70 p-3 text-xs leading-relaxed text-mountain-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            This planner runs on our built-in rules engine using the local destination database (no live AI service is
            connected). All costs are sample estimates.
          </p>
        </div>

        {/* FORM */}
        <div className="glass rounded-4xl p-6 sm:p-8">
          <div className="grid gap-5 md:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-charcoal"><MapPin className="h-4 w-4 text-forest-600" /> Starting location</span>
              <input value={form.start} onChange={(e) => set('start', e.target.value)} className="input" placeholder="e.g. Siliguri" />
            </label>
            <label className="block">
              <span className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-charcoal"><Bus className="h-4 w-4 text-forest-600" /> Transportation preference</span>
              <select value={form.transport} onChange={(e) => set('transport', e.target.value)} className="input">
                {TRANSPORTS.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-charcoal"><CalendarRange className="h-4 w-4 text-forest-600" /> Travel dates</span>
              <div className="flex items-center gap-2">
                <input type="date" value={form.startDate} onChange={(e) => set('startDate', e.target.value)} className="input" />
                <ArrowRight className="h-4 w-4 shrink-0 text-charcoal/40" />
                <input type="date" value={form.endDate} onChange={(e) => set('endDate', e.target.value)} className="input" />
              </div>
              <span className="mt-1 block text-xs text-charcoal/50">{days} day{days > 1 ? 's' : ''} of travel</span>
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-charcoal"><Users className="h-4 w-4 text-forest-600" /> Travellers</span>
                <input
                  type="number" min={1} max={12} value={form.travellers}
                  onChange={(e) => set('travellers', Math.max(1, Math.min(12, Number(e.target.value) || 1)))}
                  className="input"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-charcoal"><Wallet className="h-4 w-4 text-forest-600" /> Budget (₹)</span>
                <input
                  type="number" min={2000} step={1000} value={form.budget}
                  onChange={(e) => set('budget', Math.max(2000, Number(e.target.value) || 0))}
                  className="input"
                />
              </label>
            </div>
          </div>

          <div className="mt-6">
            <p className="mb-2 text-sm font-bold text-charcoal">Must-visit destinations <span className="font-normal text-charcoal/50">(optional — we'll fill the rest)</span></p>
            <div className="thin-scroll flex max-h-32 flex-wrap gap-2 overflow-y-auto rounded-2xl border border-forest-100 bg-white/70 p-3">
              {DESTINATIONS.map((d) => (
                <button key={d.id} onClick={() => toggleDest(d.id)} className={`chip ${form.destinationIds.includes(d.id) ? 'chip-active' : 'chip-idle'}`}>
                  {d.name}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <p className="mb-2 text-sm font-bold text-charcoal">Travel interests</p>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((i) => (
                <button key={i} onClick={() => toggleInterest(i)} className={`chip ${form.interests.includes(i) ? 'chip-active' : 'chip-idle'}`}>
                  {i}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button onClick={generate} className="btn-primary">
              <Sparkles className="h-4 w-4" /> Generate itinerary
            </button>
          </div>
        </div>

        {/* RESULT */}
        {plan && (
          <div id="plan-result" className="mt-12 scroll-mt-24">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-mountain-500">Your plan · rules-based engine</p>
                <h2 className="mt-1 font-display text-3xl font-bold text-charcoal">{plan.name}</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={generate} className="btn-secondary !py-2.5 text-sm"><RefreshCw className="h-4 w-4" /> Regenerate</button>
                <button onClick={() => downloadTextFile(`${plan.name.replace(/[^\w]+/g, '_')}.txt`, tripToText(plan))} className="btn-secondary !py-2.5 text-sm"><Download className="h-4 w-4" /> Download</button>
                <button onClick={onSave} className="btn-primary !py-2.5 text-sm">
                  {saved ? <><Check className="h-4 w-4" /> Saved</> : <><Save className="h-4 w-4" /> Save to My Trips</>}
                </button>
              </div>
            </div>

            {/* Totals */}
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

            {/* Visiting sequence */}
            <div className="clay mb-6 p-6">
              <p className="flex items-center gap-2 text-sm font-bold text-charcoal"><MapPin className="h-4 w-4 text-forest-600" /> Suggested visiting sequence</p>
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
                Each stop gets a full day. Distances between stops are shown on the route map.
              </p>
            </div>

            {/* Day cards */}
            <div className="space-y-5">
              {plan.itinerary.map((day, idx) => (
                <div key={day.day} className="clay overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-forest-600/95 px-6 py-4 text-white">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.2em] text-sage-300">Day {day.day}</p>
                      <h3 className="font-display text-xl font-bold">{day.title}</h3>
                    </div>
                    <div className="flex items-center gap-4 text-xs font-semibold text-white/85">
                      <span className="flex items-center gap-1.5"><Bus className="h-4 w-4" /> ~{day.travelMinutes} min drive</span>
                      <span className="flex items-center gap-1.5"><Wallet className="h-4 w-4" /> ₹{day.dailyCost.toLocaleString('en-IN')}/person</span>
                    </div>
                  </div>
                  <div className="grid gap-4 p-6 sm:grid-cols-3">
                    {(['morning', 'afternoon', 'evening'] as const).map((slot) => (
                      <div key={slot}>
                        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-mountain-500">
                          {slot === 'morning' ? <Sun className="h-3.5 w-3.5" /> : slot === 'afternoon' ? <Sparkles className="h-3.5 w-3.5" /> : <Utensils className="h-3.5 w-3.5" />}
                          {slot}
                        </p>
                        {editDay === idx ? (
                          <textarea
                            value={day[slot]}
                            onChange={(e) => updateDay(idx, slot, e.target.value)}
                            className="input mt-1.5 min-h-24 text-sm"
                          />
                        ) : (
                          <p className="mt-1.5 text-sm leading-relaxed text-charcoal/75">{day[slot]}</p>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-forest-50 px-6 py-4 text-sm text-charcoal/70">
                    <span className="flex items-center gap-1.5"><BedDouble className="h-4 w-4 text-forest-600" /> Stay: {day.stay}</span>
                    <span className="flex items-center gap-1.5"><Utensils className="h-4 w-4 text-forest-600" /> {day.food}</span>
                    <button onClick={() => setEditDay(editDay === idx ? null : idx)} className="btn-ghost !text-xs">
                      {editDay === idx ? 'Done editing' : 'Edit day'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={() => navigate('/route', { state: { destinationIds: plan.destinationIds, start: plan.start } })} className="btn-secondary">
                See this route on the map <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {!plan && (
          <div className="clay mx-auto mt-12 max-w-lg p-10 text-center">
            <Sparkles className="mx-auto h-10 w-10 text-sage-400" />
            <h3 className="mt-4 font-display text-xl font-bold text-charcoal">No itinerary yet</h3>
            <p className="mt-2 text-sm text-charcoal/60">
              Fill in your trip details above and hit <strong>Generate itinerary</strong> — your day-wise plan will
              appear here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
