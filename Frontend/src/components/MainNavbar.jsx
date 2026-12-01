import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, User, X, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import LanguageSwitcher from './LanguageSwitcher';

const tickerItems = [
  { crop: "Pomegranate (अनार)", price: "₹8,500/qtl", change: "+4.0%", up: true },
  { crop: "Soybean (सोयाबीन)", price: "₹6,330/qtl", change: "+2.5%", up: true },
  { crop: "Onion (प्याज)", price: "₹3,800/qtl", change: "+5.4%", up: true },
  { crop: "Cotton (कपास)", price: "₹8,100/qtl", change: "+1.8%", up: true },
  { crop: "Wheat (गेहूं)", price: "₹2,275/qtl", change: "+3.2%", up: true },
  { crop: "Arhar / Tur (तुवर)", price: "₹10,000/qtl", change: "+4.1%", up: true },
  { crop: "Potato (आलू)", price: "₹1,300/qtl", change: "+2.1%", up: true }
];

export default function MainNavbar({ onSidebarToggle, hideTicker = false }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Farmer Navigation Links
  const links = [
    { label: t('dashboard') || 'Dashboard', to: '/dashboard', active: location.pathname === '/dashboard' },
    { label: t('cropAdvisor') || 'Smart Crop Advisor', to: '/smart-crop-advisor', active: location.pathname === '/smart-crop-advisor' },
    { label: t('weather') || 'Weather', to: '/weathercard', active: location.pathname === '/weathercard' },
    { label: t('mandiPrices') || 'Mandi Market Prices', to: '/market-finder', active: location.pathname === '/market-finder' || location.pathname === '/mandi-tracker' },
    { label: t('govtSchemes') || 'Government Schemes', to: '/government-schemes', active: location.pathname.startsWith('/government-schemes') },
  ];

  const renderLinks = (mobile = false) => (
    <nav className={mobile ? 'd-flex flex-column gap-2 py-2' : 'd-none d-lg-flex align-items-center gap-4'}>
      {links.map((link) => (
        <Link
          key={link.label}
          to={link.to}
          onClick={() => setMobileNavOpen(false)}
          aria-current={link.active ? 'page' : undefined}
          className={`text-decoration-none fw-bold ${link.active ? 'text-success border-bottom border-2 border-success pb-1' : 'text-dark hover-success'}`}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );

  return (
    <header className="sticky-top shadow-sm bg-white" style={{ zIndex: 1030 }}>
      {/* Live Market Ticker Marquee Header */}
      {!hideTicker && (
        <div className="ticker-wrapper py-1.5 px-3 small fw-bold">
          <div className="ticker-content">
            <span className="me-4 text-warning">⚡ LIVE AGMARKNET MANDI RATES:</span>
            {tickerItems.map((item, idx) => (
              <span key={idx} className="me-5 d-inline-flex align-items-center gap-1">
                <span>{item.crop}:</span>
                <strong className="text-white ms-1">{item.price}</strong>
                <span className={`badge ${item.up ? 'bg-success' : 'bg-danger'} px-1.5 py-0.5 rounded ms-1`}>
                  {item.up ? <ArrowUpRight className="w-3 h-3 d-inline" /> : <ArrowDownRight className="w-3 h-3 d-inline" />}
                  {item.change}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="agri-navbar px-3 py-2.5">
        <div className="container-fluid px-0 d-flex align-items-center justify-content-between gap-2">
          <div className="d-flex align-items-center gap-3">
            {onSidebarToggle && (
              <button
                className="btn btn-outline-success d-lg-none p-2 rounded-3"
                type="button"
                onClick={onSidebarToggle}
                aria-label="Open dashboard menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
            <Link to="/" className="d-flex align-items-center gap-2 text-decoration-none">
              <span className="fs-2" aria-hidden="true">🌾</span>
              <div className="lh-1">
                <strong className="fs-4 text-success fw-extrabold d-block">{t('smartAgri') || 'SmartAgri'}</strong>
                <span className="small text-muted fw-semibold">Farmer Empowerment Portal</span>
              </div>
            </Link>
          </div>

          {renderLinks()}

          <div className="d-flex align-items-center gap-2">
            <LanguageSwitcher />

            {!onSidebarToggle && (
              <button
                className="btn btn-outline-success d-lg-none p-2 rounded-3"
                type="button"
                onClick={() => setMobileNavOpen((open) => !open)}
                aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileNavOpen}
              >
                {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            )}
            {user ? (
              <div className="position-relative">
                <button
                  type="button"
                  className="btn btn-light border rounded-pill px-2.5 px-sm-3 py-1.5 d-flex align-items-center gap-2 shadow-sm"
                  onClick={() => setAccountOpen((open) => !open)}
                  aria-expanded={accountOpen}
                >
                  <div className="bg-success text-white rounded-circle fw-bold d-flex align-items-center justify-content-center" style={{ width: 34, height: 34 }}>
                    {user.name?.[0]?.toUpperCase() || <User className="w-4 h-4 text-white" />}
                  </div>
                  <span className="fw-bold text-dark d-none d-sm-inline">{user.name || 'Farmer Account'}</span>
                  <ChevronDown className="w-4 h-4 text-muted" />
                </button>
                {accountOpen && (
                  <div className="dropdown-menu d-block shadow-lg border-0 rounded-4 mt-2 end-0 p-2" style={{ position: 'absolute', top: '100%', right: 0, minWidth: '220px', zIndex: 1050 }}>
                    {/* STRICT REQUIREMENT: Farmer Dropdown MUST show ONLY name, phone number, location, and logout */}
                    <div className="px-3 py-2 border-bottom">
                      <strong className="d-block text-dark small">{user.name || 'Farmer Account'}</strong>
                      {user.mobileNumber && <span className="text-muted small d-block">📱 {user.mobileNumber}</span>}
                      {user.district && <span className="badge bg-success-subtle text-success rounded-pill px-2 py-0.5 mt-1 small">📍 {user.district}, {user.state || 'MH'}</span>}
                    </div>
                    <button
                      type="button"
                      className="dropdown-item text-danger fw-bold rounded-3 py-2 mt-1 d-flex align-items-center gap-2"
                      onClick={() => {
                        logout();
                        navigate('/login');
                      }}
                    >
                      <LogOut className="w-4 h-4" /> {t('logout') || 'Logout'}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link className="btn btn-agri-primary rounded-pill px-3 px-sm-4 fw-bold" to="/login">
                {t('login') || 'Login'} / {t('register') || 'Register'}
              </Link>
            )}
          </div>
        </div>
        {mobileNavOpen && <div className="d-lg-none border-top mt-2 pt-2">{renderLinks(true)}</div>}
      </div>
    </header>
  );
}
