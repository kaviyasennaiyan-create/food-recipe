from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from .models import Category, Favourite, Recipe

User = get_user_model()


class RecipeApiTests(APITestCase):
    def setUp(self):
        self.owner = User.objects.create_user(username="cook-one", password="A-strong-password-123")
        self.other_user = User.objects.create_user(username="cook-two", password="A-strong-password-456")
        self.category = Category.objects.create(name="Dinner")
        self.recipe = Recipe.objects.create(
            recipe_name="Tomato pasta",
            description="A quick supper",
            ingredients="Pasta\nTomatoes",
            instructions="Boil pasta\nStir through tomatoes",
            category=self.category,
            cooking_time=20,
            difficulty=Recipe.Difficulty.EASY,
            created_by=self.owner,
        )

    def test_registration_hashes_password_and_returns_tokens(self):
        response = self.client.post(
            "/api/register/",
            {"username": "new-cook", "email": "cook@example.com", "password": "Another-strong-password-123"},
            format="json",
        )
        self.assertEqual(response.status_code, 201)
        new_user = User.objects.get(username="new-cook")
        self.assertNotEqual(new_user.password, "Another-strong-password-123")
        self.assertTrue(response.data["access"])
        self.assertTrue(response.data["refresh"])

    def test_search_and_category_filter_are_applied(self):
        response = self.client.get("/api/recipes/?search=tomato&category={}".format(self.category.id))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(response.data["results"][0]["recipe_name"], "Tomato pasta")

    def test_only_recipe_owner_can_edit_or_delete(self):
        self.client.force_authenticate(self.other_user)
        forbidden = self.client.patch(
            f"/api/recipes/{self.recipe.id}/", {"recipe_name": "Changed"}, format="json"
        )
        self.assertEqual(forbidden.status_code, 403)
        forbidden = self.client.delete(f"/api/recipes/{self.recipe.id}/")
        self.assertEqual(forbidden.status_code, 403)

        self.client.force_authenticate(self.owner)
        allowed = self.client.patch(
            f"/api/recipes/{self.recipe.id}/", {"recipe_name": "Updated pasta"}, format="json"
        )
        self.assertEqual(allowed.status_code, 200)
        self.recipe.refresh_from_db()
        self.assertEqual(self.recipe.recipe_name, "Updated pasta")

    def test_favourites_are_private_and_duplicate_is_rejected(self):
        self.client.force_authenticate(self.owner)
        created = self.client.post("/api/favourites/", {"recipe": self.recipe.id}, format="json")
        self.assertEqual(created.status_code, 201)
        duplicate = self.client.post("/api/favourites/", {"recipe": self.recipe.id}, format="json")
        self.assertEqual(duplicate.status_code, 400)

        self.client.force_authenticate(self.other_user)
        self.assertEqual(self.client.get("/api/favourites/").data, [])
        self.assertEqual(self.client.delete(f"/api/favourites/{created.data['id']}/").status_code, 404)
        self.assertEqual(Favourite.objects.count(), 1)

    def test_anonymous_user_cannot_create_recipe(self):
        response = self.client.post("/api/recipes/", {}, format="json")
        self.assertEqual(response.status_code, 401)
