import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function money(value) {
  return Number(value).toFixed(2) + ' JOD';
}

export default function PlanDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [name, setName] = useState('');
  const [recipeId, setRecipeId] = useState('');
  const [day, setDay] = useState('Monday');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [addError, setAddError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadPlan() {
      setLoading(true);
      setError('');
      try {
        const [planData, recipeData] = await Promise.all([
          api('/api/plans/' + id),
          api('/api/recipes')
        ]);
        if (active) {
          setData(planData);
          setName(planData.plan.name);
          setRecipes(recipeData.recipes);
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

    loadPlan();
    return () => {
      active = false;
    };
  }, [id]);

  async function reloadPlan() {
    const planData = await api('/api/plans/' + id);
    setData(planData);
  }

  async function handleRename(event) {
    event.preventDefault();
    setActionError('');
    if (!name.trim() || name.trim().length > 200) {
      setActionError('Plan name is required and must be 200 characters or fewer.');
      return;
    }

    setBusy(true);
    try {
      const result = await api('/api/plans/' + id, {
        method: 'PUT',
        body: JSON.stringify({ name: name.trim() })
      });
      setData((current) => ({ ...current, plan: result.plan }));
      setName(result.plan.name);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete ' + data.plan.name + ' and its meals?')) {
      return;
    }

    setBusy(true);
    setActionError('');
    try {
      await api('/api/plans/' + id, { method: 'DELETE' });
      navigate('/plans');
    } catch (err) {
      setActionError(err.message);
      setBusy(false);
    }
  }

  async function handleAdd(event) {
    event.preventDefault();
    setAddError('');
    if (!recipeId) {
      setAddError('Please choose a recipe.');
      return;
    }

    setBusy(true);
    try {
      await api('/api/plans/' + id + '/meals', {
        method: 'POST',
        body: JSON.stringify({ recipe_id: Number(recipeId), day_of_week: day })
      });
      setRecipeId('');
      await reloadPlan();
    } catch (err) {
      setAddError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleRemove(mealId) {
    setBusy(true);
    setActionError('');
    setAddError('');
    try {
      const result = await api('/api/plans/' + id + '/meals/' + mealId, { method: 'DELETE' });
      setData((current) => ({
        ...current,
        meals: current.meals.filter((meal) => meal.id !== mealId),
        total_cost: result.total_cost,
        remaining_budget: result.remaining_budget
      }));
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <p>Loading plan...</p>;
  }

  if (error) {
    return (
      <section>
        <p><Link className="back-link" to="/plans">Back to My Plans</Link></p>
        <p className="error error-banner" role="alert">{error}</p>
      </section>
    );
  }

  const { plan, meals, total_cost, remaining_budget } = data;

  return (
    <section>
      <p><Link className="back-link" to="/plans">Back to My Plans</Link></p>
      <div className="page-header">
        <h1 className="plan-title">{plan.name}</h1>
        <button type="button" className="secondary" onClick={handleDelete} disabled={busy}>Delete Plan</button>
      </div>

      <form className="search-form" onSubmit={handleRename} noValidate>
        <input aria-label="Plan name" value={name} onChange={(event) => setName(event.target.value)} required />
        <button type="submit" className="secondary" disabled={busy}>Rename Plan</button>
      </form>

      {actionError && <p className="error error-banner" role="alert">{actionError}</p>}

      <div className="two-column">
        <div className="stack">
          <h2 className="section-title">Meals by Day</h2>
          {meals.length === 0 ? (
            <p>No meals added yet.</p>
          ) : (
            days.filter((item) => meals.some((meal) => meal.day_of_week === item)).map((item) => (
              <div className="card day-card" key={item}>
                <h3>{item}</h3>
                {meals.filter((meal) => meal.day_of_week === item).map((meal) => (
                  <div className="meal-row" key={meal.id}>
                    <span>{meal.title}</span>
                    <div className="meal-actions">
                      <span>{money(Number(meal.cost_per_serving) * plan.people)}</span>
                      <button type="button" className="secondary" disabled={busy} onClick={() => handleRemove(meal.id)}>
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ))
          )}
        </div>

        <div className="stack mobile-first">
          <div className="card side-card">
            <h2>Total: {money(total_cost)} / Budget: {money(plan.budget)}</h2>
            <p>Remaining: {money(remaining_budget)} | People: {plan.people}</p>
            <p className="muted">Meal cost = cost per serving × number of people</p>
          </div>

          <div className="card side-card">
            <h2>Add a Recipe</h2>
            <form onSubmit={handleAdd} noValidate>
              <div className="add-meal-fields">
                <div className="field">
                  <label htmlFor="day">Day</label>
                  <select id="day" value={day} onChange={(event) => setDay(event.target.value)}>
                    {days.map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="recipe">Recipe</label>
                  <select id="recipe" value={recipeId} onChange={(event) => setRecipeId(event.target.value)}>
                    <option value="">Choose a recipe</option>
                    {recipes.map((recipe) => (
                      <option key={recipe.id} value={recipe.id}>
                        {recipe.title} - {money(recipe.cost_per_serving)} × {plan.people} = {money(Number(recipe.cost_per_serving) * plan.people)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {recipes.length === 0 && <p>No recipes available.</p>}
              <button className="full-width" type="submit" disabled={busy || recipes.length === 0}>Add to Plan</button>
              {addError && <p className="error error-banner add-error" role="alert">{addError}</p>}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
