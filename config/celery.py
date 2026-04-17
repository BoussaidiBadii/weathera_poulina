import os
from celery import Celery
from celery.schedules import crontab
from django.conf import settings

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

app = Celery("polina_weather")
app.config_from_object("django.conf:settings", namespace="CELERY")
app.autodiscover_tasks()

app.conf.beat_schedule = {
    "refresh-all-depots-weather": {
        "task": "weather.tasks.refresh_all_depots_weather",
        # runs every WEATHER_REFRESH_INTERVAL_MINUTES (default 10 min)
        "schedule": crontab(minute=f"*/{settings.WEATHER_REFRESH_INTERVAL_MINUTES}"),
    },
}
