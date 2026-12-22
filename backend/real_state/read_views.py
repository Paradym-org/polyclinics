from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import RealState
from .serializers import RealStateSerializer
from .update_view import RealStateUpdateView


class RealStateListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        states = RealState.objects.all()[:1].prefetch_related("zones__rooms", "zones__attachments")
        return Response(RealStateSerializer(states, many=True).data)


class RealStateDetailView(APIView):
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_permissions(self):
        return [AllowAny()] if self.request.method == "GET" else [IsAuthenticated()]

    def get_object(self, pk):
        try:
            return RealState.objects.prefetch_related("zones__rooms", "zones__attachments").get(pk=pk)
        except RealState.DoesNotExist:
            return None

    def get(self, request, pk):
        state = self.get_object(pk)
        if not state:
            return Response({"detail": "Real state not found."}, status=404)
        return Response(RealStateSerializer(state).data)

    def patch(self, request, pk):
        return RealStateUpdateView().patch(request, pk)
