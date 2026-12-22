from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User
from .serializers import LoginSerializer


def user_payload(user):
    return {
        "id": user.id,
        "email": user.email,
        "username": user.username,
        "role": user.role.name,
    }


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        refresh = RefreshToken.for_user(user)

        request.session["auth_refresh"] = str(refresh)
        request.session["auth_user_id"] = user.id
        request.session.modified = True

        return Response(
            {
                "access": str(refresh.access_token),
                "user": user_payload(user),
            }
        )


class SessionView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        refresh_token = request.session.get("auth_refresh")
        user_id = request.session.get("auth_user_id")
        if not refresh_token or not user_id:
            return Response({"detail": "No active session."}, status=401)

        try:
            refresh = RefreshToken(refresh_token)
            user = User.objects.select_related("role").get(id=user_id)
        except (TokenError, User.DoesNotExist):
            request.session.flush()
            return Response({"detail": "Session expired."}, status=401)

        return Response(
            {
                "access": str(refresh.access_token),
                "user": user_payload(user),
            }
        )


class TokenRefreshView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        refresh_token = request.session.get("auth_refresh")
        if not refresh_token:
            return Response({"detail": "No active session."}, status=401)

        try:
            refresh = RefreshToken(refresh_token)
            access = str(refresh.access_token)
        except TokenError:
            request.session.flush()
            return Response({"detail": "Session expired."}, status=401)

        return Response({"access": access})


class LogoutView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        request.session.flush()
        return Response({"detail": "Logged out."})
