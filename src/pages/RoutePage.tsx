import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Plus, X, Route, MapPin, Clock, Info, Navigation, CircleDollarSign } from 'lucide-react';
import { DESTINATIONS } from '../data/destinations';
import { GEO_FALLBACK, roadKm, travelMinutes } from '../data/engine';
import { NBMap } from '../components/NBMap';
import type { MapPoint } from '../components/NBMap';
import type L from 'leaflet';

interface LocationState { destinationIds?: string[]; start?: string }
interface RouteInfo {
  distanceKm: number;
  durationMin: number;
  source: 'osrm' | 'estimate';
}


const START_OPTIONS = ['Siliguri', 'New Jalpaiguri (NJP)', 'Bagdogra Airport', 'Darjeeling', 'Kalimpong', 'Malbazar', 'Alipurduar', 'Kolkata'];

function pointFor(name: string): { lat: number; lng: number } {
  const dest = DESTINATIONS.find((d) => d.name === name || d.name.startsWith(name));
  if (dest) return { lat: dest.lat, lng: dest.lng };
  return GEO_FALLBACK[name] ?? { lat: 26.7271, lng: 88.3953 };
}

export function RoutePage() {
  const state = (useLocation().state ?? {}) as LocationState;
  const [start, setStart] = useState(state.start ?? 'Siliguri');
  const [stops, setStops] = useState<string[]>(() => (state.destinationIds ?? []).slice(0, 5).map((id) => DESTINATIONS.find((d) => d.id === id)?.name ?? '').filter(Boolean));
  const [pick, setPick] = useState('');
  const [routing, setRouting] = useState(false);
  const [route, setRoute] = useState<{ coordsLine: [number, number][] | null; info: RouteInfo | null } | null>(null);

  const available = useMemo(() => DESTINATIONS.map((d) => d.name).filter((n) => n !== start && !stops.includes(n)), [start, stops]);

  const addStop = (name: string) => {
    if (name && stops.length < 6) setStops((s) => [...s, name]);
    setPick('');
  };

  // Ordered points: start + stops
  const points: MapPoint[] = useMemo(
    () => [
      { id: 'start', name: start, lat: pointFor(start).lat, lng: pointFor(start).lng, kind: 'start' },
      ...stops.map((s, i) => ({ id: `stop-${i}`, name: s, lat: pointFor(s).lat, lng: pointFor(s).lng, kind: 'stop' as const })),
    ],
    [start, stops],
  );

  // Straight-line fallback legs (scaled to winding-road estimates)
  const estimateLegs = useMemo(() => {
    const pts = points.map((p) => ({ lat: p.lat, lng: p.lng }));
    const legs: { from: string; to: string; km: number; min: number }[] = [];
    for (let i = 1; i < pts.length; i++) {
      const km = roadKm(pts[i - 1], pts[i]);
      legs.push({ from: points[i - 1].name, to: points[i].name, km, min: travelMinutes(km) });
    }
    return legs;
  }, [points]);

  const estTotal = estimateLegs.reduce((s, l) => s + l.km, 0);
  const estMinutes = estimateLegs.reduce((s, l) => s + l.min, 0);

  // Try OSRM for the real road route
  const fetchOsrm = useCallback(async () => {
    if (points.length < 2) {
      setRoute({ coordsLine: null, info: null });
      return;
    }
    setRouting(true);
    try {
      const coords = points.map((p) => `${p.lng},${p.lat}`).join(';');
      const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`);
      if (!res.ok) throw new Error('routing unavailable');
      const json = await res.json();
      const r = json?.routes?.[0];
      if (!r) throw new Error('no route');
      const coordsLine: [number, number][] = r.geometry.coordinates.map((c: [number, number]) => [c[1], c[0]]);
      setRoute({ coordsLine, info: { distanceKm: Math.round(r.distance / 1000), durationMin: Math.round(r.duration / 60), source: 'osrm' } });
    } catch {
      setRoute({ coordsLine: null, info: null });
    } finally {
      setRouting(false);
    }    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points]);

  useEffect(() => {
    fetchOsrm();
  }, [fetchOsrm]);

  const info: RouteInfo | null = route?.info ?? (points.length > 1 ? { distanceKm: Math.round(estTotal), durationMin: estMinutes, source: 'estimate' } : null);

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="section-pad">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-mountain-500">Route Planner</p>
          <h1 className="mt-2 font-display text-4xl font-bold text-charcoal sm:text-5xl">Trace your drive through the hills</h1>
          <p className="mt-3 text-charcoal/65">
            Pick a start and up to six stops. Distances and times come from OSRM road routing when available, with a
            local estimate as fallback.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
          {/* Control panel */}
          <div className="space-y-5">
            <div className="glass rounded-4xl p-6">
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-charcoal"><Navigation className="h-4 w-4 text-forest-600" /> Starting point</span>
                <select value={start} onChange={(e) => setStart(e.target.value)} className="input">
                  {START_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                  {!START_OPTIONS.includes(start) && <option>{start}</option>}
                </select>
              </label>

              <div className="mt-4">
                <p className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-charcoal"><MapPin className="h-4 w-4 text-forest-600" /> Destinations in order</p>
                <div className="space-y-2">
                  {stops.map((s, i) => (
                    <div key={`${s}-${i}`} className="flex items-center justify-between rounded-2xl border border-forest-100 bg-white/80 px-4 py-2.5">
                      <span className="flex items-center gap-2.5 text-sm font-semibold text-charcoal">
                        <span className="grid h-6 w-6 place-items-center rounded-full bg-sage-300 text-xs font-bold text-forest-800">{i + 1}</span>
                        {s}
                      </span>
                      <button onClick={() => setStops((st) => st.filter((_, x) => x !== i))} aria-label={`Remove ${s}`} className="text-charcoal/40 hover:text-rose-500">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  {stops.length === 0 && <p className="rounded-2xl border border-dashed border-forest-200 px-4 py-3 text-sm text-charcoal/45">No stops yet — add destinations below.</p>}
                </div>

                {stops.length < 6 && (
                  <div className="mt-3 flex gap-2">
                    <select value={pick} onChange={(e) => addStop(e.target.value)} className="input">
                      <option value="">Add a destination…</option>
                      {available.map((n) => <option key={n}>{n}</option>)}
                    </select>
                    <button onClick={() => pick && addStop(pick)} aria-label="Add stop" className="btn-secondary !px-4 shrink-0">
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Route summary */}
            {info ? (
              <div className="clay p-6">
                <p className="flex items-center gap-2 text-sm font-bold text-charcoal"><Route className="h-4 w-4 text-forest-600" /> Route summary</p>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase text-mountain-500">Distance</p>
                    <p className="font-display text-2xl font-bold text-forest-700">{info.distanceKm} km</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-mountain-500">Drive time</p>
                    <p className="font-display text-2xl font-bold text-forest-700">{Math.floor(info.durationMin / 60)}h {info.durationMin % 60}m</p>
                  </div>
                </div>
                <p className="mt-3 flex items-start gap-1.5 text-xs text-charcoal/55">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  {info.source === 'osrm'
                    ? 'Road distance and time from OSRM (OpenStreetMap routing). Times assume normal traffic — hill roads often take longer.'
                    : 'OSRM was unreachable, so this is a local estimate: straight-line distance scaled for winding hill roads at ~28 km/h average.'}
                </p>
                {stops.length > 1 && (
                  <div className="mt-4 border-t border-forest-100 pt-3">
                    <p className="text-xs font-bold uppercase text-mountain-500">Intermediate stops</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {stops.map((s, i) => (
                        <span key={i} className="rounded-full bg-forest-50 px-3 py-1 text-xs font-semibold text-forest-700">
                          {i + 1}. {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {info.source === 'osrm' && (
                  <p className="mt-4 flex items-center gap-2 rounded-2xl bg-forest-50 p-3 text-xs font-semibold text-forest-700">
                    <CircleDollarSign className="h-4 w-4" /> Sample fuel cost at ₹18/km: ₹{(info.distanceKm * 18).toLocaleString('en-IN')} round basis
                  </p>
                )}
              </div>
            ) : (
              <div className="clay p-6 text-center">
                <Route className="mx-auto h-8 w-8 text-sage-400" />
                <p className="mt-3 text-sm font-semibold text-charcoal">Add at least one destination</p>
                <p className="mt-1 text-xs text-charcoal/55">Your route summary and distance will appear here.</p>
              </div>
            )}
          </div>

          {/* Map */}
          <div className="clay overflow-hidden">
            {routing && (
              <p className="flex items-center gap-2 bg-mountain-100 px-5 py-3 text-xs font-bold text-mountain-600">
                <Clock className="h-3.5 w-3.5 animate-spin" /> Finding the road route…
              </p>
            )}
            <NBMap
              className="h-[480px] lg:h-[620px] !rounded-none"
              points={points}
              route={route?.coordsLine ? [route.coordsLine, null] : undefined}
              fitAll
            />
          </div>
        </div>
      </div>
    </div>
  );
}
