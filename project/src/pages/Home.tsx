import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CalendarRange, Compass, Mail, MapPin, Phone, Route, Search, Sparkles, Wallet } from 'lucide-react';
import { DESTINATIONS } from '../data/destinations';
import { DestinationCard } from '../components/DestinationCard';
import { Reveal } from '../components/Navbar';

const HERO =
  'https://images.pexels.com/photos/6741747/pexels-photo-6741747.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

const EXPERIENCES = [
  { tag: 'Mountains', label: 'Mountains & Ridges', emoji: '🏔️' },
  { tag: 'Tea Gardens', label: 'Tea Gardens', emoji: '🍃' },
  { tag: 'Forests', label: 'Forests', emoji: '🌲' },
  { tag: 'Wildlife', label: 'Wildlife', emoji: '🐘' },
  { tag: 'Rivers', label: 'Rivers & Streams', emoji: '🏞️' },
  { tag: 'Waterfalls', label: 'Waterfalls', emoji: '💦' },
  { tag: 'Trekking', label: 'Trekking', emoji: '🥾' },
  { tag: 'Peaceful Getaways', label: 'Peaceful Escapes', emoji: '🌤️' },
];

const ROUTES = [
  { name: 'Siliguri → Darjeeling → Kurseong', stops: '3 stops · 85 km', days: '3 days', budget: '₹4,500 / person' },
  { name: 'Siliguri → Jhalong → Bindu', stops: '3 stops · 95 km', days: '2 days', budget: '₹3,200 / person' },
  { name: 'Kalimpong → Tabokshi → Lava', stops: '3 stops · 55 km', days: '2 days', budget: '₹2,800 / person' },
  { name: 'Malbazar → Samsing → Suntalekhola', stops: '3 stops · 50 km', days: '2 days', budget: '₹2,600 / person' },
];

const DISTRICT_CARDS = [
  { name: 'Darjeeling', note: 'Toy trains, tea and Tiger Hill', img: 'https://images.pexels.com/photos/103875/pexels-photo-103875.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' },
  { name: 'Kalimpong', note: 'Orchids, monasteries and ridges', img: 'https://images.pexels.com/photos/37978907/pexels-photo-37978907.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' },
  { name: 'Kurseong', note: 'White orchids and misty estates', img: 'https://images.pexels.com/photos/28170573/pexels-photo-28170573.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' },
  { name: 'Dooars', note: 'Rhinos, rivers and sal forests', img: 'https://images.pexels.com/photos/26733727/pexels-photo-26733727.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' },
];

const SEASONS = [
  { name: 'Autumn (Oct–Nov)', note: 'The finest window — sharp Kanchenjunga views, open parks, crisp trails.', color: 'from-amber-400/90 to-orange-500/90' },
  { name: 'Winter (Dec–Feb)', note: 'Cold, quiet and clear. Best for safaris and cosy homestays.', color: 'from-sky-400/90 to-mountain-400/90' },
  { name: 'Spring (Mar–May)', note: 'Rhododendrons, orchids and first-flush tea plucking.', color: 'from-sage-300/95 to-forest-400/90' },
  { name: 'Monsoon (Jun–Sep)', note: 'Waterfalls roar and crowds vanish — travel flexible and light.', color: 'from-mountain-500/90 to-forest-600/90' },
];

export function Home() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [start, setStart] = useState('');

  const goExplore = () => {
    navigate('/explore', { state: { query } });
  };

  const hidden = useMemo(() => DESTINATIONS.filter((d) => d.offbeat), []);
  const popular = useMemo(() => DESTINATIONS.filter((d) => !d.offbeat).slice(0, 6), []);
  const weekend = useMemo(() => DESTINATIONS.filter((d) => d.offbeat).slice(5, 10), []);
  const budgetPicks = useMemo(
    () =>
      [...DESTINATIONS]
        .sort((a, b) => (a.altitude.length + a.stay[0].note.length) - (b.altitude.length + b.stay[0].note.length))
        .slice(0, 4),
    [],
  );

  return (
    <div>
      {/* HERO */}
      <section className="relative flex min-h-[100svh] items-center overflow-hidden">
        <img src={HERO} alt="North Bengal mountains" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-charcoal/70 via-charcoal/40 to-forest-800/90" />

        <div className="section-pad relative w-full pt-28 pb-20">
          <div className="max-w-3xl">
            <p className="animate-fade-up mb-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-white backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" /> Discover North Bengal, Beyond the Ordinary
            </p>
            <h1 className="animate-fade-up font-display text-4xl font-bold leading-[1.12] text-white sm:text-6xl lg:text-7xl" style={{ animationDelay: '100ms' }}>
              Your Next Adventure<br />Begins in <span className="italic text-sage-300">North Bengal</span>.
            </h1>
            <p className="animate-fade-up mt-5 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg" style={{ animationDelay: '200ms' }}>
              From toy-train tea hills to elephant country in the Dooars — discover popular icons and twelve hidden
              villages, plan day-wise itineraries, route maps and honest sample budgets, all in one place.
            </p>

            {/* Floating glass stat chips */}
            <div className="pointer-events-none absolute right-6 top-1/2 hidden -translate-y-1/2 flex-col gap-4 lg:flex xl:right-16">
              {[
                { icon: MapPin, big: `${DESTINATIONS.length}`, small: 'destinations mapped', delay: 0 },
                { icon: Sparkles, big: '12', small: 'hidden gems curated', delay: 1200 },
                { icon: Wallet, big: '₹2,600+', small: 'sample day budgets', delay: 2400 },
              ].map(({ icon: Icon, big, small, delay }) => (
                <div
                  key={small}
                  className="glass animate-float-slow pointer-events-auto flex w-48 items-center gap-3 rounded-3xl px-4 py-3.5"
                  style={{ animationDelay: `${delay}ms` }}
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-forest-600 text-white shadow-clay-sm">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-display text-lg font-bold leading-tight text-white">{big}</span>
                    <span className="block text-[11px] font-semibold text-white/70">{small}</span>
                  </span>
                </div>
              ))}
            </div>

            {/* Glass search panel */}
            <div className="glass mt-8 max-w-2xl animate-fade-up rounded-4xl p-3 sm:p-4" style={{ animationDelay: '300ms' }}>
              <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                <label className="relative block">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/40" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && goExplore()}
                    placeholder="Search destinations…"
                    className="input !pl-11 !rounded-2xl"
                  />
                </label>
                <label className="relative block">
                  <MapPin className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/40" />
                  <input
                    value={start}
                    onChange={(e) => setStart(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') navigate('/planner', { state: { start } });
                    }}
                    placeholder="Your starting point…"
                    className="input !pl-11 !rounded-2xl"
                  />
                </label>
                <button onClick={goExplore} className="btn-primary whitespace-nowrap">
                  <Compass className="h-4 w-4" /> Explore
                </button>
              </div>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:justify-end">
                <Link to="/planner" state={{ start }} className="btn-secondary !py-2.5 text-sm">
                  <CalendarRange className="h-4 w-4" /> Plan My Trip
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR */}
      <section className="section-pad py-16">
        <Reveal>
          <SectionHead
            title="Popular Destinations"
            sub="The icons that made North Bengal famous — done right."
            action={{ to: '/explore', label: 'See all' }}
          />
        </Reveal>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((d, i) => (
            <Reveal key={d.id} delay={i * 60}>
              <DestinationCard d={d} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* HIDDEN GEMS */}
      <section className="bg-forest-600/95 py-16">
        <div className="section-pad">
          <Reveal>
            <div className="mb-10 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-sage-300">Off the tourist map</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">Hidden Gems of North Bengal</h2>
              <p className="mt-3 text-white/75">Twelve quiet villages and valleys our team keeps returning to — most have fewer than ten rooms to book.</p>
            </div>
          </Reveal>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {hidden.slice(0, 6).map((d, i) => (
              <Reveal key={d.id} delay={i * 60}>
                <DestinationCard d={d} />
              </Reveal>
            ))}
          </div>
          <Reveal>
            <div className="mt-10 text-center">
              <Link to="/explore" state={{ offbeatOnly: true }} className="btn-secondary">
                View all 12 hidden gems <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* DISTRICTS */}
      <section className="section-pad py-16">
        <Reveal>
          <SectionHead title="Explore by District" sub="Eight worlds within one region — pick your corner." />
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DISTRICT_CARDS.map((dc, i) => (
            <Reveal key={dc.name} delay={i * 60}>
              <Link
                to="/explore"
                state={{ district: dc.name }}
                className="group relative block h-56 overflow-hidden rounded-3xl shadow-clay"
              >
                <img src={dc.img} alt={dc.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/20 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="font-display text-xl font-bold text-white">{dc.name}</h3>
                  <p className="text-xs text-white/75">{dc.note}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* WEEKEND */}
      <section className="bg-cream-dark/60 py-16">
        <div className="section-pad">
          <Reveal>
            <SectionHead
              title="Weekend Getaways"
              sub="Leave Saturday morning, be back Sunday night — refreshed."
              action={{ to: '/explore', label: 'Browse more' }}
            />
          </Reveal>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {weekend.map((d, i) => (
              <Reveal key={d.id} delay={i * 50}>
                <DestinationCard d={d} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* EXPERIENCES */}
      <section className="section-pad py-16">
        <Reveal>
          <SectionHead title="Explore by Experience" sub="Travel the way you feel — not just the place." />
        </Reveal>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {EXPERIENCES.map((ex, i) => (
            <Reveal key={ex.tag} delay={i * 40}>
              <Link
                to="/explore"
                state={{ tag: ex.tag }}
                className="clay flex h-full flex-col items-center gap-2 p-6 text-center transition-all duration-300 hover:-translate-y-1.5 hover:shadow-glass"
              >
                <span className="text-3xl">{ex.emoji}</span>
                <span className="text-sm font-bold text-charcoal">{ex.label}</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* WHY US */}
      <section className="section-pad pb-16">
        <Reveal>
          <div className="mb-10 max-w-2xl">
            <p className="eyebrow">Why travellers choose us</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-charcoal sm:text-4xl">Built for real trips, not brochures</h2>
          </div>
        </Reveal>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: MapPin, title: 'Local-first database', text: 'Every destination is hand-researched — the hills, the Dooars and the villages in between.' },
            { icon: Route, title: 'Routes that make sense', text: 'Stop order, drive times and maps computed from real coordinates, not guesswork.' },
            { icon: Wallet, title: 'Honest budgets', text: 'Every rupee is labelled a sample estimate. No fake precision, no hidden "sponsored" prices.' },
            { icon: Sparkles, title: 'Plans in seconds', text: 'A day-wise itinerary with stays and food stops, generated from your own inputs.' },
          ].map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 60}>
              <div className="clay h-full p-6 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-glass">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-forest-600 text-white shadow-clay-sm">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-charcoal">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/65">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* AI PLANNER CTA + PREVIEW */}
      <section className="section-pad pb-16">
        <Reveal>
          <div className="relative overflow-hidden rounded-5xl bg-forest-600 p-8 sm:p-14">
            <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-sage-300/20 blur-3xl" />
            <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-mountain-400/30 blur-3xl" />
            <div className="relative grid items-center gap-10 lg:grid-cols-2">
              <div className="max-w-xl">
                <p className="eyebrow !text-sage-300">Trip planning, minus the spreadsheets</p>
                <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-5xl">AI-Powered Trip Planner</h2>
                <p className="mt-4 text-white/80">
                  Tell us where you're starting, who's coming and how much you want to spend. Get a day-wise plan with
                  stays, food stops, drive times and per-person costs in seconds — powered by our local rules engine.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link to="/planner" className="btn-secondary !bg-cream !text-forest-700">
                    <Sparkles className="h-4 w-4" /> Build my itinerary
                  </Link>
                  <Link to="/route" className="btn-ghost !text-white hover:!bg-white/10">
                    <Route className="h-4 w-4" /> Try the route planner
                  </Link>
                </div>
              </div>

              {/* Mock itinerary preview card */}
              <div className="glass-dark animate-float-slow rounded-4xl p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-sage-300">Sample 3-day plan</p>
                  <span className="sample-tag !bg-sage-300 !text-forest-800">demo</span>
                </div>
                <p className="mt-1 font-display text-lg font-bold text-white">Siliguri → Kurseong → Takdah</p>
                <div className="mt-4 space-y-3">
                  {[
                    { d: 'Day 1', t: 'Siliguri → Kurseong', note: 'Makaibari estate, Eagle\u2019s Crag sunset' },
                    { d: 'Day 2', t: 'Kurseong → Takdah', note: 'Orchid centre, heritage bungalow walk' },
                    { d: 'Day 3', t: 'Takdah → Siliguri', note: 'Lamahatta pine park, Teesta gorge views' },
                  ].map((row) => (
                    <div key={row.d} className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3">
                      <span className="rounded-full bg-sage-300 px-2.5 py-1 text-[10px] font-bold text-forest-800">{row.d}</span>
                      <div>
                        <p className="text-sm font-bold text-white">{row.t}</p>
                        <p className="text-xs text-white/65">{row.note}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
                  <span className="text-xs font-semibold text-white/75">Estimated total</span>
                  <span className="font-display text-lg font-bold text-white">₹9,800 <span className="text-xs font-normal text-white/60">· sample</span></span>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ROUTES */}
      <section className="section-pad pb-16">
        <Reveal>
          <SectionHead title="Popular Travel Routes" sub="Tried-and-tested circuits, ready to drive." action={{ to: '/route', label: 'Open map' }} />
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2">
          {ROUTES.map((r, i) => (
            <Reveal key={r.name} delay={i * 50}>
              <Link to="/route" className="clay flex items-center justify-between gap-4 p-5 transition-all hover:-translate-y-1 hover:shadow-glass">
                <div>
                  <p className="font-display text-lg font-bold text-charcoal">{r.name}</p>
                  <p className="mt-1 text-xs font-semibold text-mountain-500">{r.stops} · {r.days}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-forest-600">{r.budget}</p>
                  <p className="text-[11px] text-charcoal/50">sample estimate</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* BUDGET TRIPS */}
      <section className="bg-cream-dark/60 py-16">
        <div className="section-pad">
          <Reveal>
            <SectionHead
              title="Budget-Friendly Trips"
              sub="Village homestays and shared jeeps — full experiences under ₹1,500 a day."
              action={{ to: '/budget', label: 'Budget calculator' }}
            />
          </Reveal>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {budgetPicks.map((d, i) => (
              <Reveal key={d.id} delay={i * 50}>
                <DestinationCard d={d} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SEASONS */}
      <section className="section-pad py-16">
        <Reveal>
          <SectionHead title="Seasonal Travel Recommendations" sub="When to go, and what each season gives you." />
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SEASONS.map((s, i) => (
            <Reveal key={s.name} delay={i * 50}>
              <div className={`h-full rounded-3xl bg-gradient-to-br ${s.color} p-6 text-white shadow-clay`}>
                <h3 className="font-display text-xl font-bold">{s.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/90">{s.note}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-forest-800 pt-16 text-white">
        <div className="section-pad">
          {/* CTA band */}
          <div className="glass-dark mb-14 flex flex-col items-center gap-5 rounded-4xl p-8 text-center sm:p-10">
            <h3 className="max-w-xl font-display text-2xl font-bold sm:text-3xl">The hills are calling. Answer with a plan.</h3>
            <p className="max-w-lg text-sm text-white/70">
              Build a free itinerary in under a minute — no sign-up, no spam, just honest North Bengal travel planning.
            </p>
            <Link to="/planner" className="btn-secondary !bg-cream !text-forest-700">
              <Sparkles className="h-4 w-4" /> Start planning
            </Link>
          </div>

          <div className="grid gap-10 pb-12 md:grid-cols-[1.2fr_1fr_1fr_1.2fr]">
            <div>
              <p className="flex items-center gap-2 font-display text-xl font-bold">
                <span className="grid h-9 w-9 place-items-center rounded-2xl bg-forest-600">
                  <MapPin className="h-4 w-4" />
                </span>
                Explore North Bengal
              </p>
              <p className="mt-3 text-sm leading-relaxed text-white/60">
                Discover North Bengal, Beyond the Ordinary — a travel companion for the Eastern Himalayas and the Dooars.
              </p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-sage-300">Plan</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {[
                  { to: '/explore', label: 'Explore destinations' },
                  { to: '/planner', label: 'AI trip planner' },
                  { to: '/route', label: 'Route planner' },
                  { to: '/budget', label: 'Budget calculator' },
                  { to: '/trips', label: 'My trips' },
                ].map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="text-white/65 transition hover:text-white">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-sage-300">Popular</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {['darjeeling', 'kurseong', 'bindu', 'takdah', 'raimatang'].map((id) => {
                  const d = DESTINATIONS.find((x) => x.id === id);
                  return d ? (
                    <li key={id}>
                      <Link to={`/destination/${id}`} className="text-white/65 transition hover:text-white">{d.name}</Link>
                    </li>
                  ) : null;
                })}
              </ul>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-sage-300">Contact</p>
              <ul className="mt-4 space-y-2.5 text-sm text-white/65">
                <li className="flex items-center gap-2.5"><Mail className="h-4 w-4 text-sage-300" /> hello@explorenorthbengal.in</li>
                <li className="flex items-center gap-2.5"><Phone className="h-4 w-4 text-sage-300" /> +91 90000 00000 <span className="sample-tag">demo</span></li>
                <li className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sage-300" /> Hill Cart Road, Siliguri, Darjeeling District, West Bengal 734001</li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-white/10 py-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} Explore North Bengal. Built for travellers of the Eastern Himalayas and the Dooars.</p>
            <p className="flex items-center gap-1.5">
              <Wallet className="h-3.5 w-3.5" /> All costs shown across the app are sample estimates, not live prices.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function SectionHead({ title, sub, action }: { title: string; sub: string; action?: { to: string; label: string } }) {
  return (
    <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <h2 className="font-display text-3xl font-bold text-charcoal sm:text-4xl">{title}</h2>
        <p className="mt-2 text-charcoal/65">{sub}</p>
      </div>
      {action && (
        <Link to={action.to} className="btn-ghost shrink-0">
          {action.label} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
