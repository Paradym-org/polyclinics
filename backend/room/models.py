from django.db import models

from main_app.models import BaseModel


class Room(BaseModel):
    net_area = models.DecimalField(max_digits=12, decimal_places=2)
    room_number = models.CharField(max_length=50)
    description = models.TextField(blank=True)
    zone = models.ForeignKey(
        "zone.Zone",
        on_delete=models.CASCADE,
        related_name="rooms",
    )

    def __str__(self):
        return self.room_number

    class Meta:
        verbose_name = "Room"
        verbose_name_plural = "Rooms"
        db_table = "rooms"
