import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';

export default function RecipeFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    image_url: '',
    cost_per_serving: ''
  });
  const [loading, setLoading] = useState(Boolean(id));
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [searchError, setSearchError] = useState('');

  useEffect(() => {
    if (!id) {
      return;
    }

    let active = true;

    async function loadRecipe() {
      setLoading(true);
      setLoadError('');
      try {
        const data = await api('/api/recipes/' + id);
        if (active) {
          const recipe = data.recipe;
          setForm({
            title: recipe.title,
            description: recipe.description || '',
            category: recipe.category || '',
            image_url: recipe.image_url || '',
            cost_per_serving: String(recipe.cost_per_serving)
          });
        }
      } catch (err) {
        if (active) {
          setLoadError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadRecipe();
    return () => {
      active = false;
    };
  }, [id]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSearch(event) {
    event.preventDefault();
    setSearchError('');
    setResults([]);
    setSearched(false);

    if (!search.trim()) {
      setSearchError('Please enter a recipe name to search.');
      return;
    }

    setSearching(true);
    try {
      const data = await api('/api/themealdb/search?q=' + encodeURIComponent(search.trim()));
      setResults(data.meals);
      setSearched(true);
    } catch (err) {
      setSearchError(err.message);
    } finally {
      setSearching(false);
    }
  }

  function useRecipe(meal) {
    setForm((current) => ({
      ...current,
      title: meal.title,
      category: meal.category,
      description: meal.description,
      image_url: meal.image_url
    }));
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const costText = form.cost_per_serving.trim();
    const cost = Number(costText);

    if (!form.title.trim()) {
      setError('Title is required.');
      return;
    }
    if (form.title.trim().length > 200) {
      setError('Title must be 200 characters or fewer.');
      return;
    }
    if (!costText || !Number.isFinite(cost) || cost < 0) {
      setError('Cost per serving must be a number greater than or equal to 0.');
      return;
    }
    if (!/^\d+(\.\d{1,2})?$/.test(costText)) {
      setError('Cost per serving can have at most two decimal places');
      return;
    }
    if (cost > 99999999.99) {
      setError('Cost per serving must be 99999999.99 or less.');
      return;
    }
    if (form.category.trim().length > 100) {
      setError('Category must be 100 characters or fewer.');
      return;
    }

    setSaving(true);
    try {
      await api(id ? '/api/recipes/' + id : '/api/recipes', {
        method: id ? 'PUT' : 'POST',
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim(),
          category: form.category.trim(),
          image_url: form.image_url.trim(),
          cost_per_serving: cost
        })
      });
      navigate('/recipes');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section>
      <p><Link className="back-link" to="/recipes">Back to Recipes</Link></p>
      <h1>{id ? 'Edit Recipe' : 'Add Recipe'}</h1>

      <div className="recipe-layout">
        <div className="card side-card">
          <h2>Find a recipe on TheMealDB</h2>
          <form className="search-form" onSubmit={handleSearch} noValidate>
            <input
              type="search"
              aria-label="Search TheMealDB"
              placeholder="Search TheMealDB..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <button type="submit" disabled={searching || loading || Boolean(loadError)}>
              {searching ? 'Searching...' : 'Search TheMealDB'}
            </button>
          </form>

          {searching && <p>Searching TheMealDB...</p>}
          {searchError && <p className="error error-banner" role="alert">{searchError}</p>}
          {searched && results.length === 0 && <p>No recipes found on TheMealDB.</p>}

          <div className="stack">
            {results.map((meal) => (
              <div className="card mealdb-result" key={meal.id} onClick={() => useRecipe(meal)}>
                <div>
                  <strong>{meal.title}</strong>
                  <p>{meal.category}</p>
                </div>
                <button type="button" className="secondary" onClick={(event) => {
                  event.stopPropagation();
                  useRecipe(meal);
                }}>
                  Use Recipe
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="card recipe-form">
          <h2>Recipe Details</h2>
          {loading ? (
            <p>Loading recipe...</p>
          ) : loadError ? (
            <p className="error error-banner" role="alert">{loadError}</p>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <div className="field">
                <label htmlFor="title">Title *</label>
                <input id="title" name="title" value={form.title} onChange={handleChange} required />
              </div>
              <div className="field">
                <label htmlFor="description">Description</label>
                <textarea id="description" name="description" rows={4} value={form.description} onChange={handleChange} />
              </div>
              <div className="form-row">
                <div className="field">
                  <label htmlFor="category">Category</label>
                  <input id="category" name="category" value={form.category} onChange={handleChange} />
                </div>
                <div className="field">
                  <label htmlFor="cost_per_serving">Cost per serving (JOD) *</label>
                  <input
                    id="cost_per_serving"
                    name="cost_per_serving"
                    type="text"
                    inputMode="decimal"
                    value={form.cost_per_serving}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="image_url">Image URL</label>
                <input id="image_url" name="image_url" value={form.image_url} onChange={handleChange} />
              </div>
              {error && <p className="error error-banner" role="alert">{error}</p>}
              <div className="actions">
                <button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Recipe'}</button>
                <Link className="button secondary" to="/recipes">Cancel</Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
