from django.core.management.base import BaseCommand, CommandError

from role.models import Role
from security_profile.models import SecurityProfile
from user_auth.models import User


class Command(BaseCommand):
    help = "Create an initial administrator login"

    def add_arguments(self, parser):
        parser.add_argument("--email", required=True)
        parser.add_argument("--username", required=True)
        parser.add_argument("--password", required=True)

    def handle(self, *args, **options):
        if User.objects.filter(email=options["email"]).exists():
            raise CommandError("A user with this email already exists.")

        profile, _ = SecurityProfile.objects.get_or_create(name="Administrator")
        role, _ = Role.objects.get_or_create(
            name="Administrator",
            defaults={"security_profile": profile},
        )
        if role.security_profile_id != profile.id:
            role.security_profile = profile
            role.save(update_fields=["security_profile"])

        User.objects.create_superuser(
            email=options["email"],
            username=options["username"],
            password=options["password"],
            role=role,
        )

        self.stdout.write(self.style.SUCCESS("Administrator created successfully."))
