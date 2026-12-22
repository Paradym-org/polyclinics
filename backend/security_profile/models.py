from django.contrib.auth.models import Permission
from django.db import models

from main_app.models import BaseModel


class SecurityProfile(BaseModel):
    name = models.CharField(max_length=255, unique=True)
    permissions = models.ManyToManyField(
        Permission,
        blank=True,
        related_name="security_profiles",
    )

    def __str__(self):
        return self.name

    class Meta:
        verbose_name = "Security Profile"
        verbose_name_plural = "Security Profiles"
        db_table = "security_profiles"
