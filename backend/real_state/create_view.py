import json
import shutil
from decimal import Decimal, InvalidOperation

from django.db import transaction
from django.conf import settings
from django.utils.text import slugify
from rest_framework import status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from attachments.models import Attachment
from room.models import Room
from zone.models import Zone

from .models import RealState
from .serializers import RealStateSerializer


REQUIRED_ZONE_FIELDS = (
    "name",
    "suggested_use",
    "net_area",
    "gross_area",
    "utility_area",
    "billable_area",
    "price_per_m",
)


class RealStateCreateView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def post(self, request):
        if RealState.objects.exists():
            return Response({"detail": "Only one real state can exist."}, status=status.HTTP_400_BAD_REQUEST)

        name = request.data.get("name")
        image = request.FILES.get("image")
        if not name:
            return Response({"name": "This field is required."}, status=status.HTTP_400_BAD_REQUEST)
        if not image:
            return Response({"image": "This field is required."}, status=status.HTTP_400_BAD_REQUEST)

        zones_data = parse_zones(request)
        if isinstance(zones_data, Response):
            return zones_data

        validation_error = validate_zones(zones_data, request)
        if validation_error:
            return validation_error

        created_files = []
        try:
            with transaction.atomic():
                real_state = RealState(name=name, image=image, created_by=request.user)
                created_files.append(real_state.image)
                real_state.save()

                create_zones(real_state, zones_data, request, created_files)
        except Exception:
            delete_created_files(created_files)
            delete_real_state_media(real_state)
            return Response(
                {"detail": "Real state could not be saved completely. No data or media was saved."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        return Response(RealStateSerializer(real_state).data, status=status.HTTP_201_CREATED)


def parse_zones(request):
    value = request.data.get("zones")
    try:
        data = json.loads(value) if isinstance(value, str) else value
    except json.JSONDecodeError:
        return Response({"zones": "Invalid JSON."}, status=status.HTTP_400_BAD_REQUEST)
    if not isinstance(data, list) or not data:
        return Response({"zones": "At least one zone is required."}, status=status.HTTP_400_BAD_REQUEST)
    return data


def validate_zones(zones_data, request):
    for zone_index, data in enumerate(zones_data):
        if not isinstance(data, dict):
            return Response({"zones": f"Zone {zone_index + 1} is invalid."}, status=status.HTTP_400_BAD_REQUEST)

        for field in REQUIRED_ZONE_FIELDS:
            if data.get(field) in (None, ""):
                return Response({"zones": f"Zone {zone_index + 1}: {field} is required."}, status=status.HTTP_400_BAD_REQUEST)

        for field in ("net_area", "gross_area", "utility_area", "billable_area", "price_per_m"):
            try:
                Decimal(str(data[field]))
            except (InvalidOperation, TypeError, ValueError):
                return Response({"zones": f"Zone {zone_index + 1}: {field} must be a number."}, status=status.HTTP_400_BAD_REQUEST)

        if not request.FILES.get(f"zone_{zone_index}_image"):
            return Response({"zones": f"Zone {zone_index + 1}: Card image is required."}, status=status.HTTP_400_BAD_REQUEST)
        if not request.FILES.get(f"zone_{zone_index}_details_image"):
            return Response({"zones": f"Zone {zone_index + 1}: Details image is required."}, status=status.HTTP_400_BAD_REQUEST)

        rooms = data.get("rooms")
        if not isinstance(rooms, list) or not rooms:
            return Response({"zones": f"Zone {zone_index + 1}: At least one room is required."}, status=status.HTTP_400_BAD_REQUEST)

        for room_index, room in enumerate(rooms):
            if not isinstance(room, dict):
                return Response({"zones": f"Room {room_index + 1} in zone {zone_index + 1} is invalid."}, status=status.HTTP_400_BAD_REQUEST)
            if room.get("room_number") in (None, ""):
                return Response({"zones": f"Room {room_index + 1} in zone {zone_index + 1}: room_number is required."}, status=status.HTTP_400_BAD_REQUEST)
            if room.get("net_area") in (None, ""):
                return Response({"zones": f"Room {room_index + 1} in zone {zone_index + 1}: net_area is required."}, status=status.HTTP_400_BAD_REQUEST)
            try:
                Decimal(str(room["net_area"]))
            except (InvalidOperation, TypeError, ValueError):
                return Response({"zones": f"Room {room_index + 1} in zone {zone_index + 1}: net_area must be a number."}, status=status.HTTP_400_BAD_REQUEST)

    return None


def delete_created_files(created_files):
    seen = set()
    for field_file in created_files:
        try:
            if not field_file or not field_file.name:
                continue
            storage_name = field_file.name
            if storage_name in seen:
                continue
            seen.add(storage_name)
            field_file.delete(save=False)
        except Exception:
            continue


def delete_real_state_media(real_state):
    try:
        if real_state.image:
            real_state.image.delete(save=False)
    except Exception:
        pass

    real_state_directory = settings.MEDIA_ROOT / f"real_state_{slugify(real_state.name)}"
    shutil.rmtree(real_state_directory, ignore_errors=True)


def create_zones(real_state, zones_data, request, created_files):
    for index, data in enumerate(zones_data):
        rooms = data.get("rooms", [])
        zone = Zone(
            real_state=real_state,
            name=data["name"],
            suggested_use=data["suggested_use"],
            net_area=data["net_area"],
            gross_area=data["gross_area"],
            utility_area=data["utility_area"],
            billable_area=data["billable_area"],
            price_per_m=data["price_per_m"],
            image=request.FILES.get(f"zone_{index}_image"),
            details_image=request.FILES.get(f"zone_{index}_details_image"),
            hero_vid=request.FILES.get(f"zone_{index}_hero_vid"),
            created_by=request.user,
        )
        created_files.extend([field for field in (zone.image, zone.details_image, zone.hero_vid) if field])
        zone.save()

        create_rooms(zone, rooms, request.user)
        create_attachments(zone, index, request, created_files, data.get("attachment_titles", []))


def create_rooms(zone, rooms, user):
    for data in rooms:
        Room.objects.create(
            zone=zone,
            room_number=data["room_number"],
            net_area=data["net_area"],
            description=data.get("description", ""),
            created_by=user,
        )


def create_attachments(zone, index, request, created_files, titles=None):
    titles = titles or []
    for file_index, file in enumerate(request.FILES.getlist(f"zone_{index}_attachments")):
        title = titles[file_index].strip() if file_index < len(titles) and isinstance(titles[file_index], str) else ""
        attachment = Attachment(zone=zone, title=title, file=file, created_by=request.user)
        created_files.append(attachment.file)
        attachment.save()
