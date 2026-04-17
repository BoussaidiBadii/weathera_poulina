from django.db import models
from django.conf import settings


class Depot(models.Model):
    name = models.CharField(max_length=200)
    latitude = models.FloatField()
    longitude = models.FloatField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name

    @property
    def latest_reading(self):
        return self.readings.order_by("-recorded_at").first()

    @property
    def status(self):
        reading = self.latest_reading
        if reading is None:
            return "unknown"
        threshold = getattr(settings, "WEATHER_ALERT_THRESHOLD_CELSIUS", 35)
        return "alert" if reading.temperature >= threshold else "normal"


class SearchHistory(models.Model):
    latitude = models.FloatField()
    longitude = models.FloatField()
    city_name = models.CharField(max_length=300)
    temperature = models.FloatField()
    feels_like = models.FloatField()
    humidity = models.IntegerField()
    wind_speed = models.FloatField()
    pressure = models.IntegerField()
    visibility = models.FloatField(null=True, blank=True)
    description = models.CharField(max_length=200)
    icon_code = models.CharField(max_length=10)
    searched_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-searched_at"]

    def __str__(self):
        return f"{self.city_name} @ {self.searched_at:%Y-%m-%d %H:%M}"


class WeatherReading(models.Model):
    depot = models.ForeignKey(Depot, on_delete=models.CASCADE, related_name="readings")
    temperature = models.FloatField(help_text="Celsius")
    feels_like = models.FloatField(help_text="Celsius")
    humidity = models.IntegerField(help_text="Percent")
    wind_speed = models.FloatField(help_text="km/h")
    pressure = models.IntegerField(help_text="hPa")
    visibility = models.FloatField(help_text="km", null=True, blank=True)
    description = models.CharField(max_length=200)
    icon_code = models.CharField(max_length=10)
    recorded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-recorded_at"]

    def __str__(self):
        return f"{self.depot.name} @ {self.recorded_at:%Y-%m-%d %H:%M} — {self.temperature}°C"
