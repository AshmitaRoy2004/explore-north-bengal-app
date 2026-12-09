import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles, MapPin, Mountain, Clock, Lightbulb, Compass, ArrowRight, CalendarRange, BookOpen, Coffee, Backpack,
} from 'lucide-react';
import { DESTINATIONS } from '../data/destinations';
import { HIDDEN_GEM_STORIES } from '../data/hiddenGemsStories';

const PRIORITY_GEM_IDS = [
  'dawaipani',
  'takdah',
  'bindu',
  'raimatang',
  'jhalong',
  'todey-tangta',
  'paren',
  'ahaldara',
];

export function HiddenGemsEditorial() {
  const navigate = useNavigate();
  const [showAllGems, setShowAllGems] = useState(false);

  const gems = useMemo(() => {
    const offbeat = DESTINATIONS.filter((d) => d.offbeat);
    const ordered = [
      ...PRIORITY_GEM_IDS.map((id) => offbeat.find((d) => d.id === id)).filter(Boolean),
      ...offbeat.filter((d) => !PRIORITY_GEM_IDS.includes(d.id)),
    ] as typeof offbeat;
    return showAllGems ? ordered : ordered.slice(0, 8);
  }, [showAllGems]);

  const [activeId, setActiveId] = useState<string>('dawaipani');
  const active = useMemo(
    () => gems.find((g) => g.id === activeId) ?? gems[0],
    [gems, activeId],
  );
  const story = HIDDEN_GEM_STORIES[active.id];

  return (
    <div className="space-y-6">
      {/* Selector strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {gems.map((g) => {
            const isSelected = g.id === active.id;
            return (
              <button
                key={g.id}
                onClick={() => setActiveId(g.id)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition-all ${
                  isSelected
                    ? 'bg-cream text-forest-800 shadow-lg -translate-y-0.5'
                    : 'bg-white/12 text-white/85 border border-white/15 hover:bg-white/20'
                }`}
              >
                {g.name}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => setShowAllGems((v) => !v)}
          className="text-xs font-bold text-sage-300 underline underline-offset-4 hover:text-white"
        >
          {showAllGems ? 'Show featured 8' : 'Show all 12 offbeat gems'}
        </button>
      </div>

      {/* Editorial spread */}
      <article className="glass-dark overflow-hidden rounded-5xl p-4 sm:p-6 lg:p-8">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:items-center">
          {/* Photograph + Visual Caption */}
          <div className="relative overflow-hidden rounded-4xl shadow-glass-lg">
            <img
              key={active.id}
              src={active.image}
              alt={active.name}
              className="h-[340px] w-full object-cover sm:h-[420px] transition-transform duration-700 hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/25 to-transparent" />
            <div className="absolute left-5 top-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/95 px-3 py-1 text-[11px] font-bold text-white shadow">
                <Sparkles className="h-3 w-3" /> Hidden Gem Dispatch
              </span>
              <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur">
                {active.altitude}
              </span>
            </div>
            <div className="absolute bottom-5 left-5 right-5 text-white">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-sage-300">
                {story?.editorialTag ?? `${active.district} · ${active.area}`}
              </p>
              <h3 className="mt-1 font-display text-3xl font-bold sm:text-4xl">{active.name}</h3>
              <p className="mt-1 flex items-center gap-2 text-xs text-white/80">
                <MapPin className="h-3.5 w-3.5 text-sage-300" /> {active.district} · Best: {active.bestTime}
              </p>
            </div>
          </div>

          {/* Local Story, Field Notes & Tips */}
          <div className="flex flex-col gap-5 text-white">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.22em] text-sage-300">
                <BookOpen className="h-3.5 w-3.5" /> Local Story
              </p>
              <h4 className="mt-2 font-display text-2xl font-bold leading-snug text-white sm:text-3xl">
                {story?.headline ?? active.shortDescription}
              </h4>
              <p className="mt-3 text-sm leading-relaxed text-white/80">
                {story?.localStory ?? active.description}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-3xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sage-300">
                  <Coffee className="h-3.5 w-3.5" /> Morning Ritual
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-white/85">
                  {story?.morningRitual ?? active.attractions[0]?.note}
                </p>
              </div>
              <div className="rounded-3xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sage-300">
                  <Backpack className="h-3.5 w-3.5" /> Pack & Access
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-white/85">
                  {story?.packSmart ?? active.tips[0]}
                </p>
              </div>
            </div>

            <div className="rounded-3xl border border-white/15 bg-forest-800/60 p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                <Lightbulb className="h-3.5 w-3.5" /> Useful Field Information
              </p>
              <div className="mt-2.5 grid gap-2 text-xs text-white/80 sm:grid-cols-2">
                <p className="flex items-center gap-1.5">
                  <Mountain className="h-3.5 w-3.5 text-sage-300" /> Stay: {active.stay[0]?.type ?? 'Village Homestay'}
                </p>
                <p className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-sage-300" /> Ideal: {active.duration}
                </p>
                <p className="flex items-center gap-1.5 sm:col-span-2">
                  <Compass className="h-3.5 w-3.5 text-sage-300" /> Nearest hub: {story?.nearestHub ?? active.access.road}
                </p>
              </div>
              {active.tips.length > 0 && (
                <ul className="mt-3 space-y-1 border-t border-white/10 pt-2.5 text-xs text-white/75">
                  {active.tips.slice(0, 2).map((tip) => (
                    <li key={tip}>• {tip}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link to={`/destination/${active.id}`} className="btn-secondary !bg-cream !text-forest-800">
                Explore {active.name} Guide <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                onClick={() => navigate('/planner', { state: { destinationIds: [active.id] } })}
                className="btn-ghost border border-white/25 !text-white hover:!bg-white/15"
              >
                <CalendarRange className="h-4 w-4" /> Add to Trip Plan
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
