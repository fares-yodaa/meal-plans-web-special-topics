import { Link } from 'react-router-dom';

export default function RecipeCard({ recipe, isAdmin, onDelete, deleting }) {
  return (
    <article className="card recipe-card">
      {recipe.image_url ? (
        <img className="recipe-image" src={recipe.image_url} alt={recipe.title} />
      ) : (
        <div className="recipe-image recipe-placeholder">No image</div>
      )}
      <div className="recipe-details">
        <h2>{recipe.title}</h2>
        <p className="recipe-meta">
          {recipe.category && <span>{recipe.category} | </span>}
          {Number(recipe.cost_per_serving).toFixed(2)} JOD per serving
        </p>
        {recipe.description && <p>{recipe.description}</p>}
        {isAdmin && (
          <div className="actions">
            <Link className="button secondary" to={'/recipes/' + recipe.id + '/edit'}>Edit</Link>
            <button type="button" className="secondary" disabled={deleting} onClick={() => onDelete(recipe)}>
              Delete
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
