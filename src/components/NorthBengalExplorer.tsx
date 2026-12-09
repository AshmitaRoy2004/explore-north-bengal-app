import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Link, useNavigate } from 'react-router-dom';
import {
  Compass, Mountain, Sparkles, MapPin, Clock, ArrowRight, CalendarRange, Layers, Navigation, ImageOff,
} from 'lucide-react';
import { DESTINATIONS } from '../data/destinations';
import { GEO_FALLBACK, roadKm, travelMinutes } from '../data/engine';
import type { Destination } from '../data/types';

const REGIONAL_HUB_IDS = [
  'darjeeling',
  'kalimpong',
  'kurseong',
  'siliguri',
  'jalpaiguri',
  'alipurduar',
  'cooch-behar',
];

type FilterMode = 'all' | 'hubs' | 'offbeat';
type TileMode = 'osm' | 'topo';

export function NorthBengalExplorer({
  initialId = 'darjeeling',
  compact = false,
}: {
  initialId?: string;
  compact?: boolean;
}) {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<FilterMode>('all');
  const [tileMode, setTileMode] = useState<TileMode>('osm');
  const [selectedId, setSelectedId] = useState<string>(initialId);
  const [imgError, setImgError] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  // Deduplicate Kurseong vs Kurseong (Classic) on the geographic map so markers don't overlap identically
  const mappableDestinations = useMemo(
    () => DESTINATIONS.filter((d) => d.id !== 'kurseong-popular'),
    [],
  );

  const visibleDestinations = useMemo(() => {
    if (filter === 'hubs') {
      return mappableDestinations.filter((d) => REGIONAL_HUB_IDS.includes(d.id));
    }
    if (filter === 'offbeat') {
      return mappableDestinations.filter((d) => d.offbeat);
    }
    return mappableDestinations;
  }, [filter, mappableDestinations]);

  const selected: Destination = useMemo(() => {
    return (
      visibleDestinations.find((d) => d.id === selectedId) ??
      mappableDestinations.find((d) => d.id === selectedId) ??
      visibleDestinations[0] ??
      DESTINATIONS[0]
    );
  }, [selectedId, visibleDestinations, mappableDestinations]);

  useEffect(() => {
    setImgError(false);
  }, [selected.id]);

  // Initialize Leaflet map once
  useEffect(() => {
    const el = mapContainerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [26.86, 88.85],
      zoom: 9,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const markersGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    tileLayerRef.current = osmLayer;
    markersLayerRef.current = markersGroup;

    return () => {
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Switch between OpenStreetMap standard and OpenTopoMap terrain contours
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileLayerRef.current) {
      tileLayerRef.current.remove();
    }
    const url =
      tileMode === 'topo'
        ? 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    const attribution =
      tileMode === 'topo'
        ? '&copy; OpenStreetMap contributors, SRTM | &copy; OpenTopoMap'
        : '&copy; OpenStreetMap contributors';

    tileLayerRef.current = L.tileLayer(url, { attribution, maxZoom: 17 }).addTo(map);
  }, [tileMode]);

  // Render destination markers when filter or selection changes
  useEffect(() => {
    const map = mapRef.current;
    const group = markersLayerRef.current;
    if (!map || !group) return;

    group.clearLayers();

    visibleDestinations.forEach((d) => {
      const isSelected = d.id === selected.id;
      const isHub = REGIONAL_HUB_IDS.includes(d.id);
      const pinClass = isSelected
        ? 'is-selected'
        : d.offbeat
          ? 'is-offbeat'
          : isHub
            ? 'is-hub'
            : '';

      const icon = L.divIcon({
        className: 'nb-marker',
        html: `<span class="nb-marker-pin ${pinClass}"><span class="nb-marker-label">${isHub ? '★' : '·'}</span></span>`,
        iconSize: isSelected ? [24, 24] : [18, 18],
        iconAnchor: isSelected ? [12, 22] : [9, 17],
      });

      const marker = L.marker([d.lat, d.lng], {
        icon,
        zIndexOffset: isSelected ? 900 : d.offbeat ? 300 : 100,
      }).addTo(group);

      marker.bindTooltip(
        `<div style="font-family:Manrope,sans-serif"><strong>${d.name}</strong>${
          d.offbeat ? ' · <span style="color:#b45309">Offbeat</span>' : ''
        }<br/><span style="font-size:11px;opacity:.75">${d.district} · ${d.altitude}</span></div>`,
        { direction: 'top', offset: [0, -14] },
      );

      marker.on('click', () => {
        setSelectedId(d.id);
        map.flyTo([d.lat, d.lng], Math.max(map.getZoom(), 10), { duration: 0.6 });
      });
    });
  }, [visibleDestinations, selected.id]);

  const selectDestination = (d: Destination, zoomTo = true) => {
    setSelectedId(d.id);
    if (zoomTo && mapRef.current) {
      mapRef.current.flyTo([d.lat, d.lng], 10, { duration: 0.65 });
    }
  };

  const resetView = () => {
    if (!mapRef.current) return;
    const bounds = L.latLngBounds(visibleDestinations.map((d) => [d.lat, d.lng] as L.LatLngExpression));
    if (bounds.isValid()) {
      mapRef.current.fitBounds(bounds.pad(0.15));
    }
  };

  const distFromSiliguri = roadKm(GEO_FALLBACK['Siliguri'], selected);
  const driveFromSiliguri = travelMinutes(distFromSiliguri);

  return (
    <div className="space-y-5">
      {/* Control bar + 7 Regional Hub quick pills */}
      <div className="glass rounded-3xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: `All Map Pins (${mappableDestinations.length})` },
                { id: 'hubs', label: '7 Regional Hubs' },
                { id: 'offbeat', label: 'Offbeat Gems (12)' },
              ] as { id: FilterMode; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`chip ${filter === tab.id ? 'chip-active' : 'chip-idle'}`}
              >
                {tab.id === 'offbeat' && <Sparkles className="h-3 w-3" />}
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setTileMode((m) => (m === 'osm' ? 'topo' : 'osm'))}
              className="btn-ghost border border-forest-100 !py-1.5 !text-xs"
              title="Switch map layer between OpenStreetMap and Topographic Terrain"
            >
              <Layers className="h-3.5 w-3.5 text-forest-600" />
              {tileMode === 'osm' ? 'Standard Map' : 'Terrain Contours'}
            </button>
            <button onClick={resetView} className="btn-ghost border border-forest-100 !py-1.5 !text-xs">
              <Compass className="h-3.5 w-3.5 text-forest-600" /> Fit Region
            </button>
          </div>
        </div>

        {/* Regional Hub Strip: Darjeeling, Kalimpong, Kurseong, Siliguri, Jalpaiguri, Alipurduar, Cooch Behar */}
        <div className="mt-4 border-t border-forest-100/70 pt-3">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-mountain-500">
            Jump to key regional centres
          </p>
          <div className="flex flex-wrap gap-2">
            {REGIONAL_HUB_IDS.map((hubId) => {
              const d = mappableDestinations.find((x) => x.id === hubId);
              if (!d) return null;
              const active = selected.id === d.id;
              return (
                <button
                  key={d.id}
                  onClick={() => {
                    if (filter === 'offbeat' && !d.offbeat) setFilter('all');
                    selectDestination(d);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                    active
                      ? 'bg-forest-600 text-white shadow-clay-sm'
                      : 'bg-white/90 text-charcoal hover:bg-forest-50 border border-forest-100'
                  }`}
                >
                  <MapPin className="h-3 w-3" />
                  {d.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Map + Live Preview Card */}
      <div className={`grid gap-6 ${compact ? 'lg:grid-cols-[1fr_360px]' : 'lg:grid-cols-[1.25fr_400px]'}`}>
        <div className="clay relative overflow-hidden">
          <div ref={mapContainerRef} className={`${compact ? 'h-[400px]' : 'h-[440px] lg:h-[520px]'} w-full z-0`} />
          {/* Legend */}
          <div className="glass pointer-events-auto absolute bottom-3 left-3 z-[400] flex flex-wrap items-center gap-3 rounded-2xl px-3.5 py-2 text-[11px] font-semibold text-charcoal">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-forest-600" /> Regional Hub
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-600 ring-2 ring-amber-400/40" /> Offbeat Gem
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-teal-700 ring-2 ring-sage-300" /> Selected
            </span>
          </div>
        </div>

        {/* Selected Destination Preview Card */}
        <aside className="clay flex flex-col overflow-hidden">
          <div className="relative h-52 overflow-hidden">
            {imgError ? (
              <div className="grid h-full w-full place-items-center bg-gradient-to-br from-forest-100 to-sage-200 text-forest-500">
                <ImageOff className="h-8 w-8" />
              </div>
            ) : (
              <img
                src={selected.image}
                alt={selected.name}
                onError={() => setImgError(true)}
                className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/20 to-transparent" />
            <div className="absolute left-4 top-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-forest-700 backdrop-blur">
                {selected.category}
              </span>
              {selected.offbeat && (
                <span className="rounded-full bg-amber-500 px-3 py-1 text-[11px] font-bold text-white shadow">
                  Offbeat Highlight
                </span>
              )}
            </div>
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <h3 className="font-display text-2xl font-bold leading-tight">{selected.name}</h3>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-white/85">
                <MapPin className="h-3.5 w-3.5" /> {selected.district} · {selected.area}
              </p>
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-3.5 p-5">
            <p className="text-sm leading-relaxed text-charcoal/75">{selected.shortDescription}</p>

            <div className="grid grid-cols-2 gap-2.5 rounded-2xl bg-forest-50/70 p-3 text-xs">
              <div>
                <p className="flex items-center gap-1 font-bold text-mountain-500">
                  <Mountain className="h-3.5 w-3.5" /> Altitude
                </p>
                <p className="mt-0.5 font-bold text-charcoal">{selected.altitude}</p>
              </div>
              <div>
                <p className="flex items-center gap-1 font-bold text-mountain-500">
                  <Clock className="h-3.5 w-3.5" /> Best window
                </p>
                <p className="mt-0.5 font-bold text-charcoal">{selected.bestTime}</p>
              </div>
              {selected.id !== 'siliguri' && (
                <div className="col-span-2 border-t border-forest-100 pt-2">
                  <p className="flex items-center gap-1 text-[11px] font-semibold text-charcoal/70">
                    <Navigation className="h-3.5 w-3.5 text-forest-600" />
                    Est. road distance from Siliguri: ~{distFromSiliguri} km (~{Math.floor(driveFromSiliguri / 60)}h {driveFromSiliguri % 60}m)
                  </p>
                </div>
              )}
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-mountain-500">Key highlights</p>
              <ul className="mt-1.5 space-y-1">
                {selected.attractions.slice(0, 2).map((a) => (
                  <li key={a.name} className="text-xs text-charcoal/75">
                    <strong className="text-charcoal">{a.name}</strong> — {a.note}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {selected.tags.slice(0, 3).map((t) => (
                <span key={t} className="rounded-full bg-sage-100 px-2.5 py-0.5 text-[10px] font-bold text-forest-700">
                  {t}
                </span>
              ))}
            </div>

            <div className="mt-auto grid grid-cols-2 gap-2.5 pt-2">
              <Link to={`/destination/${selected.id}`} className="btn-primary !px-4 !py-2.5 text-xs">
                View Guide <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <button
                onClick={() => navigate('/planner', { state: { destinationIds: [selected.id] } })}
                className="btn-secondary !px-4 !py-2.5 text-xs"
              >
                <CalendarRange className="h-3.5 w-3.5" /> Plan Here
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
