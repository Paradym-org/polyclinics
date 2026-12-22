from django.db import models
from django.utils.text import slugify

from main_app.models import BaseModel


def real_state_image_upload_path(instance, filename):
    return f"real_state_{slugify(instance.name)}/image/{filename}"


class RealState(BaseModel):
    name = models.CharField(max_length=255)
    image = models.ImageField(upload_to=real_state_image_upload_path)

    def __str__(self):
        return self.name

    class Meta:
        verbose_name = "Real State"
        verbose_name_plural = "Real States"
        db_table = "real_states"


class Interest(models.Model):
    contact = models.CharField(max_length=255)
    message = models.TextField()
    real_state = models.ForeignKey(
        RealState,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="interests",
    )
    zone = models.ForeignKey(
        "zone.Zone",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="interests",
    )
    created_date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.contact} - {self.created_date:%Y-%m-%d %H:%M}"

    class Meta:
        ordering = ["-created_date"]
        verbose_name = "Interest"
        verbose_name_plural = "Interests"
