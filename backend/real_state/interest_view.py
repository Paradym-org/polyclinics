from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import InterestSerializer


class InterestCreateView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = InterestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"detail": "Thank you. Your interest has been submitted successfully."},
            status=201,
        )


class InterestListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from .models import Interest

        interests = Interest.objects.select_related("real_state")
        return Response(InterestSerializer(interests, many=True).data)
