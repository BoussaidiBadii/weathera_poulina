'use client';

import { useState, useEffect, useCallback } from 'react';
import { api, SearchHistoryEntry } from '@/lib/api';
import {
  Thermometer, Droplets, Wind, Gauge, Eye,
  Trash2, Trash, Loader, MapPin, RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';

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

function formatDateTime(iso: string) {
  const d = new Date(iso);
  return {
    date: d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    time: d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  };
}

export default function HistoryPage() {
  const [entries, setEntries] = useState<SearchHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [clearing, setClearing] = useState(false);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setEntries(await api.getHistory());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load history');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id: number) => {
    setDeletingId(id);
    try {
      await api.deleteHistoryEntry(id);
      setEntries((prev) => prev.filter((e) => e.id !== id));
    } finally {
      setDeletingId(null);
    }
  };

  const handleClear = async () => {
    if (!confirm('Delete all search history?')) return;
    setClearing(true);
    try {
      await api.clearHistory();
      setEntries([]);
    } finally {
      setClearing(false);
    }
  };

  const filtered = entries.filter((e) =>
    e.city_name.toLowerCase().includes(search.toLowerCase()) ||
    String(e.latitude).includes(search) ||
    String(e.longitude).includes(search)
  );

  return (
    <div className="min-h-screen bg-linear-to-br from-background via-blue-50 to-background">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">

        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Search History</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Every weather lookup stored in the database — {entries.length} total entries
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={load}
              disabled={loading}
              className="h-9 gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              variant="destructive"
              onClick={handleClear}
              disabled={clearing || entries.length === 0}
              className="h-9 gap-2"
            >
              {clearing ? <Loader className="w-4 h-4 animate-spin" /> : <Trash className="w-4 h-4" />}
              Clear All
            </Button>
          </div>
        </div>

        {/* Search filter */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Filter by city, latitude or longitude…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-80 px-4 py-2 rounded-xl border border-white/30 bg-white/50 backdrop-blur-md text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>

        {/* States */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
            {error} —{' '}
            <button className="underline" onClick={load}>retry</button>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-24 text-muted-foreground gap-3">
            <Loader className="w-6 h-6 animate-spin" />
            Loading history…
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24 text-muted-foreground">
            {search ? 'No results match your filter.' : 'No searches yet — go to Dashboard and look up a location!'}
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden lg:block bg-white/40 backdrop-blur-md rounded-2xl border border-white/20 overflow-hidden shadow-xl">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/20 bg-white/30 text-left">
                    <th className="px-5 py-3 font-semibold text-foreground">#</th>
                    <th className="px-5 py-3 font-semibold text-foreground">Location</th>
                    <th className="px-5 py-3 font-semibold text-foreground">Coordinates</th>
                    <th className="px-5 py-3 font-semibold text-foreground">Condition</th>
                    <th className="px-5 py-3 font-semibold text-foreground">Temp</th>
                    <th className="px-5 py-3 font-semibold text-foreground">Humidity</th>
                    <th className="px-5 py-3 font-semibold text-foreground">Wind</th>
                    <th className="px-5 py-3 font-semibold text-foreground">Pressure</th>
                    <th className="px-5 py-3 font-semibold text-foreground">Visibility</th>
                    <th className="px-5 py-3 font-semibold text-foreground">Searched At</th>
                    <th className="px-5 py-3 font-semibold text-foreground">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((entry, idx) => {
                    const { date, time } = formatDateTime(entry.searched_at);
                    return (
                      <tr
                        key={entry.id}
                        className="border-b border-white/10 hover:bg-white/20 transition-colors"
                      >
                        <td className="px-5 py-3 text-muted-foreground">{idx + 1}</td>
                        <td className="px-5 py-3 font-medium text-foreground">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{weatherEmoji(entry.description)}</span>
                            {entry.city_name}
                          </div>
                        </td>
                        <td className="px-5 py-3 text-muted-foreground font-mono text-xs">
                          <div>{entry.latitude}</div>
                          <div>{entry.longitude}</div>
                        </td>
                        <td className="px-5 py-3 text-foreground capitalize">{entry.description}</td>
                        <td className="px-5 py-3 font-bold text-foreground">{Math.round(entry.temperature)}°C</td>
                        <td className="px-5 py-3 text-foreground">{entry.humidity}%</td>
                        <td className="px-5 py-3 text-foreground">{entry.wind_speed} km/h</td>
                        <td className="px-5 py-3 text-foreground">{entry.pressure} mb</td>
                        <td className="px-5 py-3 text-foreground">{entry.visibility} km</td>
                        <td className="px-5 py-3 text-muted-foreground text-xs">
                          <div className="font-medium">{date}</div>
                          <div>{time}</div>
                        </td>
                        <td className="px-5 py-3">
                          <button
                            onClick={() => handleDelete(entry.id)}
                            disabled={deletingId === entry.id}
                            className="text-red-500 hover:text-red-700 p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                            aria-label="Delete entry"
                          >
                            {deletingId === entry.id
                              ? <Loader className="w-4 h-4 animate-spin" />
                              : <Trash2 className="w-4 h-4" />}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="lg:hidden space-y-4">
              {filtered.map((entry, idx) => {
                const { date, time } = formatDateTime(entry.searched_at);
                return (
                  <div
                    key={entry.id}
                    className="bg-white/40 backdrop-blur-md rounded-2xl border border-white/20 p-4 shadow-lg"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{weatherEmoji(entry.description)}</span>
                        <div>
                          <p className="font-semibold text-foreground">{entry.city_name}</p>
                          <p className="text-xs text-muted-foreground font-mono">
                            {entry.latitude} · {entry.longitude}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDelete(entry.id)}
                        disabled={deletingId === entry.id}
                        className="text-red-500 hover:text-red-700 p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        {deletingId === entry.id
                          ? <Loader className="w-4 h-4 animate-spin" />
                          : <Trash2 className="w-4 h-4" />}
                      </button>
                    </div>

                    <p className="text-sm text-muted-foreground capitalize mb-3">{entry.description}</p>

                    <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                      <div className="flex items-center gap-1.5">
                        <Thermometer className="w-3.5 h-3.5 text-primary" />
                        <span className="font-bold text-foreground">{Math.round(entry.temperature)}°C</span>
                        <span className="text-muted-foreground text-xs">/ {Math.round(entry.feels_like)}°C</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Droplets className="w-3.5 h-3.5 text-blue-500" />
                        <span className="text-foreground">{entry.humidity}%</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Wind className="w-3.5 h-3.5 text-cyan-500" />
                        <span className="text-foreground">{entry.wind_speed} km/h</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Gauge className="w-3.5 h-3.5 text-purple-500" />
                        <span className="text-foreground">{entry.pressure} mb</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5 text-green-500" />
                        <span className="text-foreground">{entry.visibility} km</span>
                      </div>
                    </div>

                    <div className="text-xs text-muted-foreground border-t border-white/20 pt-2">
                      {date} at {time}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Stats summary */}
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Total Searches', value: entries.length },
                { label: 'Unique Cities', value: new Set(entries.map((e) => e.city_name)).size },
                {
                  label: 'Avg Temperature',
                  value: `${(entries.reduce((s, e) => s + e.temperature, 0) / entries.length).toFixed(1)}°C`,
                },
                {
                  label: 'Hottest Search',
                  value: `${Math.round(Math.max(...entries.map((e) => e.temperature)))}°C`,
                },
              ].map(({ label, value }) => (
                <div key={label} className="bg-white/40 backdrop-blur-md rounded-2xl border border-white/20 p-4 shadow text-center">
                  <p className="text-2xl font-bold text-primary">{value}</p>
                  <p className="text-xs text-muted-foreground mt-1">{label}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
