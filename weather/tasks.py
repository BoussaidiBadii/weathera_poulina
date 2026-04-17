from celery import shared_task
from .models import Depot, WeatherReading
from .services import fetch_weather
import requests


@shared_task(bind=True, max_retries=3, default_retry_delay=60)
def refresh_depot_weather(self, depot_id: int):
    """Fetch and store a fresh weather reading for one depot."""
    try:
        depot = Depot.objects.get(pk=depot_id)
    except Depot.DoesNotExist:
        return

    try:
        weather_data = fetch_weather(depot.latitude, depot.longitude)
        WeatherReading.objects.create(depot=depot, **weather_data)
    except requests.RequestException as exc:
        raise self.retry(exc=exc)


@shared_task
def refresh_all_depots_weather():
    """Scheduled task: refresh weather for every depot."""
    for depot_id in Depot.objects.values_list("id", flat=True):
        refresh_depot_weather.delay(depot_id)
