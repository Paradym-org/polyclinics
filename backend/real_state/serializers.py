from rest_framework import serializers

from attachments.models import Attachment
from room.models import Room
from zone.models import Zone

from .models import RealState, Interest


class AttachmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Attachment
        fields = ["id", "title", "file"]


class RoomSerializer(serializers.ModelSerializer):
    class Meta:
        model = Room
        fields = ["id", "room_number", "net_area", "description"]


class ZoneSerializer(serializers.ModelSerializer):
    rooms = RoomSerializer(many=True)
    attachments = AttachmentSerializer(many=True, read_only=True)

    class Meta:
        model = Zone
        fields = [
            "id",
            "name",
            "suggested_use",
            "net_area",
            "gross_area",
            "utility_area",
            "billable_area",
            "price_per_m",
            "image",
            "details_image",
            "hero_vid",
            "rooms",
            "attachments",
        ]
        extra_kwargs = {
            "image": {"required": False},
            "details_image": {"required": False, "allow_null": True},
            "hero_vid": {"required": False, "allow_null": True},
        }


class RealStateSerializer(serializers.ModelSerializer):
    zones = ZoneSerializer(many=True)

    class Meta:
        model = RealState
        fields = ["id", "name", "image", "zones"]

    def create(self, validated_data):
        zones_data = validated_data.pop("zones", [])
        real_state = RealState.objects.create(**validated_data)

        for zone_data in zones_data:
            rooms_data = zone_data.pop("rooms", [])
            zone = Zone.objects.create(real_state=real_state, **zone_data)
            for room_data in rooms_data:
                Room.objects.create(zone=zone, **room_data)

        return real_state


class InterestSerializer(serializers.ModelSerializer):
    real_state_name = serializers.CharField(source="real_state.name", read_only=True, default="General inquiry")
    zone_name = serializers.CharField(source="zone.name", read_only=True, default="No zone selected")

    class Meta:
        model = Interest
        fields = ["id", "contact", "message", "real_state", "real_state_name", "zone", "zone_name", "created_date"]
        read_only_fields = ["id", "real_state_name", "zone_name", "created_date"]

    def validate(self, attrs):
        contact = attrs.get("contact", "").strip()
        message = attrs.get("message", "").strip()
        if not contact:
            raise serializers.ValidationError({"contact": "Enter a phone number or email address."})
        if not message:
            raise serializers.ValidationError({"message": "Enter a short message."})
        attrs["contact"] = contact
        attrs["message"] = message
        return attrs
