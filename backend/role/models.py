from django.db import models

from main_app.models import BaseModel


class Role(BaseModel):
    name = models.CharField(max_length=255, unique=True)
    security_profile = models.ForeignKey(
        "security_profile.SecurityProfile",
        on_delete=models.PROTECT,
        related_name="roles",
    )

    def __str__(self):
        return self.name

    class Meta:
        verbose_name = "Role"
        verbose_name_plural = "Roles"
        db_table = "roles"
