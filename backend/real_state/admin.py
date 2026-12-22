from django.contrib import admin

from .models import Interest, RealState


@admin.register(Interest)
class InterestAdmin(admin.ModelAdmin):
    list_display = ("contact", "real_state", "created_date")
    search_fields = ("contact", "message")
    readonly_fields = ("created_date",)
