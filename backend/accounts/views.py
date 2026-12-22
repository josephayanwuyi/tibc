from datetime import timedelta

from django.contrib.auth import authenticate, get_user_model
from django.db.models import Q
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from config.permissions import IsAdminStaff
from .serializers import AdminLoginSerializer, AdminUserSerializer

User = get_user_model()


class AdminLoginView(APIView):
    """
    Authenticate an authorized parish administrator.
    Public administrator registration is intentionally not provided.
    """

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = AdminLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        identifier = serializer.validated_data["email"].strip()
        password = serializer.validated_data["password"]
        remember_me = serializer.validated_data.get("remember_me", True)

        user_obj = User.objects.filter(
            Q(email__iexact=identifier) | Q(username__iexact=identifier)
        ).first()

        if user_obj is None:
            return Response(
                {"detail": "Invalid email or password."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        user = authenticate(request, username=user_obj.username, password=password)
        if user is None or not user.is_active or not (user.is_staff or user.is_superuser):
            return Response(
                {"detail": "Invalid credentials or insufficient administrative permissions."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        refresh = RefreshToken.for_user(user)
        if not remember_me:
            refresh.set_exp(lifetime=timedelta(hours=8))

        return Response(
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": AdminUserSerializer(user).data,
            },
            status=status.HTTP_200_OK,
        )


class AdminLogoutView(APIView):
    permission_classes = [IsAdminStaff]

    def post(self, request):
        refresh_token = request.data.get("refresh")
        if refresh_token:
            try:
                token = RefreshToken(refresh_token)
                token.blacklist()
            except TokenError:
                pass
        return Response({"detail": "Signed out successfully."}, status=status.HTTP_200_OK)


class AdminMeView(APIView):
    permission_classes = [IsAdminStaff]

    def get(self, request):
        return Response(AdminUserSerializer(request.user).data, status=status.HTTP_200_OK)
