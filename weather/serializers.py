from rest_framework import serializers
from .models import Depot, WeatherReading, SearchHistory


class WeatherReadingSerializer(serializers.ModelSerializer):
    class Meta:
        model = WeatherReading
        fields = [
            "id",
            "temperature",
            "feels_like",
            "humidity",
            "wind_speed",
            "pressure",
            "visibility",
            "description",
            "icon_code",
            "recorded_at",
        ]


class DepotSerializer(serializers.ModelSerializer):
    latest_reading = WeatherReadingSerializer(read_only=True)
    status = serializers.CharField(read_only=True)

    class Meta:
        model = Depot
        fields = [
            "id",
            "name",
            "latitude",
            "longitude",
            "status",
            "latest_reading",
            "created_at",
            "updated_at",
        ]

    def validate_latitude(self, value):
        if not -90 <= value <= 90:
            raise serializers.ValidationError("Latitude must be between -90 and 90.")
        return value

    def validate_longitude(self, value):
        if not -180 <= value <= 180:
            raise serializers.ValidationError("Longitude must be between -180 and 180.")
        return value


class SearchHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = SearchHistory
        fields = [
            "id",
            "latitude",
            "longitude",
            "city_name",
            "temperature",
            "feels_like",
            "humidity",
            "wind_speed",
            "pressure",
            "visibility",
            "description",
            "icon_code",
            "searched_at",
        ]


class WeatherQuerySerializer(serializers.Serializer):
    lat = serializers.FloatField()
    lon = serializers.FloatField()

    def validate_lat(self, value):
        if not -90 <= value <= 90:
            raise serializers.ValidationError("Latitude must be between -90 and 90.")
        return value

    def validate_lon(self, value):
        if not -180 <= value <= 180:
            raise serializers.ValidationError("Longitude must be between -180 and 180.")
        return value
