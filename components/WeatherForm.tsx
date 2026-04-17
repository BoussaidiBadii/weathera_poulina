'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MapPin, Loader, Clock, X } from 'lucide-react';

export interface SearchEntry {
  lat: number;
  lon: number;
  cityName: string;
  searchedAt: string; // ISO string
}

interface WeatherFormProps {
  onSubmit: (lat: number, lon: number) => Promise<void>;
  isLoading?: boolean;
  history?: SearchEntry[];
  onClearHistory?: () => void;
}

function parsCoord(value: string): number | null {
  // Accept comma as decimal separator too (e.g. "37,034010")
  const normalized = value.trim().replace(',', '.');
  const n = parseFloat(normalized);
  return isNaN(n) ? null : n;
}

export function WeatherForm({
  onSubmit,
  isLoading = false,
  history = [],
  onClearHistory,
}: WeatherFormProps) {
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const lat = parsCoord(latitude);
    const lon = parsCoord(longitude);

    if (lat === null || lon === null) {
      setError('Please enter valid latitude and longitude values.');
      return;
    }
    if (lat < -90 || lat > 90) {
      setError('Latitude must be between -90 and 90.');
      return;
    }
    if (lon < -180 || lon > 180) {
      setError('Longitude must be between -180 and 180.');
      return;
    }

    try {
      await onSubmit(lat, lon);
    } catch {
      setError('Failed to fetch weather data. Please try again.');
    }
  };

  const fillFromHistory = (entry: SearchEntry) => {
    setLatitude(String(entry.lat));
    setLongitude(String(entry.lon));
    setError('');
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) +
      ' · ' + d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  return (
    <div className="space-y-4">
      <div className="bg-white/40 backdrop-blur-md rounded-2xl border border-white/20 p-6 sm:p-8 shadow-xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="latitude" className="block text-sm font-medium text-foreground">
                Latitude
              </label>
              <Input
                id="latitude"
                type="text"
                inputMode="decimal"
                placeholder="e.g. 37.034010"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                disabled={isLoading}
                className="bg-white/60 border-white/30 text-foreground placeholder:text-muted-foreground"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="longitude" className="block text-sm font-medium text-foreground">
                Longitude
              </label>
              <Input
                id="longitude"
                type="text"
                inputMode="decimal"
                placeholder="e.g. 9.652306"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                disabled={isLoading}
                className="bg-white/60 border-white/30 text-foreground placeholder:text-muted-foreground"
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2 h-10 rounded-lg transition-all flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                Fetching...
              </>
            ) : (
              <>
                <MapPin className="w-4 h-4" />
                Get Weather
              </>
            )}
          </Button>
        </form>
      </div>

      {/* ── Search History ── */}
      {history.length > 0 && (
        <div className="bg-white/40 backdrop-blur-md rounded-2xl border border-white/20 p-4 shadow-xl">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Clock className="w-4 h-4 text-primary" />
              Recent Searches
            </div>
            <button
              onClick={onClearHistory}
              className="text-xs text-muted-foreground hover:text-red-600 flex items-center gap-1 transition-colors"
            >
              <X className="w-3 h-3" />
              Clear
            </button>
          </div>
          <ul className="space-y-2">
            {history.map((entry, i) => (
              <li key={i}>
                <button
                  onClick={() => fillFromHistory(entry)}
                  className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/60 transition-colors flex items-center justify-between gap-2 group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                    <div className="min-w-0">
                      <p className="font-medium text-foreground text-sm truncate">
                        {entry.cityName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {entry.lat} · {entry.lon}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap shrink-0">
                    {formatTime(entry.searchedAt)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
