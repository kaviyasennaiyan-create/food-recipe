import { useCallback, useEffect, useMemo, useState } from "react";
import RecipeCard from "../components/RecipeCard.jsx";
import RecipeDetailsModal from "../components/RecipeDetailsModal.jsx";
import RecipeForm from "../components/RecipeForm.jsx";
import Favourites from "../components/Favourites.jsx";
import { api } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function MyRecipes() {
  const { user } = useAuth();
  const [tab, setTab] = useState("recipes");
  const [recipes, setRecipes] = useState([]);
  const [favourites, setFavourites] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [mine, saved, categoryData] = await Promise.all([api.myRecipes(), api.favourites(), api.categories()]);
      setRecipes(Array.isArray(mine) ? mine : mine.results || []);
      setFavourites(Array.isArray(saved) ? saved : saved.results || []);
      setCategories(Array.isArray(categoryData) ? categoryData : categoryData.results || []);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const favouriteByRecipe = useMemo(() => new Map(favourites.map((item) => [item.recipe, item])), [favourites]);
  const submitRecipe = async (body) => {
    setSaving(true);
    try {
      if (editing) await api.updateRecipe(editing.id, body);
      else await api.createRecipe(body);
      setEditing(null);
      setShowForm(false);
      await load();
    } finally {
      setSaving(false);
    }
  };
  const deleteRecipe = async (recipe) => {
    if (!window.confirm(`Delete “${recipe.recipe_name}”? This cannot be undone.`)) return;
    try {
      await api.deleteRecipe(recipe.id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };
  const removeFavourite = async (id) => {
    try {
      await api.removeFavourite(id);
      setFavourites((current) => current.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="page-shell">
      <div className="container">
        <div className="my-recipes-heading"><div><span className="eyebrow">YOUR LITTLE CORNER</span><h1 className="serif-heading">My kitchen</h1><p>Welcome back, {user?.username}. What are we making?</p></div>{tab === "recipes" && <button className="btn btn-terracotta rounded-pill px-4" onClick={() => { setEditing(null); setShowForm((open) => !open); }}><i className={`bi ${showForm ? "bi-x-lg" : "bi-plus-lg"} me-2`} />{showForm ? "Close" : "Add recipe"}</button>}</div>
        {error && <div className="alert alert-warning" role="alert">{error}</div>}
        <div className="my-kitchen-tabs" role="tablist">
          <button className={tab === "recipes" ? "active" : ""} onClick={() => setTab("recipes")}><i className="bi bi-journal-text me-2" />My recipes <span>{recipes.length}</span></button>
          <button className={tab === "favourites" ? "active" : ""} onClick={() => { setTab("favourites"); setShowForm(false); }}><i className="bi bi-heart me-2" />Favourites <span>{favourites.length}</span></button>
        </div>
        {tab === "recipes" && <>
          {showForm && <div className="mb-4"><RecipeForm categories={categories} recipe={editing} onSubmit={submitRecipe} saving={saving} onCancel={() => { setShowForm(false); setEditing(null); }} /></div>}
          {recipes.length ? <div className="row g-4">{recipes.map((recipe) => <div className="col-sm-6 col-xl-4" key={recipe.id}><RecipeCard recipe={recipe} onOpen={setSelected} favourite={favouriteByRecipe.has(recipe.id)} onToggleFavourite={async (item) => { const saved = favouriteByRecipe.get(item.id); if (saved) await removeFavourite(saved.id); else { try { const created = await api.addFavourite(item.id); setFavourites((current) => [...current, created]); } catch (err) { setError(err.message); } } }} onEdit={(item) => { setEditing(item); setShowForm(true); window.scrollTo({ top: 0, behavior: "smooth" }); }} onDelete={deleteRecipe} /></div>)}</div> : !showForm && <div className="empty-state"><span className="empty-icon"><i className="bi bi-journal-plus" /></span><h3>Your recipe book is waiting</h3><p>Add the recipe everyone always asks you to make.</p><button className="btn btn-terracotta rounded-pill px-4" onClick={() => setShowForm(true)}>Add your first recipe</button></div>}
        </>}
        {tab === "favourites" && <Favourites items={favourites} onOpen={setSelected} onRemove={removeFavourite} />}
      </div>
      <RecipeDetailsModal recipe={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
