import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, SlidersHorizontal, X, MapPin, LayoutGrid, Map as MapIcon } from 'lucide-react';
import { DESTINATIONS, DISTRICTS } from '../data/destinations';
import { CATEGORY_TAGS } from '../data/types';
import type { CategoryTag } from '../data/types';
import { DestinationCard } from '../components/DestinationCard';
import { NorthBengalExplorer } from '../components/NorthBengalExplorer';

interface LocationState {
  query?: string;
  tag?: string;
  district?: string;
  offbeatOnly?: boolean;
}

export function Explore() {
  const state = (useLocation().state ?? {}) as LocationState;
  const [query, setQuery] = useState(state.query ?? '');
  const [tags, setTags] = useState<CategoryTag[]>(state.tag ? [state.tag as CategoryTag] : []);
  const [district, setDistrict] = useState(state.district ?? '');
  const [offbeatOnly, setOffbeatOnly] = useState(state.offbeatOnly ?? false);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DESTINATIONS.filter((d) => {
      if (offbeatOnly && !d.offbeat) return false;
      if (district && d.district !== district) return false;
      if (tags.length && !tags.every((t) => d.tags.includes(t))) return false;
      if (q) {
        const hay = `${d.name} ${d.district} ${d.area} ${d.category} ${d.shortDescription} ${d.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, tags, district, offbeatOnly]);

  const toggleTag = (t: CategoryTag) =>
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  const clearAll = () => {
    setQuery('');
    setTags([]);
    setDistrict('');
    setOffbeatOnly(false);
  };

  const activeCount = tags.length + (district ? 1 : 0) + (offbeatOnly ? 1 : 0) + (query ? 1 : 0);

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="section-pad">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-mountain-500">Explore</p>
            <h1 className="mt-2 font-display text-4xl font-bold text-charcoal sm:text-5xl">Every corner of North Bengal</h1>
            <p className="mt-3 max-w-2xl text-charcoal/65">
              {DESTINATIONS.length} destinations across the hills, tea belts and Dooars forests. Filter by what you love
              doing, or explore geographically on the map.
            </p>
          </div>
          <div className="glass inline-flex rounded-full p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                viewMode === 'grid' ? 'bg-forest-600 text-white shadow-clay-sm' : 'text-charcoal/70 hover:text-charcoal'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Cards
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                viewMode === 'map' ? 'bg-forest-600 text-white shadow-clay-sm' : 'text-charcoal/70 hover:text-charcoal'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" /> Interactive Map
            </button>
          </div>
        </div>

        {viewMode === 'map' ? (
          <NorthBengalExplorer />
        ) : (
          <>
            {/* Search + filter bar */}
        <div className="glass sticky top-20 z-30 mb-8 rounded-3xl p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/40" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, district or vibe…"
                className="input !pl-11 !rounded-2xl"
              />
            </label>
            <select value={district} onChange={(e) => setDistrict(e.target.value)} className="input sm:w-52 !rounded-2xl">
              <option value="">All districts</option>
              {DISTRICTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <button onClick={() => setShowFilters((s) => !s)} className={`btn-ghost border ${showFilters || tags.length ? 'border-forest-600 text-forest-700 bg-forest-50' : 'border-forest-100'}`}>
              <SlidersHorizontal className="h-4 w-4" /> Filters {tags.length ? `(${tags.length})` : ''}
            </button>
          </div>

          {showFilters && (
            <div className="mt-4 border-t border-forest-100/70 pt-4">
              <div className="flex flex-wrap gap-2">
                {CATEGORY_TAGS.map((t) => (
                  <button key={t} onClick={() => toggleTag(t)} className={`chip ${tags.includes(t) ? 'chip-active' : 'chip-idle'}`}>
                    {t}
                  </button>
                ))}
              </div>
              <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm font-semibold text-charcoal">
                <input type="checkbox" checked={offbeatOnly} onChange={(e) => setOffbeatOnly(e.target.checked)} className="h-4 w-4 accent-forest-600" />
                Hidden gems only
              </label>
            </div>
          )}
        </div>

        {/* Active filters */}
        {activeCount > 0 && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-charcoal/50">{filtered.length} results ·</span>
            {query && <Pill label={`"${query}"`} onClear={() => setQuery('')} />}
            {district && <Pill label={district} onClear={() => setDistrict('')} />}
            {offbeatOnly && <Pill label="Hidden gems" onClear={() => setOffbeatOnly(false)} />}
            {tags.map((t) => (
              <Pill key={t} label={t} onClear={() => toggleTag(t)} />
            ))}
            <button onClick={clearAll} className="text-xs font-bold text-rose-500 underline underline-offset-2">
              Clear all
            </button>
          </div>
        )}

        {/* Results */}
        {filtered.length === 0 ? (
          <div className="clay mx-auto max-w-md p-10 text-center">
            <MapPin className="mx-auto h-10 w-10 text-sage-400" />
            <h3 className="mt-4 font-display text-xl font-bold text-charcoal">No destinations match</h3>
            <p className="mt-2 text-sm text-charcoal/60">Try removing a filter or searching a broader term — the region is bigger than one keyword.</p>
            <button onClick={clearAll} className="btn-primary mt-6">Reset search</button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((d) => (
              <DestinationCard key={d.id} d={d} />
            ))}
          </div>
        )}
          </>
        )}
      </div>
    </div>
  );
}

function Pill({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-600 px-3 py-1 text-xs font-bold text-white">
      {label}
      <button onClick={onClear} aria-label={`Remove ${label}`}>
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}
