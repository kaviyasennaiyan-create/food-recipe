export default function RecipeDetailsModal({ recipe, onClose }) {
  if (!recipe) return null;
  const image = recipe.image_url || recipe.image;
  return (
    <div className="modal-backdrop-custom" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="recipe-modal" role="dialog" aria-modal="true" aria-labelledby="recipe-modal-title">
        <button className="modal-close" onClick={onClose} aria-label="Close recipe"><i className="bi bi-x-lg" /></button>
        {image && <img className="modal-recipe-image" src={image} alt={recipe.recipe_name} />}
        <div className="modal-recipe-content">
          <span className="category-pill mb-2">{recipe.category_name || "Recipe"}</span>
          <h2 id="recipe-modal-title" className="serif-heading">{recipe.recipe_name}</h2>
          <p className="text-muted">{recipe.description}</p>
          <div className="recipe-facts">
            <span><i className="bi bi-clock" /> {recipe.cooking_time} min</span>
            <span><i className="bi bi-bar-chart" /> {recipe.difficulty}</span>
            <span><i className="bi bi-person" /> {recipe.created_by_name || "RecipeHub cook"}</span>
          </div>
          <div className="row g-4 mt-2">
            <div className="col-md-5">
              <h3 className="detail-subhead">Ingredients</h3>
              <ul className="ingredient-list">{(recipe.ingredients || "").split(/\r?\n/).filter(Boolean).map((item, index) => <li key={`${index}-${item}`}>{item.replace(/^[-•]\s*/, "")}</li>)}</ul>
            </div>
            <div className="col-md-7">
              <h3 className="detail-subhead">The method</h3>
              <ol className="instruction-list">{(recipe.instructions || "").split(/\r?\n/).filter(Boolean).map((item, index) => <li key={`${index}-${item}`}>{item.replace(/^\d+[.)]\s*/, "")}</li>)}</ol>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
