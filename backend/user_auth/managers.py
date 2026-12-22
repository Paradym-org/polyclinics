from django.contrib.auth.models import UserManager
from django.utils import timezone


class NonDeletedUserManager(UserManager):
    def get_queryset(self):
        return super().get_queryset().filter(deleted_date__isnull=True)

    def bulk_soft_delete(self, user=None):
        return self.get_queryset().update(deleted_date=timezone.now(), deleted_by=user)
