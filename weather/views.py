import requests
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Depot, WeatherReading, SearchHistory
from .serializers import (
    DepotSerializer,
    WeatherQuerySerializer,
    WeatherReadingSerializer,
    SearchHistorySerializer,
)
from .services import fetch_weather, fetch_weather_with_city, fetch_forecast


# ── Weather lookup (saves to SearchHistory) ────────────────────────────────────

@api_view(["GET"])
def weather_by_coords(request):
    """
    GET /api/weather/?lat=36.8&lon=10.1
    Returns current weather + 3-day forecast. Saves to SearchHistory.
    """
    serializer = WeatherQuerySerializer(data=request.query_params)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    lat = serializer.validated_data["lat"]
    lon = serializer.validated_data["lon"]

    try:
        current = fetch_weather_with_city(lat, lon)
        forecast = fetch_forecast(lat, lon)
    except requests.HTTPError as exc:
        return Response({"error": str(exc)}, status=status.HTTP_502_BAD_GATEWAY)
    except requests.RequestException:
        return Response({"error": "Weather service unreachable."}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

    # Persist every search to the database
    SearchHistory.objects.create(
        latitude=lat,
        longitude=lon,
        city_name=current["city_name"],
        temperature=current["temperature"],
        feels_like=current["feels_like"],
        humidity=current["humidity"],
        wind_speed=current["wind_speed"],
        pressure=current["pressure"],
        visibility=current["visibility"],
        description=current["description"],
        icon_code=current["icon_code"],
    )

    return Response({"current": current, "forecast": forecast})


# ── Search History ─────────────────────────────────────────────────────────────

@api_view(["GET"])
def search_history_list(request):
    """
    GET /api/history/          — all searches, newest first
    GET /api/history/?limit=20 — paginated
    """
    limit = request.query_params.get("limit")
    qs = SearchHistory.objects.all()
    if limit:
        try:
            qs = qs[: int(limit)]
        except (ValueError, TypeError):
            pass
    serializer = SearchHistorySerializer(qs, many=True)
    return Response(serializer.data)


@api_view(["DELETE"])
def search_history_clear(request):
    """DELETE /api/history/clear/ — wipe all history"""
    SearchHistory.objects.all().delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(["DELETE"])
def search_history_delete(request, pk):
    """DELETE /api/history/<id>/ — delete one entry"""
    try:
        entry = SearchHistory.objects.get(pk=pk)
    except SearchHistory.DoesNotExist:
        return Response({"error": "Not found."}, status=status.HTTP_404_NOT_FOUND)
    entry.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


# ── Depots ─────────────────────────────────────────────────────────────────────

@api_view(["GET", "POST"])
def depot_list(request):
    if request.method == "GET":
        depots = Depot.objects.prefetch_related("readings").all()
        serializer = DepotSerializer(depots, many=True)
        return Response(serializer.data)

    serializer = DepotSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    depot = serializer.save()
    try:
        weather_data = fetch_weather(depot.latitude, depot.longitude)
        WeatherReading.objects.create(depot=depot, **weather_data)
    except requests.RequestException:
        pass

    return Response(DepotSerializer(depot).data, status=status.HTTP_201_CREATED)


@api_view(["GET", "DELETE"])
def depot_detail(request, pk):
    try:
        depot = Depot.objects.prefetch_related("readings").get(pk=pk)
    except Depot.DoesNotExist:
        return Response({"error": "Depot not found."}, status=status.HTTP_404_NOT_FOUND)

    if request.method == "DELETE":
        depot.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    return Response(DepotSerializer(depot).data)


@api_view(["GET"])
def depot_history(request, pk):
    try:
        depot = Depot.objects.get(pk=pk)
    except Depot.DoesNotExist:
        return Response({"error": "Depot not found."}, status=status.HTTP_404_NOT_FOUND)

    readings = depot.readings.order_by("-recorded_at")[:48]
    serializer = WeatherReadingSerializer(readings, many=True)
    return Response(serializer.data)


@api_view(["POST"])
def depot_refresh(request, pk):
    try:
        depot = Depot.objects.get(pk=pk)
    except Depot.DoesNotExist:
        return Response({"error": "Depot not found."}, status=status.HTTP_404_NOT_FOUND)

    try:
        weather_data = fetch_weather(depot.latitude, depot.longitude)
        reading = WeatherReading.objects.create(depot=depot, **weather_data)
    except requests.HTTPError as exc:
        return Response({"error": str(exc)}, status=status.HTTP_502_BAD_GATEWAY)
    except requests.RequestException:
        return Response({"error": "Weather service unreachable."}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

    return Response(WeatherReadingSerializer(reading).data)
