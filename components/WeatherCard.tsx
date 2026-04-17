'use client';

import { Droplets, Wind, Eye, Gauge } from 'lucide-react';
import { CurrentWeather, ForecastDay } from '@/lib/api';

interface WeatherCardProps {
  current: CurrentWeather;
  forecast: ForecastDay[];
}

function weatherEmoji(description: string): string {
  const d = description.toLowerCase();
  if (d.includes('thunder') || d.includes('storm')) return '⛈️';
  if (d.includes('drizzle')) return '🌦️';
  if (d.includes('rain')) return '🌧️';
  if (d.includes('snow')) return '❄️';
  if (d.includes('mist') || d.includes('fog') || d.includes('haze')) return '🌫️';
  if (d.includes('cloud')) return '☁️';
  if (d.includes('clear') || d.includes('sunny')) return '☀️';
  return '🌤️';
}

function formatDate(dateStr: string): { day: string; weekday: string } {
  const date = new Date(dateStr + 'T12:00:00');
  return {
    weekday: date.toLocaleDateString('en-US', { weekday: 'short' }),
    day: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  };
}

export function WeatherCard({ current, forecast }: WeatherCardProps) {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">

      {/* ── Current weather ── */}
      <div className="bg-linear-to-br from-primary/20 to-accent/20 backdrop-blur-md rounded-3xl border border-white/30 p-8 shadow-2xl">
        <div className="text-center">
          <div className="text-6xl sm:text-7xl mb-4">{weatherEmoji(current.description)}</div>

          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-1">
            {current.city_name}
          </h2>
          <p className="text-lg text-muted-foreground capitalize mb-6">
            {current.description}
          </p>

          <div className="flex items-baseline justify-center gap-2">
            <span className="text-7xl sm:text-8xl font-bold text-primary">
              {Math.round(current.temperature)}°
            </span>
            <span className="text-2xl text-muted-foreground">C</span>
          </div>
          <p className="text-sm text-muted-foreground mt-4">
            Feels like {Math.round(current.feels_like)}°C
          </p>
        </div>
      </div>

      {/* ── Stats grid ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white/40 backdrop-blur-md rounded-2xl border border-white/20 p-4 sm:p-6 shadow-lg hover:shadow-xl transition-shadow">
          <div className="flex items-center gap-2 mb-3">
            <Droplets className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium text-muted-foreground">Humidity</span>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-foreground">{current.humidity}%</p>
        </div>

        <div className="bg-white/40 backdrop-blur-md rounded-2xl border border-white/20 p-4 sm:p-6 shadow-lg hover:shadow-xl transition-shadow">
          <div className="flex items-center gap-2 mb-3">
            <Wind className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium text-muted-foreground">Wind</span>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-foreground">
            {current.wind_speed} <span className="text-sm">km/h</span>
          </p>
        </div>

        <div className="bg-white/40 backdrop-blur-md rounded-2xl border border-white/20 p-4 sm:p-6 shadow-lg hover:shadow-xl transition-shadow">
          <div className="flex items-center gap-2 mb-3">
            <Gauge className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium text-muted-foreground">Pressure</span>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-foreground">
            {current.pressure} <span className="text-sm">mb</span>
          </p>
        </div>

        <div className="bg-white/40 backdrop-blur-md rounded-2xl border border-white/20 p-4 sm:p-6 shadow-lg hover:shadow-xl transition-shadow">
          <div className="flex items-center gap-2 mb-3">
            <Eye className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium text-muted-foreground">Visibility</span>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-foreground">
            {current.visibility} <span className="text-sm">km</span>
          </p>
        </div>
      </div>

      {/* ── 3-day forecast ── */}
      {forecast.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-3">3-Day Forecast</h3>
          <div className="grid grid-cols-3 gap-4">
            {forecast.map((day) => {
              const { weekday, day: dayLabel } = formatDate(day.date);
              return (
                <div
                  key={day.date}
                  className="bg-white/40 backdrop-blur-md rounded-2xl border border-white/20 p-4 sm:p-6 shadow-lg text-center"
                >
                  <p className="font-semibold text-foreground text-sm">{weekday}</p>
                  <p className="text-xs text-muted-foreground mb-3">{dayLabel}</p>
                  <div className="text-4xl mb-3">{weatherEmoji(day.description)}</div>
                  <p className="text-xs text-muted-foreground capitalize mb-2">{day.description}</p>
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-lg font-bold text-foreground">{Math.round(day.temp_max)}°</span>
                    <span className="text-sm text-muted-foreground">{Math.round(day.temp_min)}°</span>
                  </div>
                  <div className="mt-3 pt-3 border-t border-white/20 grid grid-cols-2 gap-1 text-xs text-muted-foreground">
                    <span>{day.humidity}% 💧</span>
                    <span>{day.wind_speed} km/h 💨</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
