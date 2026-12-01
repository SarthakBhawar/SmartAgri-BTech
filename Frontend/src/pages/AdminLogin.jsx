import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Lock, Phone, ArrowRight, AlertCircle, Sparkles, Building2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AdminLogin() {
  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleFillDemoAdmin = () => {
    setMobileNumber('9999999999');
    setPassword('admin123');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await api.post('/auth/admin-login', { mobileNumber, password });
      if (data.token) {
        login(data);
        navigate('/admin/schemes');
      } else {
        setError('Login failed: Token not received');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid admin credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 bg-slate-900 d-flex align-items-center justify-content-center py-5 px-3" style={{ backgroundColor: '#0f172a' }}>
      <div className="w-100" style={{ maxWidth: '440px' }}>
        
        {/* Top Header Logo */}
        <div className="text-center mb-4">
          <div className="d-inline-flex align-items-center justify-content-center bg-success text-white rounded-circle p-3 shadow-lg mb-3" style={{ width: '64px', height: '64px' }}>
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h2 className="fw-extrabold text-white mb-1">SmartAgri Admin Portal</h2>
          <p className="text-slate-400 small mb-0">Manage Government Schemes & MongoDB Content</p>
        </div>

        {/* Card */}
        <div className="card border-0 shadow-2xl rounded-4 overflow-hidden bg-white">
          <div className="card-body p-4 p-sm-5">
            <h4 className="fw-bold text-dark mb-4 text-center">Administrator Sign In</h4>

            {error && (
              <div className="alert alert-danger d-flex align-items-center gap-2 rounded-3 small mb-4 py-2.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <div>{error}</div>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label text-dark small fw-bold">Admin Mobile Number</label>
                <div className="position-relative">
                  <Phone className="w-5 h-5 text-muted position-absolute top-50 start-0 translate-middle-y ms-3" />
                  <input
                    type="text"
                    className="form-control form-control-lg ps-5 border-2 rounded-3 text-dark fw-bold"
                    placeholder="Enter mobile number"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label text-dark small fw-bold">Admin Password</label>
                <div className="position-relative">
                  <Lock className="w-5 h-5 text-muted position-absolute top-50 start-0 translate-middle-y ms-3" />
                  <input
                    type="password"
                    className="form-control form-control-lg ps-5 border-2 rounded-3 text-dark fw-bold"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-success btn-lg w-100 fw-bold rounded-3 shadow-md d-flex align-items-center justify-content-center gap-2 mb-3"
              >
                {loading ? 'Authenticating Admin...' : <>Log In to Admin Portal <ArrowRight className="w-5 h-5" /></>}
              </button>

              <button
                type="button"
                className="btn btn-outline-warning btn-sm w-100 fw-bold rounded-3 py-2 d-flex align-items-center justify-content-center gap-1.5"
                onClick={handleFillDemoAdmin}
              >
                <Sparkles className="w-4 h-4 text-amber-500" /> Fill Demo Admin (9999999999 / admin123)
              </button>
            </form>
          </div>

          <div className="card-footer bg-light p-3 text-center border-top">
            <Link to="/dashboard" className="text-decoration-none small text-muted fw-bold">
              ← Return to Farmer Portal Dashboard
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
