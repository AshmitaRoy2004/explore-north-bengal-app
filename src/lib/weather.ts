import { useEffect, useState } from 'react';

export interface WeatherNow {
  temp: number;
  feelsLike: number;
  code: number;
  wind: number;
  humidity: number;
  daily: {
    date: string;
    max: number;
    min: number;
    code: number;
    rain: number;
  }[];
}

const CODES: Record<number, string> = {
  0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Freezing fog', 51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle',
  61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 71: 'Light snow', 73: 'Snow', 75: 'Heavy snow',
  80: 'Rain showers', 81: 'Rain showers', 82: 'Violent showers', 95: 'Thunderstorm',
  96: 'Thunderstorm w/ hail', 99: 'Thunderstorm w/ hail',
};

export function weatherText(code: number) {
  return CODES[code] ?? 'Unknown';
}

export type WeatherTheme = 'sunny' | 'cloudy' | 'foggy' | 'rainy';

export function getWeatherTheme(code: number): WeatherTheme {
  if (code === 0 || code === 1) return 'sunny';
  if (code === 2 || code === 3) return 'cloudy';
  if (code === 45 || code === 48) return 'foggy';
  return 'rainy';
}

export const WEATHER_THEME_META: Record<
  WeatherTheme,
  {
    label: string;
    gradient: string;
    badge: string;
    accentText: string;
    tip: string;
    demoTemp: number;
    demoFeelsLike: number;
    demoHumidity: number;
    demoWind: number;
    demoCode: number;
  }
> = {
  sunny: {
    label: 'Crisp & Sunny',
    gradient: 'from-amber-600 via-mountain-600 to-forest-700',
    badge: 'bg-amber-300/25 text-amber-100 border-amber-200/30',
    accentText: 'text-amber-200',
    tip: 'Clear mountain visibility — ideal window for sunrise viewpoints, ridge walks and Kanchenjunga panoramas.',
    demoTemp: 16,
    demoFeelsLike: 15,
    demoHumidity: 48,
    demoWind: 9,
    demoCode: 1,
  },
  cloudy: {
    label: 'Mountain Clouds',
    gradient: 'from-mountain-600 via-forest-700 to-charcoal',
    badge: 'bg-sky-200/20 text-sky-100 border-sky-200/25',
    accentText: 'text-sky-200',
    tip: 'Soft diffused light over the tea slopes — great for photography, estate walks and cosy cafe stops.',
    demoTemp: 13,
    demoFeelsLike: 11,
    demoHumidity: 68,
    demoWind: 12,
    demoCode: 2,
  },
  foggy: {
    label: 'Misty & Foggy',
    gradient: 'from-slate-600 via-mountain-600 to-forest-800',
    badge: 'bg-white/20 text-white border-white/30',
    accentText: 'text-sage-200',
    tip: 'Thick valley mist rolls in fast — carry warm layers, keep buffer time on winding hill roads and savour hot chai.',
    demoTemp: 10,
    demoFeelsLike: 8,
    demoHumidity: 91,
    demoWind: 6,
    demoCode: 45,
  },
  rainy: {
    label: 'Hill Showers',
    gradient: 'from-slate-800 via-mountain-600 to-forest-900',
    badge: 'bg-cyan-300/20 text-cyan-100 border-cyan-200/30',
    accentText: 'text-cyan-200',
    tip: 'Wet trails and roaring cascades — pack a rain shell, waterproof footwear and check road updates before long drives.',
    demoTemp: 11,
    demoFeelsLike: 9,
    demoHumidity: 94,
    demoWind: 16,
    demoCode: 63,
  },
};

export function buildDemoWeather(theme: WeatherTheme = 'cloudy'): WeatherNow {
  const m = WEATHER_THEME_META[theme];
  const base = m.demoTemp;
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  return {
    temp: base,
    feelsLike: m.demoFeelsLike,
    code: m.demoCode,
    wind: m.demoWind,
    humidity: m.demoHumidity,
    daily: days.map((_, i) => ({
      date: new Date(Date.now() + i * 864e5).toISOString().slice(0, 10),
      max: base + (i % 3),
      min: Math.max(2, base - 6 + (i % 2)),
      code: m.demoCode,
      rain: theme === 'rainy' ? 8 + i * 2 : theme === 'foggy' ? 1 : 0,
    })),
  };
}

export function useWeather(lat: number, lng: number) {
  const [data, setData] = useState<WeatherNow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const url =
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
          `&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m` +
          `&daily=weather_code,temperature_2m_max,temperature_2m_min,rain_sum&timezone=auto&forecast_days=5`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`Weather service returned ${res.status}`);
        const json = await res.json();
        if (cancelled) return;
        if (!json?.current || !json?.daily) throw new Error('Unexpected weather response');
        const daily = (json.daily.time as string[]).map((t, i) => ({
          date: t,
          max: Math.round(json.daily.temperature_2m_max[i]),
          min: Math.round(json.daily.temperature_2m_min[i]),
          code: json.daily.weather_code[i],
          rain: json.daily.rain_sum?.[i] ?? 0,
        }));
        setData({
          temp: Math.round(json.current.temperature_2m),
          feelsLike: Math.round(json.current.apparent_temperature),
          code: json.current.weather_code,
          wind: Math.round(json.current.wind_speed_10m),
          humidity: json.current.relative_humidity_2m,
          daily,
        });
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Weather unavailable');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [lat, lng]);

  return { data, loading, error };
}
