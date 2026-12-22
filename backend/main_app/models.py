from django.db import models
from django.utils import timezone

from .managers import NonDeletedManager


class BaseModel(models.Model):
    created_date = models.DateTimeField(auto_now_add=True, null=True, blank=True)
    updated_date = models.DateTimeField(auto_now=True, null=True, blank=True)
    deleted_date = models.DateTimeField(null=True, blank=True, db_index=True)

    created_by = models.ForeignKey(
        "user_auth.User",
        on_delete=models.PROTECT,
        related_name="%(app_label)s_%(class)s_added",
        null=True,
        blank=True,
    )
    updated_by = models.ForeignKey(
        "user_auth.User",
        on_delete=models.PROTECT,
        related_name="%(app_label)s_%(class)s_updated",
        null=True,
        blank=True,
    )
    deleted_by = models.ForeignKey(
        "user_auth.User",
        on_delete=models.PROTECT,
        related_name="%(app_label)s_%(class)s_deleted",
        null=True,
        blank=True,
    )

    objects = NonDeletedManager()

    def soft_delete(self, user=None):
        self.deleted_by = user
        self.deleted_date = timezone.now()
        self.save(update_fields=["deleted_by", "deleted_date", "updated_date"])

    def hard_delete(self):
        super().delete()

    class Meta:
        abstract = True
