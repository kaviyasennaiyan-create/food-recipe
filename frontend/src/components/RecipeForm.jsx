import { useEffect, useState } from "react";

const emptyForm = {
  recipe_name: "", description: "", ingredients: "", instructions: "",
  category: "", cooking_time: "30", difficulty: "easy", image: null,
};

export default function RecipeForm({ categories, recipe, onSubmit, onCancel, saving }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  useEffect(() => {
    if (recipe) {
      setForm({
        recipe_name: recipe.recipe_name || "",
        description: recipe.description || "",
        ingredients: recipe.ingredients || "",
        instructions: recipe.instructions || "",
        category: String(recipe.category || ""),
        cooking_time: String(recipe.cooking_time || 30),
        difficulty: recipe.difficulty || "easy",
        image: null,
      });
    } else setForm(emptyForm);
    setError("");
  }, [recipe]);

  const change = (event) => {
    const { name, value, files } = event.target;
    setForm((current) => ({ ...current, [name]: files ? files[0] || null : value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== null && value !== "") body.append(key, value);
    });
    try {
      await onSubmit(body);
      setForm(emptyForm);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <form className="recipe-form panel-card" onSubmit={submit}>
      <div className="d-flex justify-content-between align-items-start mb-3">
        <div><span className="eyebrow">{recipe ? "MAKE IT BETTER" : "ADD TO THE TABLE"}</span><h2 className="serif-heading h3 mb-0">{recipe ? "Edit recipe" : "Share a recipe"}</h2></div>
        <button type="button" className="icon-action" onClick={onCancel} aria-label="Close form"><i className="bi bi-x-lg" /></button>
      </div>
      {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}
      <div className="row g-3">
        <div className="col-md-7"><label className="form-label">Recipe name</label><input className="form-control" name="recipe_name" value={form.recipe_name} onChange={change} maxLength="160" required /></div>
        <div className="col-md-5"><label className="form-label">Category</label><select className="form-select" name="category" value={form.category} onChange={change} required><option value="">Choose category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></div>
        <div className="col-12"><label className="form-label">A little about it</label><input className="form-control" name="description" value={form.description} onChange={change} maxLength="500" required /></div>
        <div className="col-md-6"><label className="form-label">Ingredients <span className="form-hint">one per line</span></label><textarea className="form-control" name="ingredients" value={form.ingredients} onChange={change} rows="5" required /></div>
        <div className="col-md-6"><label className="form-label">Instructions <span className="form-hint">one step per line</span></label><textarea className="form-control" name="instructions" value={form.instructions} onChange={change} rows="5" required /></div>
        <div className="col-sm-4"><label className="form-label">Cooking time (min)</label><input className="form-control" type="number" name="cooking_time" min="1" max="1440" value={form.cooking_time} onChange={change} required /></div>
        <div className="col-sm-4"><label className="form-label">Difficulty</label><select className="form-select" name="difficulty" value={form.difficulty} onChange={change}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></div>
        <div className="col-sm-4"><label className="form-label">Photo <span className="form-hint">JPG, PNG, WebP · max 5 MB</span></label><input className="form-control" type="file" name="image" accept="image/jpeg,image/png,image/webp" onChange={change} /></div>
      </div>
      <div className="d-flex gap-2 justify-content-end mt-4">
        <button className="btn btn-outline-secondary rounded-pill px-4" type="button" onClick={onCancel}>Cancel</button>
        <button className="btn btn-terracotta rounded-pill px-4" disabled={saving}>{saving ? "Saving…" : recipe ? "Save changes" : "Publish recipe"}</button>
      </div>
    </form>
  );
}
