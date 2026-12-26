import { useAuth } from '../AuthContext.jsx';

export default function RecipesPage() {
  const { user } = useAuth();

  return (
    <section>
      <div className="page-header">
        <h1>Recipes</h1>
        {user.role === 'admin' && <button type="button">+ Add Recipe</button>}
      </div>
      <div className="card">
        <p>Recipes will be available here soon.</p>
      </div>
    </section>
  );
}
