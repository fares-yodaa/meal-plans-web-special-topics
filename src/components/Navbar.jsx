import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Navbar() {
  const { user, logout, updateName } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function toggleEdit() {
    setName(user.name);
    setError('');
    setEditing(!editing);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!name.trim()) {
      setError('Name is required.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await updateName(name.trim());
      setEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <header className="header">
        <nav className="container nav">
          <Link to="/recipes" className="brand">Meal Plan</Link>
          <div className="nav-links">
            <NavLink to="/recipes">Recipes</NavLink>
            <NavLink to="/plans">My Plans</NavLink>
            {user.role === 'admin' && <NavLink to="/users">Users</NavLink>}
          </div>
          <div className="nav-user">
            <span className="user-name">{user.name}</span>
            <button type="button" className="secondary" onClick={toggleEdit}>Edit Name</button>
            <button type="button" className="secondary" onClick={logout}>Sign Out</button>
          </div>
        </nav>
      </header>
      {editing && (
        <div className="container edit-name-container">
          <form className="card edit-name" onSubmit={handleSubmit}>
            <label htmlFor="edit-name">Edit Name</label>
            <div className="edit-name-fields">
              <input
                id="edit-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={100}
                required
              />
              <button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
              <button type="button" className="secondary" onClick={() => setEditing(false)}>Cancel</button>
            </div>
            {error && <p className="error" role="alert">{error}</p>}
          </form>
        </div>
      )}
    </>
  );
}
