import RecipeCard from "./RecipeCard.jsx";

export default function Favourites({ items, onOpen, onRemove }) {
  if (!items.length) return <div className="empty-state"><span className="empty-icon"><i className="bi bi-heart" /></span><h3>No saved recipes yet</h3><p>Tap the heart on a recipe to keep it close.</p></div>;
  return <div className="row g-4">{items.map((item) => <div className="col-sm-6 col-xl-4" key={item.id}><RecipeCard recipe={item.recipe_detail} favourite onOpen={onOpen} onToggleFavourite={() => onRemove(item.id)} /></div>)}</div>;
}
