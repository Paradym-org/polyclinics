from django.urls import path

from .views import LoginView, LogoutView, SessionView, TokenRefreshView


urlpatterns = [
    path("login/", LoginView.as_view(), name="login"),
    path("session/", SessionView.as_view(), name="auth-session"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("logout/", LogoutView.as_view(), name="logout"),
]
