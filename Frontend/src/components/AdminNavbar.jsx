import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, LayoutDashboard, Users, Landmark, FileUp, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminNavbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const navLinks = [
    { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Manage Users', to: '/admin/users', icon: Users },
    { label: 'Manage Schemes (MongoDB)', to: '/admin/schemes', icon: Landmark },
    { label: 'Upload Mandi Prices JSON', to: '/admin/mandi-upload', icon: FileUp },
  ];

  return (
    <header className="bg-slate-950 border-bottom border-slate-800 text-white sticky-top shadow-md" style={{ backgroundColor: '#020617', zIndex: 1040 }}>
      <div className="container-fluid px-3 px-md-4 py-2.5">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
          
          {/* Brand Logo */}
          <div className="d-flex align-items-center gap-3">
            <Link to="/admin/dashboard" className="d-flex align-items-center gap-2 text-decoration-none">
              <span className="fs-3">🛡️</span>
              <div>
                <strong className="fs-5 text-success fw-extrabold d-block lh-1">SmartAgri Admin</strong>
                <span className="small text-slate-400 fw-semibold">Government & Mandi Management Portal</span>
              </div>
            </Link>
          </div>

          {/* Admin Navigation Links */}
          <nav className="d-flex flex-wrap align-items-center gap-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`btn btn-sm rounded-pill px-3 py-1.5 fw-bold d-inline-flex align-items-center gap-2 transition-all ${
                    isActive
                      ? 'btn-success text-white shadow-sm'
                      : 'btn-outline-secondary text-slate-300 border-slate-700 hover-white'
                  }`}
                >
                  <Icon className="w-4 h-4" /> {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Admin Profile & Logout */}
          <div className="d-flex align-items-center gap-3">
            <div className="d-none d-lg-flex flex-column align-items-end lh-sm">
              <strong className="text-white small">{user?.name || 'Administrator'}</strong>
              <span className="badge bg-danger text-white rounded-pill px-2 py-0.5 mt-0.5" style={{ fontSize: '10px' }}>
                ROLE: ADMIN
              </span>
            </div>

            <button
              type="button"
              className="btn btn-outline-danger btn-sm rounded-pill px-3 py-1.5 fw-bold d-inline-flex align-items-center gap-1.5"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>

        </div>
      </div>
    </header>
  );
}
