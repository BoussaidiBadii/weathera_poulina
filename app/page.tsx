'use client';

import { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/Header';
import { WeatherForm, SearchEntry } from '@/components/WeatherForm';
import { WeatherCard } from '@/components/WeatherCard';
import { DepotTable } from '@/components/DepotTable';
import { api, WeatherResponse, Depot } from '@/lib/api';

const HISTORY_KEY = 'polina_search_history';
const MAX_HISTORY = 10;

function loadHistory(): SearchEntry[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]');
  } catch {
    return [];
  }
}

function saveHistory(entries: SearchEntry[]) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
}

export default function WeatherDashboard() {
  const [weatherData, setWeatherData] = useState<WeatherResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<SearchEntry[]>([]);

  const [depots, setDepots] = useState<Depot[]>([]);
  const [depotsLoading, setDepotsLoading] = useState(true);
  const [depotsError, setDepotsError] = useState<string | null>(null);

  // Load history from localStorage on mount (client-only)
  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  const loadDepots = useCallback(async () => {
    setDepotsLoading(true);
    setDepotsError(null);
    try {
      const data = await api.getDepots();
      setDepots(data);
    } catch (err) {
      setDepotsError(err instanceof Error ? err.message : 'Failed to load depots');
    } finally {
      setDepotsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDepots();
  }, [loadDepots]);

  const fetchWeather = async (lat: number, lon: number) => {
    setIsLoading(true);
    try {
      const data = await api.getWeather(lat, lon);
      setWeatherData(data);

      // Prepend to history, deduplicate by lat+lon, cap at MAX_HISTORY
      const entry: SearchEntry = {
        lat,
        lon,
        cityName: data.current.city_name,
        searchedAt: new Date().toISOString(),
      };
      const filtered = history.filter(
        (h) => !(h.lat === lat && h.lon === lon)
      );
      const next = [entry, ...filtered].slice(0, MAX_HISTORY);
      setHistory(next);
      saveHistory(next);
    } finally {
      setIsLoading(false);
    }
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem(HISTORY_KEY);
  };

  const handleAddDepot = async (name: string, latitude: number, longitude: number) => {
    const depot = await api.createDepot({ name, latitude, longitude });
    setDepots((prev) => [...prev, depot]);
  };

  const handleRemoveDepot = async (id: number) => {
    await api.deleteDepot(id);
    setDepots((prev) => prev.filter((d) => d.id !== id));
  };

  const handleRefreshDepot = async (id: number) => {
    await api.refreshDepot(id);
    await loadDepots();
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-background via-blue-50 to-background">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="space-y-8 sm:space-y-12">
          <section className="animate-in fade-in duration-500">
            <WeatherForm
              onSubmit={fetchWeather}
              isLoading={isLoading}
              history={history}
              onClearHistory={clearHistory}
            />
          </section>

          {weatherData && (
            <section className="animate-in fade-in duration-500">
              <WeatherCard current={weatherData.current} forecast={weatherData.forecast} />
            </section>
          )}

          <section className="animate-in fade-in duration-500">
            {depotsError && (
              <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
                {depotsError} —{' '}
                <button className="underline" onClick={loadDepots}>
                  retry
                </button>
              </div>
            )}
            <DepotTable
              depots={depots}
              isLoading={depotsLoading}
              onAddDepot={handleAddDepot}
              onRemoveDepot={handleRemoveDepot}
              onRefreshDepot={handleRefreshDepot}
            />
          </section>
        </div>
      </main>

      <footer className="border-t border-border bg-background/80 mt-12 sm:mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-center text-muted-foreground text-sm">
            Polina Group Weather Monitoring System • Powered by Django + OpenWeatherMap
          </p>
        </div>
      </footer>
    </div>
  );
}
