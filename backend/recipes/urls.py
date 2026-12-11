from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .views import (
    CategoryListView,
    FavouriteDeleteView,
    FavouriteListCreateView,
    LogoutView,
    MyRecipesView,
    RecipeViewSet,
    RegisterView,
)

router = DefaultRouter()
router.register("recipes", RecipeViewSet, basename="recipe")

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("login/", TokenObtainPairView.as_view(), name="login"),
    path("login/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("logout/", LogoutView.as_view(), name="logout"),
    path("categories/", CategoryListView.as_view(), name="categories"),
    path("my-recipes/", MyRecipesView.as_view(), name="my-recipes"),
    path("favourites/", FavouriteListCreateView.as_view(), name="favourites"),
    path("favourites/<int:pk>/", FavouriteDeleteView.as_view(), name="favourite-delete"),
    path("", include(router.urls)),
]
