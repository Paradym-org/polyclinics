import uuid

from django.db import models
from django.utils.text import slugify

from main_app.models import BaseModel


def zone_image_upload_path(instance, filename):
    real_state_name = slugify(instance.real_state.name)
    zone_name = slugify(instance.name)
    return f"real_state_{real_state_name}/{zone_name}/image/{filename}"


def zone_details_image_upload_path(instance, filename):
    real_state_name = slugify(instance.real_state.name)
    zone_name = slugify(instance.name)
    return f"real_state_{real_state_name}/{zone_name}/details_image/{filename}"


def zone_hero_video_upload_path(instance, filename):
    real_state_name = slugify(instance.real_state.name)
    zone_name = slugify(instance.name)
    return f"real_state_{real_state_name}/{zone_name}/hero_video/{filename}"


class Zone(BaseModel):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    real_state = models.ForeignKey(
        "real_state.RealState",
        on_delete=models.CASCADE,
        related_name="zones",
    )
    name = models.CharField(max_length=255)
    suggested_use = models.CharField(max_length=255)
    net_area = models.DecimalField(max_digits=12, decimal_places=2)
    gross_area = models.DecimalField(max_digits=12, decimal_places=2)
    utility_area = models.DecimalField(max_digits=12, decimal_places=2)
    billable_area = models.DecimalField(max_digits=12, decimal_places=2)
    price_per_m = models.DecimalField(max_digits=12, decimal_places=2)
    image = models.ImageField(upload_to=zone_image_upload_path)
    details_image = models.ImageField(
        upload_to=zone_details_image_upload_path,
        blank=True,
        null=True,
    )
    hero_vid = models.FileField(upload_to=zone_hero_video_upload_path, blank=True, null=True)

    def __str__(self):
        return self.name

    class Meta:
        verbose_name = "Zone"
        verbose_name_plural = "Zones"
        db_table = "zones"
