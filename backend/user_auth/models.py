from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils.translation import gettext_lazy as _

from main_app.models import BaseModel
from .managers import NonDeletedUserManager


class User(BaseModel, AbstractUser):
    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username"]

    email = models.EmailField(_("Personal Email"), unique=True)
    username = models.CharField(_("Username"), max_length=150, unique=True)
    role = models.ForeignKey(
        "role.Role",
        on_delete=models.PROTECT,
        related_name="users",
    )

    user_permissions = None
    groups = None

    objects = NonDeletedUserManager()

    def __str__(self):
        return self.email

    class Meta:
        verbose_name = _("User")
        verbose_name_plural = _("Users")
        db_table = "users"
        constraints = [
            models.UniqueConstraint(
                fields=["username", "email"],
                name="unique_username_email",
            )
        ]
