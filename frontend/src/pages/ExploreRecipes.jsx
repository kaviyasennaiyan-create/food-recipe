import { useEffect, useMemo, useState } from "react";
import RecipeCard from "../components/RecipeCard.jsx";
import RecipeDetailsModal from "../components/RecipeDetailsModal.jsx";
import { api } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function ExploreRecipes() {
  const { user } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [favourites, setFavourites] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    setError("");
    try {
      const [recipeData, categoryData, favouriteData] = await Promise.all([
        api.recipes({ search, category }),
        api.categories(),
        user ? api.favourites() : Promise.resolve([]),
      ]);
      setRecipes(Array.isArray(recipeData) ? recipeData : recipeData.results || []);
      setCategories(Array.isArray(categoryData) ? categoryData : categoryData.results || []);
      setFavourites(Array.isArray(favouriteData) ? favouriteData : favouriteData.results || []);
    } catch (err) {
      setError(err.message);
    }
  };
  useEffect(() => { load(); }, [search, category, user]);

  const favouriteByRecipe = useMemo(() => new Map(favourites.map((item) => [item.recipe, item])), [favourites]);
  const toggleFavourite = async (recipe) => {
    if (!user) {
      setError("Log in from the Home page to save favourites.");
      return;
    }
    setBusyId(recipe.id);
    try {
      const saved = favouriteByRecipe.get(recipe.id);
      if (saved) {
        await api.removeFavourite(saved.id);
        setFavourites((current) => current.filter((item) => item.id !== saved.id));
      } else {
        const created = await api.addFavourite(recipe.id);
        setFavourites((current) => [...current, created]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="page-shell">
      <div className="container">
        <div className="page-intro"><span className="eyebrow">FIND SOMETHING DELICIOUS</span><h1 className="serif-heading">Explore recipes</h1><p>From weeknight wins to the “make it again” kind of meal.</p></div>
        <div className="explore-toolbar">
          <label className="search-field"><i className="bi bi-search" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search recipes or ingredients…" aria-label="Search recipes" /><button type="button" className="clear-search" onClick={() => setSearch("")} aria-label="Clear search">{search && <i className="bi bi-x-circle-fill" />}</button></label>
          <select className="form-select category-filter" value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter by category"><option value="">All categories</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
        </div>
        {error && <div className="alert alert-warning" role="alert">{error}</div>}
        {recipes.length ? <><div className="results-caption">{recipes.length} {recipes.length === 1 ? "recipe" : "recipes"} to savour</div><div className="row g-4">{recipes.map((recipe) => <div className="col-sm-6 col-xl-4" key={recipe.id}><RecipeCard recipe={recipe} onOpen={setSelected} onToggleFavourite={toggleFavourite} favourite={favouriteByRecipe.has(recipe.id)} favouriteBusy={busyId === recipe.id} /></div>)}</div></> : !error && <div className="empty-state"><span className="empty-icon"><i className="bi bi-search-heart" /></span><h3>No recipes found just yet</h3><p>Try a different search or category. Your next favourite is out there.</p></div>}
      </div>
      <RecipeDetailsModal recipe={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
