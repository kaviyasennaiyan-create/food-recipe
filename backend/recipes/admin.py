from django.contrib import admin

from .models import Category, Favourite, Recipe


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    search_fields = ["name"]


@admin.register(Recipe)
class RecipeAdmin(admin.ModelAdmin):
    list_display = ["recipe_name", "category", "created_by", "cooking_time", "created_at"]
    list_filter = ["category", "difficulty"]
    search_fields = ["recipe_name", "description", "created_by__username"]


@admin.register(Favourite)
class FavouriteAdmin(admin.ModelAdmin):
    list_display = ["user", "recipe", "created_at"]
    search_fields = ["user__username", "recipe__recipe_name"]
