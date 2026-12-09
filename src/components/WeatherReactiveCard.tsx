import { useState } from 'react';
import {
  Sun, Cloud, CloudFog, CloudRain, Wind, Droplets, AlertTriangle, RefreshCw, Radio, Eye,
} from 'lucide-react';
import {
  buildDemoWeather,
  getWeatherTheme,
  useWeather,
  WEATHER_THEME_META,
  weatherText,
  type WeatherTheme,
} from '../lib/weather';

const THEME_ICONS: Record<WeatherTheme, typeof Sun> = {
  sunny: Sun,
  cloudy: Cloud,
  foggy: CloudFog,
  rainy: CloudRain,
};

interface Props {
  lat: number;
  lng: number;
  locationName: string;
  compact?: boolean;
  onThemeChange?: (theme: WeatherTheme, isDemo: boolean) => void;
}

export function WeatherReactiveCard({ lat, lng, locationName, compact = false, onThemeChange }: Props) {
  const { data: liveWeather, loading, error } = useWeather(lat, lng);
  const [previewTheme, setPreviewTheme] = useState<WeatherTheme | 'live'>('live');
  const [retryKey, setRetryKey] = useState(0);

  const usingLive = previewTheme === 'live' && Boolean(liveWeather) && !error;
  const activeTheme: WeatherTheme =
    previewTheme !== 'live'
      ? previewTheme
      : liveWeather
        ? getWeatherTheme(liveWeather.code)
        : 'cloudy';

  const weather = usingLive && liveWeather ? liveWeather : buildDemoWeather(activeTheme);
  const meta = WEATHER_THEME_META[activeTheme];
  const Icon = THEME_ICONS[activeTheme];

  const handleSelectPreview = (mode: WeatherTheme | 'live') => {
    setPreviewTheme(mode);
    const nextTheme =
      mode === 'live' ? (liveWeather ? getWeatherTheme(liveWeather.code) : 'cloudy') : mode;
    onThemeChange?.(nextTheme, mode !== 'live' || !liveWeather);
  };

  return (
    <div
      key={retryKey}
      className={`relative overflow-hidden rounded-4xl bg-gradient-to-br ${meta.gradient} p-6 text-white shadow-clay transition-all duration-700`}
    >
      {/* Weather-reactive subtle ambient layers */}
      {activeTheme === 'sunny' && (
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-amber-300/30 blur-2xl animate-pulse" />
      )}
      {activeTheme === 'cloudy' && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white/15 to-transparent animate-mist-drift" />
      )}
      {activeTheme === 'foggy' && (
        <>
          <div className="pointer-events-none absolute -inset-x-8 top-6 h-24 rounded-full bg-white/20 blur-2xl animate-mist-drift" />
          <div className="pointer-events-none absolute -inset-x-8 bottom-4 h-20 rounded-full bg-white/15 blur-xl animate-mist-drift" style={{ animationDelay: '3s' }} />
        </>
      )}
      {activeTheme === 'rainy' && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-45" aria-hidden="true">
          {[12, 26, 41, 57, 72, 86].map((left, idx) => (
            <span
              key={left}
              className="weather-rain-line absolute top-0 h-12 w-px bg-gradient-to-b from-transparent via-cyan-200 to-transparent"
              style={{ left: `${left}%`, animationDelay: `${idx * 0.22}s` }}
            />
          ))}
        </div>
      )}

      <div className="relative z-10">
        {/* Source status badge: strictly separates Live vs Demo */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${meta.badge}`}>
            <Icon className="h-3.5 w-3.5" />
            {meta.label}
          </span>

          {usingLive ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-100 border border-emerald-300/30">
              <Radio className="h-3 w-3 animate-pulse" /> Live · Open-Meteo
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/25 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-100 border border-amber-200/35">
              <AlertTriangle className="h-3 w-3" />
              {previewTheme !== 'live' ? 'Demo Theme Preview' : 'Demo Data · Offline Fallback'}
            </span>
          )}
        </div>

        <p className="mt-3 text-xs font-semibold text-white/75">{locationName}</p>

        {loading && previewTheme === 'live' ? (
          <div className="mt-3 space-y-3">
            <div className="h-12 w-28 animate-pulse rounded-2xl bg-white/20" />
            <div className="h-4 w-48 animate-pulse rounded-xl bg-white/15" />
          </div>
        ) : (
          <>
            <div className="mt-2 flex items-end justify-between gap-4">
              <div className="flex items-end gap-3">
                <span className="font-display text-5xl font-bold leading-none">{weather.temp}°</span>
                <div className="pb-1">
                  <p className="text-sm font-bold text-white">
                    {usingLive ? weatherText(weather.code) : `${weatherText(weather.code)} (demo)`}
                  </p>
                  <p className="text-xs text-white/75">Feels like {weather.feelsLike}°</p>
                </div>
              </div>
              <Icon className={`h-11 w-11 shrink-0 ${meta.accentText} opacity-90`} />
            </div>

            <div className="mt-3 flex flex-wrap gap-4 text-xs text-white/80">
              <span className="flex items-center gap-1.5">
                <Droplets className="h-3.5 w-3.5" /> Humidity {weather.humidity}%
              </span>
              <span className="flex items-center gap-1.5">
                <Wind className="h-3.5 w-3.5" /> Wind {weather.wind} km/h
              </span>
            </div>

            {!compact && (
              <div className="mt-4 grid grid-cols-5 gap-1.5">
                {weather.daily.map((day) => (
                  <div key={day.date} className="rounded-2xl bg-white/10 p-2 text-center backdrop-blur-sm">
                    <p className="text-[10px] font-bold text-white/75">
                      {new Date(day.date).toLocaleDateString('en-IN', { weekday: 'short' })}
                    </p>
                    <p className="mt-1 text-xs font-bold">{day.max}°</p>
                    <p className="text-[10px] text-white/65">{day.min}°</p>
                    <p className={`text-[10px] ${meta.accentText}`}>
                      {usingLive ? (day.rain > 0 ? `${day.rain}mm` : '—') : 'demo'}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <p className="mt-4 rounded-2xl bg-white/10 p-3 text-xs leading-relaxed text-white/90 backdrop-blur-sm">
              {usingLive && weather.daily.some((x) => x.rain > 2)
                ? 'Rain expected in the coming days — pack a rain shell and waterproof footwear.'
                : meta.tip}
            </p>
          </>
        )}

        {/* Interactive Weather Theme Previewer */}
        <div className="mt-4 border-t border-white/15 pt-3">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-white/70">
              <Eye className="h-3 w-3" /> Weather theme
            </span>
            {error && (
              <button
                onClick={() => {
                  setPreviewTheme('live');
                  setRetryKey((k) => k + 1);
                }}
                className="inline-flex items-center gap-1 text-[10px] font-bold text-white/85 underline underline-offset-2 hover:text-white"
              >
                <RefreshCw className="h-3 w-3" /> Retry live
              </button>
            )}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(
              [
                { id: 'live', label: liveWeather ? 'Live' : 'Auto' },
                { id: 'sunny', label: 'Sunny (Demo)' },
                { id: 'cloudy', label: 'Cloudy (Demo)' },
                { id: 'foggy', label: 'Foggy (Demo)' },
                { id: 'rainy', label: 'Rainy (Demo)' },
              ] as { id: WeatherTheme | 'live'; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                onClick={() => handleSelectPreview(opt.id)}
                className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition ${
                  previewTheme === opt.id
                    ? 'bg-white text-forest-800 shadow-sm'
                    : 'bg-white/15 text-white/85 hover:bg-white/25'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
