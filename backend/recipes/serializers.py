from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Category, Favourite, Recipe

User = get_user_model()


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name"]


class RecipeSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    created_by_name = serializers.CharField(source="created_by.username", read_only=True)
    image_url = serializers.SerializerMethodField()
    is_favourite = serializers.SerializerMethodField()

    class Meta:
        model = Recipe
        fields = [
            "id", "recipe_name", "description", "ingredients", "instructions",
            "category", "category_name", "cooking_time", "difficulty", "image",
            "image_url", "created_by", "created_by_name", "created_at", "is_favourite",
        ]
        read_only_fields = ["id", "created_by", "created_at", "image_url", "category_name", "created_by_name", "is_favourite"]

    def get_image_url(self, obj):
        if not obj.image:
            return ""
        request = self.context.get("request")
        url = obj.image.url
        return request.build_absolute_uri(url) if request else url

    def get_is_favourite(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return False
        return Favourite.objects.filter(user=request.user, recipe=obj).exists()

    def validate_image(self, image):
        if image.size > 5 * 1024 * 1024:
            raise serializers.ValidationError("Image must be 5 MB or smaller.")
        if image.content_type not in {"image/jpeg", "image/png", "image/webp"}:
            raise serializers.ValidationError("Upload a JPG, PNG, or WebP image.")
        try:
            from PIL import Image

            with Image.open(image) as uploaded:
                uploaded.verify()
        except Exception as exc:
            raise serializers.ValidationError("The uploaded file is not a valid image.") from exc
        image.seek(0)
        return image


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    access = serializers.CharField(read_only=True)
    refresh = serializers.CharField(read_only=True)

    class Meta:
        model = User
        fields = ["id", "username", "email", "password", "access", "refresh"]

    def validate_email(self, value):
        normalized = value.strip().lower()
        if User.objects.filter(email__iexact=normalized).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return normalized

    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        refresh = RefreshToken.for_user(user)
        user.access = str(refresh.access_token)
        user.refresh = str(refresh)
        return user


class FavouriteSerializer(serializers.ModelSerializer):
    recipe_detail = RecipeSerializer(source="recipe", read_only=True)

    class Meta:
        model = Favourite
        fields = ["id", "recipe", "recipe_detail", "created_at"]
        read_only_fields = ["id", "recipe_detail", "created_at"]

    def validate_recipe(self, recipe):
        if Favourite.objects.filter(user=self.context["request"].user, recipe=recipe).exists():
            raise serializers.ValidationError("This recipe is already in your favourites.")
        return recipe
