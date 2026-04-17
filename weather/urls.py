from django.urls import path
from . import views

urlpatterns = [
    path("weather/", views.weather_by_coords, name="weather-by-coords"),

    path("history/", views.search_history_list, name="search-history-list"),
    path("history/clear/", views.search_history_clear, name="search-history-clear"),
    path("history/<int:pk>/", views.search_history_delete, name="search-history-delete"),

    path("depots/", views.depot_list, name="depot-list"),
    path("depots/<int:pk>/", views.depot_detail, name="depot-detail"),
    path("depots/<int:pk>/history/", views.depot_history, name="depot-history"),
    path("depots/<int:pk>/refresh/", views.depot_refresh, name="depot-refresh"),
]
