export default function RecipeCard({ recipe, onOpen, onToggleFavourite, favouriteBusy = false, favourite = false, onEdit, onDelete }) {
  const image = recipe.image_url || recipe.image;
  return (
    <article className="recipe-card h-100">
      <button className="recipe-image-button" onClick={() => onOpen(recipe)} aria-label={`View ${recipe.recipe_name}`}>
        {image ? <img src={image} alt={recipe.recipe_name} className="recipe-image" /> : <div className="recipe-image recipe-image-placeholder"><i className="bi bi-egg-fried" /></div>}
      </button>
      {onToggleFavourite && (
        <button className={`favourite-button ${favourite ? "is-favourite" : ""}`} onClick={() => onToggleFavourite(recipe)} disabled={favouriteBusy} aria-label={favourite ? "Remove from favourites" : "Add to favourites"}>
          <i className={`bi ${favourite ? "bi-heart-fill" : "bi-heart"}`} />
        </button>
      )}
      <div className="recipe-card-body">
        <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
          <span className="category-pill">{recipe.category_name || "Recipe"}</span>
          <span className="recipe-time"><i className="bi bi-clock" /> {recipe.cooking_time} min</span>
        </div>
        <button className="recipe-title-button" onClick={() => onOpen(recipe)}>{recipe.recipe_name}</button>
        <p className="recipe-description">{recipe.description}</p>
        <div className="recipe-card-footer">
          <span className="difficulty"><i className="bi bi-bar-chart" /> {recipe.difficulty}</span>
          {onEdit && <button className="icon-action" title="Edit recipe" onClick={() => onEdit(recipe)}><i className="bi bi-pencil" /></button>}
          {onDelete && <button className="icon-action text-danger" title="Delete recipe" onClick={() => onDelete(recipe)}><i className="bi bi-trash3" /></button>}
          <button className="text-link ms-auto" onClick={() => onOpen(recipe)}>View recipe <i className="bi bi-arrow-up-right" /></button>
        </div>
      </div>
    </article>
  );
}
