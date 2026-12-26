import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function UsersPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    async function loadUsers() {
      try {
        const data = await api('/api/users');
        setUsers(data.users);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadUsers();
  }, []);

  async function handleDelete(selected) {
    if (!window.confirm('Delete ' + selected.name + ' and their meal plans?')) {
      return;
    }

    setDeleting(selected.id);
    setDeleteError('');
    try {
      await api('/api/users/' + selected.id, { method: 'DELETE' });
      setUsers((current) => current.filter((item) => item.id !== selected.id));
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeleting(null);
    }
  }

  return (
    <section>
      <div className="page-header">
        <h1>Users</h1>
      </div>
      {deleteError && <p className="error" role="alert">{deleteError}</p>}
      {loading ? (
        <p>Loading users...</p>
      ) : error ? (
        <p className="error" role="alert">{error}</p>
      ) : users.length === 0 ? (
        <p>No users found.</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((item) => (
                <tr key={item.id}>
                  <td data-label="Name">{item.name}</td>
                  <td data-label="Email">{item.email}</td>
                  <td data-label="Role">{item.role}</td>
                  <td data-label="Action">
                    {item.id === user.id ? (
                      'You'
                    ) : (
                      <button
                        type="button"
                        className="secondary"
                        disabled={deleting !== null}
                        onClick={() => handleDelete(item)}
                      >
                        {deleting === item.id ? 'Deleting...' : 'Delete'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
