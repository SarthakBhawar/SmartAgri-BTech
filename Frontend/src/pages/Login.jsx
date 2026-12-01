import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Phone, Lock, Eye, EyeOff, LogIn, Sprout, ArrowRight, AlertCircle } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ mobileNumber: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', form);
      login(data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check mobile number or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 bg-light d-flex flex-column justify-content-between py-4">

      {/* Main Auth Split Layout */}
      <main className="container py-4 py-md-5 my-auto">
        <div className="row justify-content-center">
          <div className="col-12 col-lg-10 col-xl-9">
            <div className="card border-0 shadow-lg rounded-4 overflow-hidden bg-white">
              <div className="row g-0">
                
                {/* Left Visual Column */}
                <div className="col-12 col-md-5 agri-hero-banner p-4 p-md-5 d-flex flex-column justify-content-between text-white">
                  <div>
                    <span className="agri-badge agri-badge-gold mb-3">
                      🌾 Kisan Portal
                    </span>
                    <h2 className="display-6 fw-extrabold text-white mb-2">
                      {t('welcomeBack') || 'Welcome Back!'}
                    </h2>
                    <p className="opacity-90 small mb-0 lh-base">
                      Access real-time APMC Mandi commodity prices, AI crop recommendations, and government schemes.
                    </p>
                  </div>

                  <div className="bg-white bg-opacity-15 p-3 rounded-4 border border-white border-opacity-25 mt-4 backdrop-blur">
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <Sprout className="w-5 h-5 text-warning" />
                      <strong className="text-warning small fw-bold">Daily APMC Feed Active</strong>
                    </div>
                    <p className="mb-0 small text-white-90">100% verified Government of India Agmarknet rates</p>
                  </div>
                </div>

                {/* Right Form Column */}
                <div className="col-12 col-md-7 p-4 p-md-5 my-auto">
                  <h3 className="h4 fw-extrabold text-dark mb-1">
                    {t('login') || 'Sign In to Your Account'}
                  </h3>
                  <p className="text-muted small mb-4">Enter your mobile number and password to access your dashboard</p>

                  {error && (
                    <div className="alert alert-danger border-0 rounded-3 small p-3 mb-3 d-flex align-items-center gap-2">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <div>{error}</div>
                    </div>
                  )}

                  <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <label className="form-label fw-bold text-secondary small mb-1">
                        {t('mobileNumber') || 'Mobile Number (मोबाइल नंबर)'}
                      </label>
                      <div className="position-relative">
                        <Phone className="w-5 h-5 position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" />
                        <input
                          name="mobileNumber"
                          type="tel"
                          className="form-control form-control-lg ps-5 border-2 fw-bold text-dark"
                          placeholder="e.g. 9876543210"
                          value={form.mobileNumber}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="mb-4">
                      <label className="form-label fw-bold text-secondary small mb-1">
                        {t('password') || 'Password (पासवर्ड)'}
                      </label>
                      <div className="position-relative">
                        <Lock className="w-5 h-5 position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" />
                        <input
                          name="password"
                          type={showPassword ? 'text' : 'password'}
                          className="form-control form-control-lg ps-5 pe-5 border-2 fw-bold text-dark"
                          placeholder="••••••••"
                          value={form.password}
                          onChange={handleChange}
                          required
                        />
                        <button
                          type="button"
                          className="btn btn-link position-absolute top-50 end-0 translate-middle-y me-2 text-muted p-1"
                          onClick={() => setShowPassword((prev) => !prev)}
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>

                    <button className="btn btn-agri-primary w-100 py-3 fw-bold shadow-md d-flex align-items-center justify-content-center gap-2 mb-3" type="submit" disabled={loading}>
                      {loading ? 'Signing In...' : <><LogIn className="w-5 h-5" /> {t('login') || 'Sign In'} <ArrowRight className="w-4 h-4" /></>}
                    </button>
                  </form>

                  <p className="text-center text-muted small mb-0 pt-2 border-top">
                    {t('newHere') || 'New to SmartAgri?'} <Link to="/register" className="text-success fw-bold text-decoration-none">{t('createAccount') || 'Create Account'}</Link>
                  </p>
                </div>

              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-3 text-muted small border-top bg-white">
        © {new Date().getFullYear()} SmartAgri. Empowering Agriculture.
      </footer>
    </div>
  );
}