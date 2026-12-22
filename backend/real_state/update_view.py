import json
from decimal import Decimal, InvalidOperation

from django.db import transaction
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from attachments.models import Attachment
from room.models import Room
from zone.models import Zone

from .models import RealState
from .serializers import RealStateSerializer


class RealStateUpdateView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        state = RealState.objects.prefetch_related("zones__rooms", "zones__attachments").filter(pk=pk).first()
        if not state:
            return Response({"detail": "Real state not found."}, status=status.HTTP_404_NOT_FOUND)

        zones_value = request.data.get("zones")
        zones_data = None
        if zones_value is not None:
            zones_data = parse_zones(zones_value)
            if isinstance(zones_data, Response):
                return zones_data

            validation_error = validate_zones(state, zones_data, request)
            if validation_error:
                return validation_error

        if "name" in request.data and not request.data["name"]:
            return Response({"name": "This field is required."}, status=status.HTTP_400_BAD_REQUEST)

        delete_after_success = []
        delete_on_failure = []

        try:
            with transaction.atomic():
                if "name" in request.data:
                    state.name = request.data["name"]
                if "image" in request.FILES:
                    delete_after_success.append(state.image)
                    state.image = request.FILES["image"]
                state.updated_by = request.user
                state.save()
                if "image" in request.FILES:
                    delete_on_failure.append(state.image)

                if zones_data is not None:
                    update_zones(state, zones_data, request, delete_after_success, delete_on_failure)

            delete_field_files(delete_after_success)
        except Exception:
            delete_field_files(delete_on_failure)
            return Response(
                {"detail": "Real state could not be updated completely. No database or media changes were saved."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        state = RealState.objects.prefetch_related("zones__rooms", "zones__attachments").get(pk=pk)
        return Response(RealStateSerializer(state).data)


def parse_zones(value):
    try:
        data = json.loads(value) if isinstance(value, str) else value
    except json.JSONDecodeError:
        return Response({"zones": "Invalid JSON."}, status=status.HTTP_400_BAD_REQUEST)
    if not isinstance(data, list):
        return Response({"zones": "Invalid zones data."}, status=status.HTTP_400_BAD_REQUEST)
    return data


def validate_zones(state, zones_data, request):
    decimal_fields = ("net_area", "gross_area", "utility_area", "billable_area", "price_per_m")

    for zone_index, data in enumerate(zones_data):
        if not isinstance(data, dict):
            return Response({"zones": f"Zone {zone_index + 1} is invalid."}, status=status.HTTP_400_BAD_REQUEST)

        for field in ("name", "suggested_use", *decimal_fields):
            if data.get(field) in (None, ""):
                return Response({"zones": f"Zone {zone_index + 1}: {field} is required."}, status=status.HTTP_400_BAD_REQUEST)

        for field in decimal_fields:
            try:
                Decimal(str(data[field]))
            except (InvalidOperation, TypeError, ValueError):
                return Response({"zones": f"Zone {zone_index + 1}: {field} must be a number."}, status=status.HTTP_400_BAD_REQUEST)

        zone_id = data.get("id")
        existing_zone = state.zones.filter(pk=zone_id).first() if zone_id else None
        if not existing_zone:
            if not request.FILES.get(f"zone_{zone_index}_image"):
                return Response({"zones": f"Zone {zone_index + 1}: Card image is required."}, status=status.HTTP_400_BAD_REQUEST)

        rooms = data.get("rooms", [])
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


def delete_field_files(field_files):
    seen = set()
    for field_file in field_files:
        try:
            if not field_file or not field_file.name:
                continue
            if field_file.name in seen:
                continue
            seen.add(field_file.name)
            field_file.delete(save=False)
        except Exception:
            continue


def update_zones(state, zones_data, request, delete_after_success, delete_on_failure):
    submitted_ids = {str(data["id"]) for data in zones_data if data.get("id")}

    for zone in list(state.zones.all()):
        if str(zone.id) not in submitted_ids:
            delete_after_success.extend(get_zone_files(zone))
            zone.hard_delete()

    for index, data in enumerate(zones_data):
        zone = update_or_create_zone(state, data, index, request, delete_after_success, delete_on_failure)
        update_rooms(zone, data.get("rooms", []), request.user)

        removed = data.get("removed_attachment_ids", [])
        if removed:
            for attachment in zone.attachments.filter(id__in=removed):
                delete_after_success.append(attachment.file)
                attachment.hard_delete()

        existing_titles = data.get("existing_attachment_titles", [])
        if isinstance(existing_titles, list):
            for title_data in existing_titles:
                if not isinstance(title_data, dict) or not title_data.get("id"):
                    continue
                attachment = zone.attachments.filter(id=title_data["id"]).first()
                if attachment:
                    attachment.title = str(title_data.get("title", "")).strip()
                    attachment.save(update_fields=["title", "updated_date"])

        attachment_titles = data.get("attachment_titles", [])
        for file_index, file in enumerate(request.FILES.getlist(f"zone_{index}_attachments")):
            title = attachment_titles[file_index].strip() if file_index < len(attachment_titles) and isinstance(attachment_titles[file_index], str) else ""
            attachment = Attachment(zone=zone, title=title, file=file, created_by=request.user)
            attachment.save()
            delete_on_failure.append(attachment.file)


def get_zone_files(zone):
    files = [zone.image, zone.details_image, zone.hero_vid]
    files.extend(attachment.file for attachment in zone.attachments.all())
    return [field for field in files if field]


def update_or_create_zone(state, data, index, request, delete_after_success, delete_on_failure):
    zone_id = data.get("id")
    if zone_id:
        zone = state.zones.filter(pk=zone_id).first()
        if not zone:
            raise Zone.DoesNotExist()
    else:
        zone = Zone(real_state=state, created_by=request.user)

    for field in ("name", "suggested_use", "net_area", "gross_area", "utility_area", "billable_area", "price_per_m"):
        if field in data:
            setattr(zone, field, data[field])

    for field_name, file_key in (
        ("image", f"zone_{index}_image"),
        ("details_image", f"zone_{index}_details_image"),
        ("hero_vid", f"zone_{index}_hero_vid"),
    ):
        if file_key in request.FILES:
            old_file = getattr(zone, field_name)
            if old_file:
                delete_after_success.append(old_file)
            setattr(zone, field_name, request.FILES[file_key])

    zone.updated_by = request.user
    zone.save()

    for field_name, file_key in (
        ("image", f"zone_{index}_image"),
        ("details_image", f"zone_{index}_details_image"),
        ("hero_vid", f"zone_{index}_hero_vid"),
    ):
        if file_key in request.FILES:
            delete_on_failure.append(getattr(zone, field_name))

    return zone


def update_rooms(zone, rooms_data, user):
    submitted_ids = {str(data["id"]) for data in rooms_data if data.get("id")}
    for room in zone.rooms.all():
        if str(room.id) not in submitted_ids:
            room.hard_delete()

    for data in rooms_data:
        room = zone.rooms.filter(pk=data["id"]).first() if data.get("id") else Room(zone=zone, created_by=user)
        if room:
            for field in ("room_number", "net_area", "description"):
                if field in data:
                    setattr(room, field, data[field])
            room.updated_by = user
            room.save()
