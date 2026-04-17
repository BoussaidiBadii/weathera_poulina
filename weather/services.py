import requests
from django.conf import settings


def fetch_weather(lat: float, lon: float) -> dict:
    """
    Current weather + city name from OpenWeatherMap.
    Returns a normalised dict ready to be stored as WeatherReading.
    """
    url = f"{settings.OPENWEATHER_BASE_URL}/weather"
    params = {
        "lat": lat,
        "lon": lon,
        "appid": settings.OPENWEATHER_API_KEY,
        "units": "metric",
    }
    response = requests.get(url, params=params, timeout=10)
    response.raise_for_status()
    data = response.json()

    return {
        "temperature": data["main"]["temp"],
        "feels_like": data["main"]["feels_like"],
        "humidity": data["main"]["humidity"],
        "wind_speed": round(data["wind"]["speed"] * 3.6, 1),  # m/s → km/h
        "pressure": data["main"]["pressure"],
        "visibility": round(data.get("visibility", 0) / 1000, 1),  # m → km
        "description": data["weather"][0]["description"].capitalize(),
        "icon_code": data["weather"][0]["icon"],
    }


def fetch_weather_with_city(lat: float, lon: float) -> dict:
    """
    Like fetch_weather but also returns city_name and country.
    Used by the /api/weather/ endpoint (not stored in DB).
    """
    url = f"{settings.OPENWEATHER_BASE_URL}/weather"
    params = {
        "lat": lat,
        "lon": lon,
        "appid": settings.OPENWEATHER_API_KEY,
        "units": "metric",
    }
    response = requests.get(url, params=params, timeout=10)
    response.raise_for_status()
    data = response.json()

    city = data.get("name", "")
    country = data.get("sys", {}).get("country", "")
    city_name = f"{city}, {country}" if city and country else city or f"{lat:.4f}, {lon:.4f}"

    return {
        "city_name": city_name,
        "temperature": data["main"]["temp"],
        "feels_like": data["main"]["feels_like"],
        "humidity": data["main"]["humidity"],
        "wind_speed": round(data["wind"]["speed"] * 3.6, 1),
        "pressure": data["main"]["pressure"],
        "visibility": round(data.get("visibility", 0) / 1000, 1),
        "description": data["weather"][0]["description"].capitalize(),
        "icon_code": data["weather"][0]["icon"],
    }


def fetch_forecast(lat: float, lon: float) -> list:
    """
    3-day daily forecast using the 5-day/3h forecast endpoint.
    Groups 3-hourly slots by date, picks the midday slot for each day,
    skips today (index 0) and returns the next 3 days.
    """
    url = f"{settings.OPENWEATHER_BASE_URL}/forecast"
    params = {
        "lat": lat,
        "lon": lon,
        "appid": settings.OPENWEATHER_API_KEY,
        "units": "metric",
        "cnt": 40,  # max slots (~5 days)
    }
    response = requests.get(url, params=params, timeout=10)
    response.raise_for_status()
    data = response.json()

    # Group by date string (YYYY-MM-DD)
    days: dict[str, list] = {}
    for slot in data["list"]:
        date = slot["dt_txt"][:10]
        days.setdefault(date, []).append(slot)

    sorted_dates = sorted(days.keys())
    # skip today, take next 3
    future_dates = sorted_dates[1:4]

    result = []
    for date in future_dates:
        slots = days[date]
        # prefer the slot closest to 12:00, fall back to first
        midday = next(
            (s for s in slots if "12:00" in s["dt_txt"]),
            slots[len(slots) // 2],
        )
        result.append({
            "date": date,
            "temp_min": round(min(s["main"]["temp_min"] for s in slots), 1),
            "temp_max": round(max(s["main"]["temp_max"] for s in slots), 1),
            "temperature": round(midday["main"]["temp"], 1),
            "feels_like": round(midday["main"]["feels_like"], 1),
            "humidity": midday["main"]["humidity"],
            "wind_speed": round(midday["wind"]["speed"] * 3.6, 1),
            "pressure": midday["main"]["pressure"],
            "description": midday["weather"][0]["description"].capitalize(),
            "icon_code": midday["weather"][0]["icon"],
        })

    return result
