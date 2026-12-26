import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

function money(value) {
  return Number(value).toFixed(2) + ' JOD';
}

export default function PlansPage() {
  const [plans, setPlans] = useState([]);
  const [form, setForm] = useState({ name: '', budget: '', people: '1' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    async function loadPlans() {
      try {
        const data = await api('/api/plans');
        setPlans(data.plans);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadPlans();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleCreate(event) {
    event.preventDefault();
    setFormError('');

    const name = form.name.trim();
    const budget = Number(form.budget);
    const people = Number(form.people);

    if (!name || name.length > 200) {
      setFormError('Plan name is required and must be 200 characters or fewer.');
      return;
    }
    if (!form.budget.trim() || !Number.isFinite(budget) || budget <= 0 || budget > 99999999.99) {
      setFormError('Budget must be a number greater than 0 and no more than 99999999.99.');
      return;
    }
    if (Number(budget.toFixed(2)) !== budget) {
      setFormError('Budget can have at most two decimal places.');
      return;
    }
    if (!Number.isInteger(people) || people < 1 || people > 2147483647) {
      setFormError('Number of people must be a positive whole number.');
      return;
    }

    setSaving(true);
    try {
      const data = await api('/api/plans', {
        method: 'POST',
        body: JSON.stringify({ name, budget, people })
      });
      setPlans((current) => [{ ...data.plan, total_cost: 0 }, ...current]);
      setForm({ name: '', budget: '', people: '1' });
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(plan) {
    if (!window.confirm('Delete ' + plan.name + ' and its meals?')) {
      return;
    }

    setDeleting(plan.id);
    setDeleteError('');
    try {
      await api('/api/plans/' + plan.id, { method: 'DELETE' });
      setPlans((current) => current.filter((item) => item.id !== plan.id));
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeleting(null);
    }
  }

  return (
    <section>
      <div className="page-header">
        <h1>My Plans</h1>
      </div>

      <div className="two-column">
        <div className="stack">
          <h2 className="section-title">Your Plans</h2>
          {deleteError && <p className="error error-banner" role="alert">{deleteError}</p>}
          {loading ? (
            <p>Loading plans...</p>
          ) : error ? (
            <p className="error error-banner" role="alert">{error}</p>
          ) : plans.length === 0 ? (
            <p>No meal plans yet. Create a plan to get started.</p>
          ) : (
            plans.map((plan) => (
              <div className="card plan-card" key={plan.id}>
                <div className="plan-card-header">
                  <h3>{plan.name}</h3>
                  <div className="actions">
                    <Link className="button secondary" to={'/plans/' + plan.id}>Open Plan</Link>
                    <button
                      type="button"
                      className="secondary"
                      disabled={deleting !== null}
                      onClick={() => handleDelete(plan)}
                    >
                      {deleting === plan.id ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </div>
                <p>Budget: {money(plan.budget)} | People: {plan.people}</p>
                <p>Total: {money(plan.total_cost)}</p>
              </div>
            ))
          )}
        </div>

        <div className="card side-card mobile-first">
          <h2>Create a Plan</h2>
          <form onSubmit={handleCreate} noValidate>
            <div className="field">
              <label htmlFor="plan-name">Plan name</label>
              <input id="plan-name" name="name" value={form.name} onChange={handleChange} required />
            </div>
            <div className="create-plan-numbers">
              <div className="field">
                <label htmlFor="plan-budget">Budget (JOD)</label>
                <input id="plan-budget" name="budget" type="text" inputMode="decimal" value={form.budget} onChange={handleChange} required />
              </div>
              <div className="field">
                <label htmlFor="plan-people">Number of people</label>
                <input id="plan-people" name="people" type="text" inputMode="numeric" value={form.people} onChange={handleChange} required />
              </div>
            </div>
            {formError && <p className="error error-banner" role="alert">{formError}</p>}
            <button className="full-width" type="submit" disabled={saving || loading}>
              {saving ? 'Creating...' : 'Create Plan'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
