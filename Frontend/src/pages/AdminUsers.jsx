import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, Search, RefreshCw, ShieldCheck, UserCheck } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

import AdminNavbar from '../components/AdminNavbar';

export default function AdminUsers() {
  const { logout } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users');
      if (data && Array.isArray(data.users)) {
        setUsers(data.users);
      }
    } catch (err) {
      console.error('Failed to fetch user list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = users.filter(u => {
    const q = searchTerm.toLowerCase();
    return (u.name || '').toLowerCase().includes(q) ||
           (u.mobileNumber || '').includes(q) ||
           (u.role || '').toLowerCase().includes(q);
  });

  return (
    <div className="min-vh-100 bg-slate-900 text-white" style={{ backgroundColor: '#0f172a' }}>
      <AdminNavbar />

      <main className="container-fluid max-w-7xl py-5 px-4">
        {/* Navigation Tabs */}
        <div className="d-flex flex-wrap gap-2 mb-4 pb-2 border-bottom border-slate-800">
          <Link to="/admin/dashboard" className="btn btn-outline-light text-slate-300 fw-bold rounded-pill px-4 py-2">
            📊 Admin Overview
          </Link>
          <Link to="/admin/users" className="btn btn-success fw-bold rounded-pill px-4 py-2">
            👥 Manage Users
          </Link>
          <Link to="/admin/schemes" className="btn btn-outline-light text-slate-300 fw-bold rounded-pill px-4 py-2">
            🏛️ Manage Schemes (MongoDB)
          </Link>
        </div>

        {/* Card */}
        <div className="card border-0 shadow-lg rounded-4 overflow-hidden bg-slate-800 text-white" style={{ backgroundColor: '#1e293b' }}>
          <div className="card-header bg-slate-950 p-4 border-bottom border-slate-700 d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
            <div>
              <h4 className="fw-bold text-white mb-1 d-flex align-items-center gap-2">
                <Users className="text-sky-400 w-6 h-6" /> User Accounts Directory ({filteredUsers.length})
              </h4>
              <p className="text-slate-400 small mb-0">System roles verified from MongoDB database.</p>
            </div>

            <div className="position-relative" style={{ minWidth: '260px' }}>
              <Search className="w-4 h-4 text-slate-400 position-absolute top-50 start-0 translate-middle-y ms-3" />
              <input
                type="text"
                className="form-control bg-slate-900 border-slate-700 text-white ps-5 rounded-pill"
                placeholder="Search user or mobile..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="text-center py-5 text-slate-400">
              <RefreshCw className="w-8 h-8 spin text-success mb-2" />
              <p className="fw-bold">Fetching MongoDB user list...</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-dark table-hover align-middle mb-0" style={{ backgroundColor: '#1e293b' }}>
                <thead>
                  <tr className="text-slate-400">
                    <th className="ps-4">User Name</th>
                    <th>Mobile Number</th>
                    <th>System Role</th>
                    <th>District & State</th>
                    <th className="pe-4 text-end">Registered Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => (
                    <tr key={u._id}>
                      <td className="ps-4">
                        <strong className="text-white d-block">{u.name || 'N/A'}</strong>
                        <span className="small text-slate-400">ID: {u._id}</span>
                      </td>
                      <td>
                        <span className="fw-mono text-emerald-400">📱 {u.mobileNumber}</span>
                      </td>
                      <td>
                        <span className={`badge ${u.role === 'admin' ? 'bg-danger text-white' : 'bg-success-subtle text-success'} px-3 py-1.5 rounded-pill fw-bold`}>
                          {u.role === 'admin' ? '🛡️ Admin' : '🌾 Farmer'}
                        </span>
                      </td>
                      <td>
                        <span className="small text-slate-300">
                          {u.district ? `📍 ${u.district}, ${u.state || 'MH'}` : 'Not Specified'}
                        </span>
                      </td>
                      <td className="pe-4 text-end text-slate-400 small">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
