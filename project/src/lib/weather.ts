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
