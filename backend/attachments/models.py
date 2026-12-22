import os

from django.db import models
from django.utils.text import slugify

from main_app.models import BaseModel


def attachment_file_upload_path(instance, filename):
    extension = os.path.splitext(filename)[1].lower()
    title = slugify(instance.title) if instance.title else ""
    stored_name = title or os.path.splitext(filename)[0]
    return (
        f"real_state_{slugify(instance.zone.real_state.name)}/"
        f"{slugify(instance.zone.name)}/attachments/{stored_name}{extension}"
    )


class Attachment(BaseModel):
    title = models.CharField(max_length=255, blank=True)
    file = models.FileField(upload_to=attachment_file_upload_path)
    zone = models.ForeignKey(
        "zone.Zone",
        on_delete=models.CASCADE,
        related_name="attachments",
    )

    class Meta:
        verbose_name = "Attachment"
        verbose_name_plural = "Attachments"
        db_table = "attachments"
