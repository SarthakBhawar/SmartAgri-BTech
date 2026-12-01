import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, Users, Landmark, FileText, Activity, 
  ArrowUpRight, RefreshCw, ChevronRight, CheckCircle2, Lock
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

import AdminNavbar from '../components/AdminNavbar';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/dashboard');
      if (data.success) {
        setMetrics(data.metrics);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch admin dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="min-vh-100 bg-slate-900 text-white" style={{ backgroundColor: '#0f172a' }}>
      <AdminNavbar />

      {/* Main Content */}
      <main className="container-fluid max-w-7xl py-5 px-4">
        
        {/* Navigation Tabs */}
        <div className="d-flex flex-wrap gap-2 mb-4 pb-2 border-bottom border-slate-800">
          <Link to="/admin/dashboard" className="btn btn-success fw-bold rounded-pill px-4 py-2">
            📊 Admin Overview
          </Link>
          <Link to="/admin/users" className="btn btn-outline-light text-slate-300 fw-bold rounded-pill px-4 py-2">
            👥 Manage Users
          </Link>
          <Link to="/admin/schemes" className="btn btn-outline-light text-slate-300 fw-bold rounded-pill px-4 py-2">
            🏛️ Manage Schemes (MongoDB)
          </Link>
        </div>

        {error && (
          <div className="alert alert-danger rounded-3 mb-4">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-5">
            <RefreshCw className="w-8 h-8 spin text-success mb-2" />
            <p className="fw-bold">Loading System Analytics...</p>
          </div>
        ) : (
          <>
            {/* Metric Cards Grid */}
            <div className="row g-4 mb-5">
              <div className="col-12 col-sm-6 col-xl-3">
                <div className="p-4 rounded-4 bg-slate-800 border border-slate-700 h-100" style={{ backgroundColor: '#1e293b' }}>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <span className="text-slate-400 small fw-bold">TOTAL REGISTERED USERS</span>
                    <Users className="w-6 h-6 text-sky-400" />
                  </div>
                  <h2 className="display-6 fw-extrabold text-white mb-1">{metrics?.totalUsers || 0}</h2>
                  <span className="text-slate-400 small">{metrics?.farmerUsers || 0} Farmers · {metrics?.adminUsers || 0} Admin</span>
                </div>
              </div>

              <div className="col-12 col-sm-6 col-xl-3">
                <div className="p-4 rounded-4 bg-slate-800 border border-slate-700 h-100" style={{ backgroundColor: '#1e293b' }}>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <span className="text-slate-400 small fw-bold">MONGODB SCHEMES</span>
                    <Landmark className="w-6 h-6 text-emerald-400" />
                  </div>
                  <h2 className="display-6 fw-extrabold text-white mb-1">{metrics?.totalSchemes || 0}</h2>
                  <span className="text-slate-400 small">{metrics?.centralSchemes || 0} Central · {metrics?.stateSchemes || 0} State</span>
                </div>
              </div>

              <div className="col-12 col-sm-6 col-xl-3">
                <div className="p-4 rounded-4 bg-slate-800 border border-slate-700 h-100" style={{ backgroundColor: '#1e293b' }}>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <span className="text-slate-400 small fw-bold">DATABASE FEED</span>
                    <Activity className="w-6 h-6 text-amber-400" />
                  </div>
                  <h2 className="fs-3 fw-bold text-success mb-1">Active</h2>
                  <span className="text-slate-400 small">{metrics?.database || 'MongoDB'}</span>
                </div>
              </div>

              <div className="col-12 col-sm-6 col-xl-3">
                <div className="p-4 rounded-4 bg-slate-800 border border-slate-700 h-100" style={{ backgroundColor: '#1e293b' }}>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <span className="text-slate-400 small fw-bold">SECURITY ENFORCEMENT</span>
                    <Lock className="w-6 h-6 text-purple-400" />
                  </div>
                  <h2 className="fs-3 fw-bold text-white mb-1">Role RBAC</h2>
                  <span className="text-slate-400 small">Strict Server Guards Active</span>
                </div>
              </div>
            </div>

            {/* Quick Action Links */}
            <div className="row g-4">
              <div className="col-12 col-md-6">
                <div className="p-4 rounded-4 bg-slate-800 border border-slate-700" style={{ backgroundColor: '#1e293b' }}>
                  <h4 className="fw-bold text-white mb-2 d-flex align-items-center gap-2">
                    <Landmark className="text-success w-5 h-5" /> Government Scheme Administration
                  </h4>
                  <p className="text-slate-300 small mb-4">Add new schemes, edit descriptions, or remove schemes directly from MongoDB database.</p>
                  <Link to="/admin/schemes" className="btn btn-success fw-bold rounded-pill px-4">
                    Open Schemes Content Manager →
                  </Link>
                </div>
              </div>

              <div className="col-12 col-md-6">
                <div className="p-4 rounded-4 bg-slate-800 border border-slate-700" style={{ backgroundColor: '#1e293b' }}>
                  <h4 className="fw-bold text-white mb-2 d-flex align-items-center gap-2">
                    <Users className="text-sky-400 w-5 h-5" /> User Accounts Directory
                  </h4>
                  <p className="text-slate-300 small mb-4">Inspect registered farmers, mobile numbers, and verify system roles.</p>
                  <Link to="/admin/users" className="btn btn-outline-light fw-bold rounded-pill px-4">
                    View All Registered Users →
                  </Link>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
