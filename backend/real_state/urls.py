from django.urls import path

from .create_view import RealStateCreateView
from .read_views import RealStateDetailView, RealStateListView
from .interest_view import InterestCreateView, InterestListView


urlpatterns = [
    path("real-states/", RealStateListView.as_view(), name="real-state-list"),
    path("real-states/create/", RealStateCreateView.as_view(), name="real-state-create"),
    path("real-states/<int:pk>/", RealStateDetailView.as_view(), name="real-state-detail"),
    path("interests/", InterestCreateView.as_view(), name="interest-create"),
    path("interests/manage/", InterestListView.as_view(), name="interest-list"),
]
