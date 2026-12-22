from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import AdminLoginView, AdminLogoutView, AdminMeView

urlpatterns = [
    path("login/", AdminLoginView.as_view(), name="admin-login"),
    path("logout/", AdminLogoutView.as_view(), name="admin-logout"),
    path("refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("me/", AdminMeView.as_view(), name="admin-me"),
]
