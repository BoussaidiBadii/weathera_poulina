const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api";

export interface CurrentWeather {
  city_name: string;
  temperature: number;
  feels_like: number;
  humidity: number;
  wind_speed: number;
  pressure: number;
  visibility: number;
  description: string;
  icon_code: string;
}

export interface ForecastDay {
  date: string;
  temp_min: number;
  temp_max: number;
  temperature: number;
  feels_like: number;
  humidity: number;
  wind_speed: number;
  pressure: number;
  description: string;
  icon_code: string;
}

export interface WeatherResponse {
  current: CurrentWeather;
  forecast: ForecastDay[];
}

export interface SearchHistoryEntry {
  id: number;
  latitude: number;
  longitude: number;
  city_name: string;
  temperature: number;
  feels_like: number;
  humidity: number;
  wind_speed: number;
  pressure: number;
  visibility: number;
  description: string;
  icon_code: string;
  searched_at: string;
}

export interface WeatherReading {
  id: number;
  temperature: number;
  feels_like: number;
  humidity: number;
  wind_speed: number;
  pressure: number;
  visibility: number;
  description: string;
  icon_code: string;
  recorded_at: string;
}

export interface Depot {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  status: "normal" | "alert" | "unknown";
  latest_reading: WeatherReading | null;
  created_at: string;
  updated_at: string;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  getWeather: (lat: number, lon: number) =>
    request<WeatherResponse>(`/weather/?lat=${lat}&lon=${lon}`),

  getHistory: () => request<SearchHistoryEntry[]>("/history/"),
  clearHistory: () => request<void>("/history/clear/", { method: "DELETE" }),
  deleteHistoryEntry: (id: number) =>
    request<void>(`/history/${id}/`, { method: "DELETE" }),

  getDepots: () => request<Depot[]>("/depots/"),
  createDepot: (data: { name: string; latitude: number; longitude: number }) =>
    request<Depot>("/depots/", { method: "POST", body: JSON.stringify(data) }),
  deleteDepot: (id: number) =>
    request<void>(`/depots/${id}/`, { method: "DELETE" }),
  refreshDepot: (id: number) =>
    request<WeatherReading>(`/depots/${id}/refresh/`, { method: "POST" }),
  getDepotHistory: (id: number) =>
    request<WeatherReading[]>(`/depots/${id}/history/`),
};
