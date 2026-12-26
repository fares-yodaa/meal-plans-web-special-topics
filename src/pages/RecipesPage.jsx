import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import RecipeCard from '../components/RecipeCard.jsx';

export default function RecipesPage() {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const [recipes, setRecipes] = useState([]);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadRecipes() {
      setLoading(true);
      setError('');
      setDeleteError('');
      try {
        const path = query ? '/api/recipes?search=' + encodeURIComponent(query) : '/api/recipes';
        const data = await api(path);
        if (active) {
          setRecipes(data.recipes);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadRecipes();
    return () => {
      active = false;
    };
  }, [query]);

  function handleSearch(event) {
    event.preventDefault();
    setQuery(search.trim());
  }

  async function handleDelete(recipe) {
    if (!window.confirm('Delete ' + recipe.title + '?')) {
      return;
    }

    setDeleting(recipe.id);
    setDeleteError('');
    try {
      await api('/api/recipes/' + recipe.id, { method: 'DELETE' });
      setRecipes((current) => current.filter((item) => item.id !== recipe.id));
    } catch (err) {
      setDeleteError(err.message);
      window.scrollTo(0, 0);
    } finally {
      setDeleting(null);
    }
  }

  return (
    <section>
      <div className="page-header">
        <h1>Recipes</h1>
        {isAdmin && <Link className="button" to="/recipes/new">+ Add Recipe</Link>}
      </div>

      <form className="search-form" onSubmit={handleSearch}>
        <input
          type="search"
          aria-label="Search recipes"
          placeholder="Search recipes..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      {deleteError && <p className="error error-banner" role="alert">{deleteError}</p>}

      {loading ? (
        <p>Loading recipes...</p>
      ) : error ? (
        <p className="error error-banner" role="alert">{error}</p>
      ) : recipes.length === 0 ? (
        <p>No recipes found.</p>
      ) : (
        <div className="grid">
          {recipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              isAdmin={isAdmin}
              onDelete={handleDelete}
              deleting={deleting !== null}
            />
          ))}
        </div>
      )}
    </section>
  );
}
