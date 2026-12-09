import { useEffect, useMemo } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export interface MapPoint {
  id: string;
  name: string;
  lat: number;
  lng: number;
  kind?: 'start' | 'stop';
}

interface Props {
  points: MapPoint[];
  /** Ordered route polylines: [coords, distanceKm|null][] */
  route?: [L.LatLngExpression[], number | null];
  fitAll?: boolean;
  className?: string;
  zoom?: number;
  onMarkerClick?: (id: string) => void;
}

export function NBMap({ points, route, fitAll = true, className = 'h-[420px]', zoom = 8, onMarkerClick }: Props) {
  const containerId = useMemo(() => `nbmap-${Math.random().toString(36).slice(2, 9)}`, []);
  const pointsKey = useMemo(() => points.map((p) => p.id).join('|'), [points]);
  const routeKey = useMemo(() => (route ? route[0].length : 0), [route]);

  useEffect(() => {
    const map = L.map(containerId, { scrollWheelZoom: false, attributionControl: true });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const bounds: L.LatLngExpression[] = [];

    points.forEach((p) => {
      const icon = L.divIcon({
        className: 'nb-marker',
        html: `<span class="nb-marker-pin ${p.kind === 'start' ? 'is-start' : p.kind === 'stop' ? 'is-stop' : ''}"><span class="nb-marker-label">·</span></span>`,
        iconSize: [16, 16],
        iconAnchor: [8, 15],
      });
      const marker = L.marker([p.lat, p.lng], { icon }).addTo(map);
      marker.bindTooltip(p.name, { direction: 'top', offset: [0, -14], className: 'font-semibold' });
      if (onMarkerClick) marker.on('click', () => onMarkerClick(p.id));
      bounds.push([p.lat, p.lng]);
    });

    if (route && route[0].length > 1) {
      L.polyline(route[0], { color: '#174D38', weight: 4, opacity: 0.85 }).addTo(map);
      bounds.push(...route[0]);
    }

    if (fitAll && bounds.length > 0) {
      map.fitBounds(L.latLngBounds(bounds).pad(0.18));
    } else if (bounds.length === 1) {
      map.setView(bounds[0], zoom);
    } else if (bounds.length === 0) {
      map.setView([27.0, 88.6], zoom);
    }

    return () => {
      map.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerId, pointsKey, routeKey, fitAll]);

  return <div id={containerId} className={`${className} rounded-3xl z-0`} />;
}
