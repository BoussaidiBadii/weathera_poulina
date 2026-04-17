from django.core.management.base import BaseCommand
from weather.models import Depot


DEPOTS = [
    {"name": "Main Warehouse - Tunis", "latitude": 36.8065, "longitude": 10.1815},
    {"name": "Distribution Center - Sousse", "latitude": 35.8245, "longitude": 10.6369},
    {"name": "Storage Facility - Sfax", "latitude": 34.7405, "longitude": 10.7671},
]


class Command(BaseCommand):
    help = "Seed the database with the default Polina depot locations"

    def handle(self, *args, **options):
        for data in DEPOTS:
            depot, created = Depot.objects.get_or_create(name=data["name"], defaults=data)
            if created:
                self.stdout.write(self.style.SUCCESS(f"Created: {depot.name}"))
            else:
                self.stdout.write(f"Already exists: {depot.name}")
