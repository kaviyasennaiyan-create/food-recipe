from django.core.management.base import BaseCommand

from recipes.models import Category


class Command(BaseCommand):
    help = "Create the starter RecipeHub categories."

    def handle(self, *args, **options):
        names = ["Breakfast", "Lunch", "Dinner", "Dessert", "Snacks", "Vegetarian", "Drinks"]
        created = 0
        for name in names:
            _, was_created = Category.objects.get_or_create(name=name)
            created += int(was_created)
        self.stdout.write(self.style.SUCCESS(f"Categories ready; created {created} new categories."))
