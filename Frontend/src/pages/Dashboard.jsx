import { Link } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Sprout, CloudSun, TrendingUp, Landmark,
  Search, PhoneCall, MapPin, CheckCircle2,
  ExternalLink, LayoutDashboard, ShieldCheck,
  ChevronRight, Sparkles, RefreshCw
} from 'lucide-react';
import VoiceAssistant from '../components/VoiceAssistant';
import MainNavbar from '../components/MainNavbar';
import WeatherCard from './WeatherCard';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const defaultDistrictsList = [
  "All", "Latur", "Solapur", "Ahilyanagar", "Akola", "Amravati", 
  "Beed", "Buldhana", "Chhatrapati Sambhajinagar", "Dharashiv", 
  "Jalgaon", "Kolhapur", "Mumbai Suburban", "Nanded", "Sangli", "Washim"
];

function SidebarContent({ onNavClick, onClose, activeDistrict, onDistrictChange, districtsList = defaultDistrictsList }) {
  return (
    <div className="py-2">
      <div className="d-flex align-items-center justify-content-between mb-4 pb-2 border-bottom">
        <div className="d-flex align-items-center gap-2">
          <span className="fs-3">🧑‍🌾</span>
          <div>
            <h5 className="mb-0 fw-bold text-success">Farmer Portal</h5>
            <span className="small text-muted fw-semibold">Smart Agriculture Hub</span>
          </div>
        </div>
        {onClose && (
          <button type="button" className="btn-close d-lg-none" onClick={onClose} />
        )}
      </div>

      <nav className="nav flex-column gap-2 mb-4">
        <a href="#overview" className="nav-link bg-success text-white rounded-3 fw-bold p-3 d-flex align-items-center gap-2 shadow-sm" onClick={onNavClick}>
          <LayoutDashboard className="w-5 h-5" /> Overview
        </a>
        <Link to="/smart-crop-advisor" className="nav-link text-dark rounded-3 fw-bold p-3 hover-light d-flex align-items-center gap-2" onClick={onNavClick}>
          <Sprout className="w-5 h-5 text-success" /> Smart Crop Advisor
        </Link>
        <Link to="/disease-detector" className="nav-link text-dark rounded-3 fw-bold p-3 hover-light d-flex align-items-center gap-2" onClick={onNavClick}>
          <Search className="w-5 h-5 text-success" /> Tomato Disease Check
        </Link>
        <a href="#weather" className="nav-link text-dark rounded-3 fw-bold p-3 hover-light d-flex align-items-center gap-2" onClick={onNavClick}>
          <CloudSun className="w-5 h-5 text-sky-600" /> Live Weather Alerts
        </a>
        <a href="#market" className="nav-link text-dark rounded-3 fw-bold p-3 hover-light d-flex align-items-center gap-2" onClick={onNavClick}>
          <TrendingUp className="w-5 h-5 text-amber-600" /> Nearby Mandi Rates
        </a>
        <a href="#schemes" className="nav-link text-dark rounded-3 fw-bold p-3 hover-light d-flex align-items-center gap-2" onClick={onNavClick}>
          <Landmark className="w-5 h-5 text-purple-600" /> Relevant Schemes
        </a>
      </nav>

      {/* Quick Location Switcher Widget */}
      <div className="p-3 bg-light border rounded-4 mb-4">
        <div className="d-flex align-items-center gap-1.5 mb-2 text-success fw-bold small">
          <MapPin className="w-4 h-4" /> Nearby Mandi Location
        </div>
        <select 
          className="form-select form-select-sm border-2 fw-bold text-dark rounded-3 mb-2"
          value={activeDistrict}
          onChange={(e) => onDistrictChange(e.target.value)}
        >
          {districtsList.map(dist => (
            <option key={dist} value={dist}>
              {dist === 'All' ? 'All Districts (Latest Feed)' : `${dist} District`}
            </option>
          ))}
        </select>
        <span className="small text-muted d-block lh-sm">
          {activeDistrict === 'All'
            ? 'Showing latest mandi prices across the whole state.'
            : `Showing prices & weather tailored for ${activeDistrict}.`}
        </span>
      </div>

      <div className="p-3 bg-success bg-opacity-10 border border-success-subtle rounded-4 text-center">
        <span className="fs-2 d-block mb-1">📞</span>
        <strong className="d-block text-success fw-bold">Kisan Helpline</strong>
        <p className="small text-muted mb-2">Free Govt Agriculture Support</p>
        <a href="tel:18001801551" className="btn btn-agri-primary btn-sm w-100 fw-bold d-inline-flex align-items-center justify-content-center gap-2">
          <PhoneCall className="w-4 h-4" /> 1800-180-1551
        </a>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { i18n } = useTranslation();
  const currentLang = i18n.language || 'en';

  const [userState] = useState(user?.state || "Maharashtra");
  const [userDistrict, setUserDistrict] = useState(user?.district || "Latur");
  const [districtsList, setDistrictsList] = useState(defaultDistrictsList);

  const [schemes, setSchemes] = useState([]);
  const [schemesLoading, setSchemesLoading] = useState(false);

  const [nearbyPrices, setNearbyPrices] = useState([]);
  const [availableMandis, setAvailableMandis] = useState([]);
  const [marketLoading, setMarketLoading] = useState(false);
  const [marketSearch, setMarketSearch] = useState('');

  // Keep weather city valid even when "All" districts is selected for mandi rates
  const weatherCity = userDistrict === "All" ? (user?.district || "Latur") : userDistrict;
  const districtLabel = userDistrict === "All" ? "All Districts" : userDistrict;

  // Fetch Relevant Schemes Only (High impact farmer schemes)
  useEffect(() => {
    let isMounted = true;
    setSchemesLoading(true);
    api.get(`/schemes?relevantOnly=true&state=${encodeURIComponent(userState)}`)
      .then(res => {
        if (isMounted && res.data && res.data.schemes) {
          setSchemes(res.data.schemes);
        }
      })
      .catch(err => console.log('Backend schemes connection notice', err))
      .finally(() => { if (isMounted) setSchemesLoading(false); });

    return () => { isMounted = false; };
  }, [userState]);

  // Fetch Nearby Mandi Market Prices (reusable for initial load, refresh button, and tab focus)
  const fetchNearbyPrices = useCallback(() => {
    setMarketLoading(true);
    return api.get(`/mandi-prices?state=${encodeURIComponent(userState)}&district=${encodeURIComponent(userDistrict)}`)
      .then(res => {
        if (res.data && Array.isArray(res.data.data)) {
          setNearbyPrices(res.data.data);
          setAvailableMandis(res.data.availableMandis || []);
          if (Array.isArray(res.data.availableDistricts) && res.data.availableDistricts.length > 0) {
            setDistrictsList(Array.from(new Set([...defaultDistrictsList, ...res.data.availableDistricts])));
          }
        }
      })
      .catch(err => console.log('Backend nearby market connection notice', err))
      .finally(() => { setMarketLoading(false); });
  }, [userState, userDistrict]);

  useEffect(() => {
    fetchNearbyPrices();
  }, [fetchNearbyPrices]);

  // Auto-refresh prices when switching back to this tab after an Admin update
  useEffect(() => {
    const handleFocus = () => {
      fetchNearbyPrices();
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [fetchNearbyPrices]);

  const filteredNearbyPrices = nearbyPrices.filter(item => {
    if (!marketSearch.trim()) return true;
    const q = marketSearch.toLowerCase();
    return (item.crop || item.commodity || "").toLowerCase().includes(q) ||
           (item.mandi || item.market || "").toLowerCase().includes(q) ||
           (item.district || "").toLowerCase().includes(q) ||
           (item.variety || "").toLowerCase().includes(q);
  });

  return (
    <div className="dashboard-page bg-light min-vh-100 pb-5">

      <MainNavbar onSidebarToggle={() => setSidebarOpen(false)} />

      <div className="container-fluid px-3 px-lg-4 pt-4">
        <div className="row g-4">

          {/* Desktop Sidebar */}
          <aside className="d-none d-lg-block col-lg-3 col-xl-2">
            <div className="agri-card p-3 sticky-top" style={{ top: '90px' }}>
              <SidebarContent 
                activeDistrict={userDistrict}
                onDistrictChange={setUserDistrict}
                districtsList={districtsList}
              />
            </div>
          </aside>

          {/* Mobile Sidebar Drawer */}
          {sidebarOpen && (
            <>
              <div
                className="d-lg-none position-fixed inset-0 bg-dark bg-opacity-50"
                style={{ zIndex: 1040, top: 0, left: 0, right: 0, bottom: 0 }}
                onClick={() => setSidebarOpen(false)}
              />
              <aside
                className="d-lg-none bg-white p-4 position-fixed top-0 start-0 bottom-0 shadow-lg"
                style={{ width: '300px', maxWidth: '85vw', zIndex: 1045, overflowY: 'auto' }}
              >
                <SidebarContent
                  onNavClick={() => setSidebarOpen(false)}
                  onClose={() => setSidebarOpen(false)}
                  activeDistrict={userDistrict}
                  onDistrictChange={setUserDistrict}
                  districtsList={districtsList}
                />
              </aside>
            </>
          )}

          {/* Main Content Area */}
          <main className="col-12 col-lg-9 col-xl-10">

            {/* Hero Status Banner */}
            <section className="agri-hero-banner p-4 p-md-5 mb-4 rounded-4 shadow-md text-white" id="overview">
              <div className="row align-items-center">
                <div className="col-12 col-lg-8">
                  <span className="agri-badge agri-badge-gold mb-3 shadow-sm d-inline-flex align-items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> Official Farmer Empowerment Portal
                  </span>
                  <h1 className="display-6 fw-extrabold mb-2 text-white">
                    {user?.name ? `Namaste, ${user.name}!` : 'Namaste, Respected Farmer!'}
                  </h1>
                  <p className="fs-5 opacity-90 mb-4 lh-base" style={{ maxWidth: '640px' }}>
                    Welcome to your personalized farming dashboard. Viewing real-time mandi prices & weather for <strong className="text-warning">📍 {districtLabel}, {userState}</strong>.
                  </p>
                  
                  <div className="d-flex flex-wrap gap-3">
                    <Link to="/smart-crop-advisor" className="btn btn-agri-gold shadow-md fw-bold">
                      🧪 Get Smart AI Crop Advice
                    </Link>
                    <a href="#market" className="btn btn-outline-light rounded-3 fw-bold px-4 py-2">
                      📈 Nearby Mandi Rates
                    </a>
                    <Link to="/disease-detector" className="btn btn-light text-success fw-bold rounded-3 px-4 py-2">
                      🍃 Tomato Disease Check
                    </Link>
                  </div>
                </div>

                <div className="col-12 col-lg-4 mt-4 mt-lg-0 text-lg-end">
                  <div className="bg-white bg-opacity-15 p-3 rounded-4 border border-white border-opacity-25 text-start d-inline-block w-100" style={{ maxWidth: '320px' }}>
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <span className="small text-white-75 fw-bold">📍 Active Location</span>
                      <span className="badge bg-warning text-dark fw-bold">Live APMC</span>
                    </div>
                    <h5 className="fw-bold text-white mb-1">{districtLabel}, {userState}</h5>
                    <span className="small text-white-75 d-block mb-3">{availableMandis.length} Operating Mandis Found</span>
                    
                    <div className="d-flex flex-wrap gap-1">
                      {districtsList.slice(0, 5).map(dist => (
                        <button
                          key={dist}
                          type="button"
                          className={`btn btn-xs rounded-pill px-2.5 py-1 text-nowrap fw-bold ${userDistrict === dist ? 'btn-warning text-dark' : 'btn-outline-light'}`}
                          onClick={() => setUserDistrict(dist)}
                          style={{ fontSize: '11px' }}
                        >
                          {dist === 'All' ? 'All Districts' : dist}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Voice Assistant Component */}
            <section className="mb-4">
              <VoiceAssistant />
            </section>

            {/* Weather Alert Section */}
            <section className="mb-4" id="weather">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <h4 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                  <CloudSun className="w-5 h-5 text-sky-600" /> Live Agriculture Weather Forecast ({weatherCity})
                </h4>
                <Link to="/weathercard" className="btn btn-outline-success btn-sm rounded-pill fw-bold">
                  Full Weather Details →
                </Link>
              </div>
              <WeatherCard city={weatherCity} />
            </section>

            {/* Nearby Mandi Rates Table */}
            <section className="agri-card p-3 p-md-4 mb-4" id="market">
              <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
                <div>
                  <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
                    <span className="agri-badge agri-badge-green">
                      📍 Nearby Mandi Feed
                    </span>
                    <span className="badge bg-success text-white">
                      {userDistrict === 'All' ? `Showing Latest ${userState} APMC Rates` : `Showing ${userDistrict} APMC Rates Only`}
                    </span>
                    <Link to="/market-finder" className="btn btn-outline-success btn-sm rounded-pill fw-bold ms-auto">
                      Explore All State Mandis ➔
                    </Link>
                  </div>
                  <h4 className="fw-bold text-dark mb-1 d-flex align-items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-amber-600" /> Nearby APMC Commodity Rates ({districtLabel}, {userState})
                  </h4>
                  <p className="text-muted small mb-0">
                    {userDistrict === 'All'
                      ? `Showing latest official wholesale prices across ${userState} (newest updates first)`
                      : `Showing official wholesale prices operating near ${userDistrict}`}
                  </p>
                </div>

                <div className="d-flex flex-wrap align-items-center gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-success btn-sm rounded-pill fw-bold d-inline-flex align-items-center gap-1"
                    onClick={fetchNearbyPrices}
                    disabled={marketLoading}
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${marketLoading ? 'spin' : ''}`} /> Refresh
                  </button>
                  <div className="position-relative">
                    <Search className="w-4 h-4 position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" />
                    <input
                      type="text"
                      className="form-control ps-5 border-2 rounded-pill"
                      style={{ minWidth: '220px' }}
                      placeholder={`Filter crop in ${districtLabel}...`}
                      value={marketSearch}
                      onChange={(e) => setMarketSearch(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* 1-Tap Quick District Switcher Pills */}
              <div className="mb-3 p-3 bg-light rounded-3 border">
                <label className="form-label text-muted small fw-bold mb-2 d-flex align-items-center justify-content-between">
                  <span>🏡 Switch Nearby District:</span>
                  <span className="text-success">{districtLabel} selected</span>
                </label>
                <div className="d-flex flex-wrap gap-2">
                  {districtsList.map((dist) => (
                    <button
                      key={dist}
                      type="button"
                      className={`btn btn-sm rounded-pill px-3 py-1.5 fw-bold transition-all ${
                        userDistrict === dist ? 'btn-success text-white shadow-sm' : 'btn-outline-secondary bg-white'
                      }`}
                      onClick={() => setUserDistrict(dist)}
                    >
                      📍 {dist === 'All' ? 'All Districts (Latest)' : dist}
                    </button>
                  ))}
                </div>
              </div>

              {marketLoading ? (
                <div className="text-center py-5 text-muted">
                  <RefreshCw className="w-6 h-6 spin text-success mb-2" />
                  <p className="fw-bold mb-0">Loading nearby mandi prices for {userDistrict}...</p>
                </div>
              ) : filteredNearbyPrices.length === 0 ? (
                <div className="text-center py-5 bg-light rounded-4 border">
                  <h5 className="fw-bold text-secondary mb-1">No Mandi Prices Available for {userDistrict}</h5>
                  <p className="text-muted mb-3">Try choosing another nearby district above or check all state mandis.</p>
                  <Link to="/market-finder" className="btn btn-success fw-bold rounded-pill px-4">
                    Search All Mandis in Market Price Finder
                  </Link>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table agri-table align-middle">
                    <thead className="table-light">
                      <tr>
                        <th className="fw-bold">Crop Commodity & APMC Market</th>
                        <th className="fw-bold">Variety</th>
                        <th className="fw-bold">Min - Max Price</th>
                        <th className="fw-bold">Wholesale Modal Rate</th>
                        <th className="fw-bold text-end">Report Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredNearbyPrices.map((item, idx) => (
                        <tr key={idx}>
                          <td>
                            <strong className="fs-6 text-success d-block">{item.crop || item.commodity}</strong>
                            <span className="text-muted small">📍 {item.mandi || item.market} ({item.district})</span>
                          </td>
                          <td>
                            <span className="badge bg-light text-dark border fw-semibold">{item.variety || "Local"}</span>
                          </td>
                          <td>
                            <span className="text-muted small fw-bold">{item.min_price} - {item.max_price}</span>
                          </td>
                          <td>
                            <strong className="fs-5 text-success">₹{item.modal_price?.toLocaleString('en-IN') || item.modal_price}</strong>
                            <span className="text-muted small ms-1">/quintal</span>
                          </td>
                          <td className="text-end">
                            <span className="badge bg-light text-dark border fw-semibold">
                              📅 {item.arrival_date || '07/10/2026'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Relevant Government Schemes Section */}
            <section className="agri-card p-3 p-md-4 mb-4" id="schemes">
              <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
                <div>
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <span className="agri-badge agri-badge-purple">
                      🏛️ Relevant Farmer Schemes
                    </span>
                    <span className="badge bg-purple text-white">Direct Benefits</span>
                  </div>
                  <h4 className="fw-bold text-dark mb-1 d-flex align-items-center gap-2">
                    <Landmark className="w-5 h-5 text-purple-600" /> Active Government Schemes for Farmers
                  </h4>
                  <p className="text-muted small mb-0">High-impact financial support, insurance, and crop subsidies</p>
                </div>

                <Link to="/government-schemes" className="btn btn-outline-purple btn-sm rounded-pill fw-bold text-purple-600 border-purple-600">
                  Browse All 30+ Schemes ➔
                </Link>
              </div>

              {schemesLoading ? (
                <div className="text-center py-5 text-muted fs-5">Loading relevant farmer schemes...</div>
              ) : (
                <div className="row g-3">
                  {schemes.slice(0, 9).map((scheme) => {
                    const schemeTitle = typeof scheme.title === 'object' ? (scheme.title[currentLang] || scheme.title.en) : scheme.title;
                    const schemeDesc = typeof scheme.shortDescription === 'object' ? (scheme.shortDescription[currentLang] || scheme.shortDescription.en) : scheme.shortDescription;

                    return (
                      <div key={scheme.id || scheme._id || scheme.schemeCode} className="col-12 col-md-6 col-xl-4">
                        <div className="p-4 rounded-4 border bg-white shadow-sm h-100 d-flex flex-column justify-content-between hover-top border-top border-4 border-success">
                          <div>
                            <div className="d-flex justify-content-between align-items-center mb-2">
                              <span className="agri-badge agri-badge-green">{scheme.category}</span>
                              <span className="badge bg-light text-dark border">{scheme.governmentType || 'Central'}</span>
                            </div>

                            {/* Benefit Badge */}
                            {scheme.benefitBadge && (
                              <div className="mb-2">
                                <span className="badge bg-warning text-dark fw-extrabold px-3 py-1.5 rounded-pill shadow-xs fs-6">
                                  ⚡ {scheme.benefitBadge}
                                </span>
                              </div>
                            )}

                            <h5 className="fw-bold text-dark mb-2">{schemeTitle}</h5>
                            <p className="text-muted small mb-3 lh-sm">{schemeDesc}</p>
                          </div>

                          <div className="pt-3 border-top">
                            <Link
                              to={`/government-schemes/${encodeURIComponent(scheme.id || scheme.schemeCode)}`}
                              className="btn btn-outline-success btn-sm w-100 fw-bold mb-2"
                            >
                              View Eligibility & Details
                            </Link>
                            {scheme.officialWebsite && (
                              <a
                                href={scheme.officialWebsite}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-agri-primary btn-sm w-100 fw-bold d-inline-flex align-items-center justify-content-center gap-1"
                              >
                                Official Portal <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="mt-4 text-center">
                <Link to="/government-schemes" className="btn btn-agri-primary px-5 py-2.5 rounded-pill fw-bold shadow-sm d-inline-flex align-items-center gap-2">
                  Explore All Central & Maharashtra Government Schemes <ChevronRight className="w-5 h-5" />
                </Link>
              </div>
            </section>

          </main>
        </div>
      </div>
    </div>
  );
}