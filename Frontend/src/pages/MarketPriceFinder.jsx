import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import MainNavbar from '../components/MainNavbar';
import { 
  Search, MapPin, Building2, CheckCircle2, RefreshCw, AlertCircle, 
  LayoutGrid, Table, TrendingUp, Sparkles, Filter, Check, ChevronRight
} from 'lucide-react';

const popularStates = ["Maharashtra", "Madhya Pradesh", "Karnataka", "Telangana", "Gujarat", "Andhra Pradesh"];
const popularDistricts = {
  "Maharashtra": ["Latur", "Ahilyanagar", "Solapur", "Akola", "Amravati", "Beed", "Buldhana", "Chhatrapati Sambhajinagar", "Dharashiv", "Jalgaon", "Kolhapur", "Mumbai Suburban", "Nanded", "Sangli", "Washim"],
  "Madhya Pradesh": ["Mundi", "Indore", "Bhopal"],
  "Karnataka": ["Bidar", "Kolar", "Bangalore", "Mysore"],
  "Telangana": ["Tanduru", "Hyderabad", "Warangal"],
  "Gujarat": ["Dahod", "Rajkot", "Surat", "Ahmedabad"],
  "Andhra Pradesh": ["Kurnool", "Guntur", "Vijayawada"],
  "Punjab": ["Ludhiana", "Amritsar", "Jalandhar"],
  "Uttar Pradesh": ["Agra", "Kanpur", "Varanasi", "Lucknow"]
};

export default function MarketPriceFinder() {
  const [stateName, setStateName] = useState("Maharashtra");
  const [district, setDistrict] = useState("Latur");
  
  const [markets, setMarkets] = useState([]);
  const [selectedMarket, setSelectedMarket] = useState("");
  const [prices, setPrices] = useState([]);
  
  const [loadingMarkets, setLoadingMarkets] = useState(false);
  const [loadingPrices, setLoadingPrices] = useState(false);
  const [error, setError] = useState("");
  const [marketLookupFailed, setMarketLookupFailed] = useState(false);
  const [priceLookupFailed, setPriceLookupFailed] = useState(false);
  const [viewMode, setViewMode] = useState("cards"); // 'cards' or 'table'
  const [filterType, setFilterType] = useState("all"); // 'all', 'fv', 'gainers'
  const [cropSearch, setCropSearch] = useState("");
  const [feedStatus, setFeedStatus] = useState("loading");

  // Auto-fetch market prices for a location
  const searchLocationMarkets = async (st = stateName, dist = district) => {
    if (!st.trim() || !dist.trim()) {
      setError("Please enter both State and District name.");
      return;
    }

    setLoadingMarkets(true);
    setError("");
    setMarketLookupFailed(false);
    setPriceLookupFailed(false);
    setMarkets([]);
    setSelectedMarket("");
    setPrices([]);

    try {
      const res = await axios.get(`http://localhost:5000/api/mandi-prices`, {
        params: {
          state: st.trim(),
          district: dist.trim()
        }
      });

      setFeedStatus(res.data?.success ? "db_active" : "unavailable");

      if (res.data && res.data.availableMandis && res.data.availableMandis.length > 0) {
        setMarkets(res.data.availableMandis);

        const firstMarket = res.data.availableMandis[0];
        setSelectedMarket(firstMarket);
        fetchMarketPrices(st.trim(), dist.trim(), firstMarket);
      } else if (res.data && res.data.data && res.data.data.length > 0) {
        setPrices(res.data.data);
        const extractedMandis = [...new Set(res.data.data.map(i => i.market || i.mandi))];
        setMarkets(extractedMandis);
        if (extractedMandis.length > 0) setSelectedMarket(extractedMandis[0]);
      } else {
        setError(res.data?.message || "No mandi price data available for the selected filters.");
      }
    } catch (err) {
      console.log("Market fetch notice:", err.message);
      setFeedStatus("unavailable");
      setMarketLookupFailed(true);
      setError(err.response?.data?.message || "Unable to fetch the latest mandi prices right now. Please try again later.");
    } finally {
      setLoadingMarkets(false);
    }
  };

  // Fetch prices for a specific market
  const fetchMarketPrices = async (st, dist, targetMarket) => {
    if (!targetMarket) return;
    setLoadingPrices(true);
    setError("");
    setPriceLookupFailed(false);

    try {
      const res = await axios.get(`http://localhost:5000/api/mandi-prices`, {
        params: {
          state: st || stateName,
          district: dist || district,
          market: targetMarket
        }
      });

      setFeedStatus(res.data?.success ? "db_active" : "unavailable");

      if (res.data && res.data.data && res.data.data.length > 0) {
        setPrices(res.data.data);
      } else {
        setError(res.data?.message || "No mandi price data available for the selected filters.");
        setPrices([]);
      }
    } catch (err) {
      console.log("Price fetch notice:", err.message);
      setFeedStatus("unavailable");
      setPriceLookupFailed(true);
      setError(err.response?.data?.message || "Unable to fetch the latest mandi prices right now. Please try again later.");
    } finally {
      setLoadingPrices(false);
    }
  };

  // Initial mount auto-load so page is NEVER blank
  useEffect(() => {
    searchLocationMarkets("Maharashtra", "Latur");
  }, []);

  const handleStatePillClick = (st) => {
    setStateName(st);
    const defaultDist = popularDistricts[st]?.[0] || "Latur";
    setDistrict(defaultDist);
    searchLocationMarkets(st, defaultDist);
  };

  const handleDistrictPillClick = (dist) => {
    setDistrict(dist);
    searchLocationMarkets(stateName, dist);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    searchLocationMarkets(stateName, district);
  };

  const handleSelectMarket = (mandiName) => {
    setSelectedMarket(mandiName);
    fetchMarketPrices(stateName, district, mandiName);
  };

  // Filter crops by search term or filter chips
  const filteredPrices = prices.filter((p) => {
    const commodity = (p.commodity || p.crop || "").toLowerCase();

    if (filterType === "fv") {
      const keywords = ["fruit", "banana", "apple", "mango", "grapes", "vegetable", "tomato", "potato", "onion", "carrot", "cabbage", "cauliflower"];
      if (!keywords.some(word => commodity.includes(word))) return false;
    }

    if (filterType === "gainers") {
      const priceVal = p.modal_price || 0;
      if (priceVal < 2000) return false;
    }

    if (cropSearch.trim()) {
      const q = cropSearch.toLowerCase();
      return commodity.includes(q) || (p.variety || "").toLowerCase().includes(q);
    }

    return true;
  });

  // Calculate Min & Max Price Range
  const numericPrices = filteredPrices
    .map((p) => {
      const val = p && p.modal_price ? String(p.modal_price).replace(/[^0-9.]/g, "") : "";
      const num = val ? Number(val) : NaN;
      return Number.isFinite(num) && num > 0 ? num : null;
    })
    .filter((n) => n !== null);

  const minPrice = numericPrices.length ? Math.min(...numericPrices) : null;
  const maxPrice = numericPrices.length ? Math.max(...numericPrices) : null;

  return (
    <div className="min-vh-100 bg-light pb-5">
      <MainNavbar />
      <div className="container-fluid max-w-7xl pt-4 px-3 px-md-4">

        {/* Back Navigation */}
        <div className="mb-3 d-flex justify-content-between align-items-center">
        

          <span className={`badge ${
            feedStatus === 'db_active' ? 'bg-success'
              : feedStatus === 'unavailable' ? 'bg-danger'
                : 'bg-secondary'
          } fs-6 px-3 py-2 rounded-pill d-flex align-items-center gap-1 shadow-sm`}>
            {feedStatus === 'db_active' ? '🟢 Mandi Database Active (Official APMC Data)'
              : feedStatus === 'unavailable' ? '🔴 Mandi Feed Unavailable'
                : 'Connecting to mandi feed…'}
          </span>
        </div>

        {/* Title Header Card */}
        <div className="card border-0 shadow-md rounded-4 p-4 mb-4 bg-white">
          <div className="d-flex align-items-center gap-3">
            <div className="bg-success-subtle p-3.5 rounded-circle text-success fs-1">
              🏛️
            </div>
            <div>
              <h1 className="h2 fw-extrabold text-dark mb-1">
                State & District Mandi Price Finder
              </h1>
              <p className="text-muted mb-0">
                Select your State & District to view operating APMC Mandis and real-time wholesale crop prices from the verified database.
              </p>
            </div>
          </div>
        </div>

        {/* STEP 1: Location Form & 1-Tap Quick Pills */}
        <div className="card border-0 shadow-md rounded-4 p-4 mb-4 bg-white">
          <h2 className="h5 fw-extrabold text-dark mb-3 d-flex align-items-center gap-2">
            <MapPin className="text-success w-5 h-5" /> Step 1: Select State & District
          </h2>

          {/* 1-Tap Quick State Suggestions */}
          <div className="mb-3">
            <label className="form-label text-muted small fw-bold mb-2">⚡ 1-Tap Popular States:</label>
            <div className="d-flex flex-wrap gap-2">
              {popularStates.map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`pill-chip ${stateName === st ? 'active' : ''}`}
                  onClick={() => handleStatePillClick(st)}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleFormSubmit}>
            <div className="row g-3 align-items-end">
              <div className="col-12 col-md-5">
                <label className="form-label fw-bold text-secondary mb-1">State Name (राज्य)</label>
                <input
                  type="text"
                  placeholder="Enter State (e.g. Maharashtra)"
                  className="form-control form-control-lg border-2 fw-bold text-dark rounded-3"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  required
                />
              </div>

              <div className="col-12 col-md-5">
                <label className="form-label fw-bold text-secondary mb-1">District Name (जिला)</label>
                <input
                  type="text"
                  placeholder="Enter District (e.g. Latur, Solapur, Ahilyanagar)"
                  className="form-control form-control-lg border-2 fw-bold text-dark rounded-3"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  required
                />
              </div>

              <div className="col-12 col-md-2">
                <button
                  type="submit"
                  className="btn btn-agri-primary w-100 fw-bold d-flex align-items-center justify-content-center gap-2"
                  disabled={loadingMarkets}
                  style={{ minHeight: '52px' }}
                >
                  {loadingMarkets ? (
                    <>
                      <RefreshCw className="w-5 h-5 spin" /> Searching...
                    </>
                  ) : (
                    <>
                      <Search className="w-5 h-5" /> Search Markets
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>

          {/* 1-Tap Quick District Suggestions */}
          {popularDistricts[stateName] && (
            <div className="mt-3 pt-3 border-top">
              <label className="form-label text-muted small fw-bold mb-2">🏡 Popular Mandi Districts in {stateName}:</label>
              <div className="d-flex flex-wrap gap-2">
                {popularDistricts[stateName].map((dist) => (
                  <button
                    key={dist}
                    type="button"
                    className={`btn btn-sm rounded-pill px-3 py-1.5 fw-semibold ${district.toLowerCase() === dist.toLowerCase() ? 'btn-success text-white' : 'btn-outline-secondary bg-white'}`}
                    onClick={() => handleDistrictPillClick(dist)}
                  >
                    {dist}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div className="alert alert-warning border-0 rounded-3 mt-3 d-flex align-items-center gap-2 mb-0">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <div>{error}</div>
            </div>
          )}
        </div>

        {/* STEP 2: Display Available Mandis */}
        <div className="card border-0 shadow-md rounded-4 p-4 mb-4 bg-white">
          <h2 className="h5 fw-extrabold text-dark mb-3 d-flex align-items-center gap-2">
            <Building2 className="text-success w-5 h-5" /> Step 2: Available APMC Mandis in {district}, {stateName}
          </h2>

          {loadingMarkets ? (
            <div className="text-center py-4 text-muted">
              <RefreshCw className="w-6 h-6 spin text-success mb-2" />
              <p className="mb-0 fw-bold">Fetching operating APMC mandis...</p>
            </div>
          ) : markets.length === 0 ? (
            <div className="text-center py-4 text-muted">
              {marketLookupFailed
                ? "Market availability could not be checked because the mandi price service is unavailable. Please try again when the service is reachable."
                : `No mandi price records were returned for ${district}, ${stateName}. Check the spelling or choose one of the available districts above.`}
            </div>
          ) : (
            <div>
              <p className="text-muted small fw-semibold mb-3">Found {markets.length} APMC Markets. Select any market to view prices:</p>
              <div className="d-flex flex-wrap gap-2">
                {markets.map((mandi) => (
                  <button
                    key={mandi}
                    type="button"
                    className={`btn rounded-pill px-4 py-2.5 d-flex align-items-center gap-2 transition-all ${
                      selectedMarket === mandi
                        ? 'btn-success fw-bold shadow-md'
                        : 'btn-outline-success bg-white fw-semibold'
                    }`}
                    onClick={() => handleSelectMarket(mandi)}
                  >
                    <Building2 className="w-4 h-4" />
                    {mandi}
                    {selectedMarket === mandi && <CheckCircle2 className="w-4 h-4 text-white" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* STEP 3: Display Crop Prices with Cards / Table View Toggle */}
        <div className="card border-0 shadow-md rounded-4 p-4 mb-4 bg-white">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4 pb-3 border-bottom">
            <div>
              <h3 className="h4 fw-extrabold text-dark mb-1">
                🏪 Wholesale Crop Rates: <span className="text-success">{selectedMarket || district}</span>
              </h3>
              <span className="text-muted small fw-semibold">
                {marketLookupFailed || priceLookupFailed
                  ? "Mandi prices unavailable"
                  : `Showing ${filteredPrices.length} crop items`}
              </span>
            </div>

            <div className="d-flex align-items-center gap-2 flex-wrap">
              {minPrice !== null && maxPrice !== null && (
                <div className="bg-success-subtle text-success border border-success-subtle px-3 py-2 rounded-pill fw-bold fs-6">
                  Price Range: ₹{minPrice.toLocaleString('en-IN')} - ₹{maxPrice.toLocaleString('en-IN')} / Quintal
                </div>
              )}

              {/* Cards vs Table View Toggle */}
              <div className="btn-group border rounded-pill p-1 bg-light">
                <button
                  className={`btn btn-sm rounded-pill px-3 py-1.5 fw-bold ${viewMode === 'cards' ? 'btn-success text-white shadow-sm' : 'text-muted'}`}
                  onClick={() => setViewMode('cards')}
                >
                  <LayoutGrid className="w-4 h-4 d-inline me-1" /> Cards
                </button>
                <button
                  className={`btn btn-sm rounded-pill px-3 py-1.5 fw-bold ${viewMode === 'table' ? 'btn-success text-white shadow-sm' : 'text-muted'}`}
                  onClick={() => setViewMode('table')}
                >
                  <Table className="w-4 h-4 d-inline me-1" /> Table
                </button>
              </div>
            </div>
          </div>

          {/* Filters & Search Controls */}
          <div className="row g-3 align-items-center mb-4">
            <div className="col-12 col-md-6">
              <div className="d-flex flex-wrap gap-2">
                <button
                  className={`btn btn-sm rounded-pill px-3 py-2 fw-bold ${filterType === 'all' ? 'btn-success text-white' : 'btn-outline-secondary bg-white'}`}
                  onClick={() => setFilterType('all')}
                >
                  All Crops ({prices.length})
                </button>
                <button
                  className={`btn btn-sm rounded-pill px-3 py-2 fw-bold ${filterType === 'fv' ? 'btn-success text-white' : 'btn-outline-secondary bg-white'}`}
                  onClick={() => setFilterType('fv')}
                >
                  🥦 Fruits & Vegetables
                </button>
                <button
                  className={`btn btn-sm rounded-pill px-3 py-2 fw-bold ${filterType === 'gainers' ? 'btn-success text-white' : 'btn-outline-secondary bg-white'}`}
                  onClick={() => setFilterType('gainers')}
                >
                  📈 High Value Crops (&gt;₹2,000)
                </button>
              </div>
            </div>

            <div className="col-12 col-md-6">
              <div className="position-relative">
                <Search className="w-4 h-4 position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" />
                <input
                  type="text"
                  className="form-control border-2 ps-5 rounded-pill"
                  placeholder="Filter crop or variety..."
                  value={cropSearch}
                  onChange={(e) => setCropSearch(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Loading Prices State */}
          {loadingPrices ? (
            <div className="text-center py-5">
              <div className="spinner-border text-success" role="status" style={{ width: '3rem', height: '3rem' }}>
                <span className="visually-hidden">Loading prices...</span>
              </div>
              <p className="text-muted mt-2 fw-bold">Loading APMC crop rates for {selectedMarket}...</p>
            </div>
          ) : filteredPrices.length === 0 ? (
            <div className="text-center py-5 bg-light rounded-4 border">
              <h5 className="fw-bold text-secondary mb-1">
                {marketLookupFailed || priceLookupFailed ? "Mandi Price Service Unavailable" : "No Mandi Data Available"}
              </h5>
              <p className="text-muted mb-0 fw-semibold">
                {marketLookupFailed || priceLookupFailed
                  ? "The database service is unreachable. Please try again."
                  : "No mandi price data available for the selected filters."}
              </p>
            </div>
          ) : viewMode === 'cards' ? (
            /* Cards View */
            <div className="row g-3">
              {filteredPrices.map((item, index) => (
                <div className="col-12 col-md-6 col-lg-4" key={index}>
                  <div className="card border-0 shadow-sm rounded-4 h-100 bg-white border-top border-4 border-success hover-top">
                    <div className="card-body p-4">
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <div>
                          <h4 className="h5 fw-extrabold text-success mb-1">{item.commodity || item.crop}</h4>
                          <span className="badge bg-light text-secondary border rounded-pill px-2.5 py-1 small fw-semibold">
                            Variety: {item.variety || "Local"}
                          </span>
                        </div>
                        <span className="badge bg-success text-white fs-6 px-3 py-2 rounded-pill fw-extrabold shadow-sm">
                          ₹{item.modal_price?.toLocaleString('en-IN') || item.modal_price}
                        </span>
                      </div>

                      <div className="border-top pt-3 mt-2 text-muted fs-6">
                        <div className="d-flex justify-content-between mb-1">
                          <span>Min Price:</span>
                          <strong className="text-dark">{item.min_price}</strong>
                        </div>
                        <div className="d-flex justify-content-between mb-1">
                          <span>Max Price:</span>
                          <strong className="text-dark">{item.max_price}</strong>
                        </div>
                        <div className="d-flex justify-content-between mb-1">
                          <span>Market:</span>
                          <strong className="text-dark">{item.market || item.mandi}</strong>
                        </div>
                        {item.arrival_quantity && (
                          <div className="d-flex justify-content-between mb-1">
                            <span>Arrival Quantity:</span>
                            <strong className="text-dark">{item.arrival_quantity} {item.arrival_unit || "Tonnes"}</strong>
                          </div>
                        )}
                        <div className="d-flex justify-content-between mt-2 pt-2 border-top small">
                          <span>Arrival Date:</span>
                          <span className="text-secondary fw-semibold">{item.arrival_date}</span>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Table View */
            <div className="table-responsive">
              <table className="table agri-table align-middle">
                <thead className="table-light">
                  <tr>
                    <th className="fw-bold">Crop Commodity</th>
                    <th className="fw-bold">Variety</th>
                    <th className="fw-bold">Min - Max Price</th>
                    <th className="fw-bold">Wholesale Modal Rate</th>
                    <th className="fw-bold text-end">Report Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPrices.map((item, idx) => (
                    <tr key={idx}>
                      <td>
                        <strong className="fs-6 text-success d-block">{item.commodity || item.crop}</strong>
                        <span className="text-muted small">📍 {item.market || item.mandi}</span>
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
                        <span className="badge bg-light text-dark border fw-semibold">📅 {item.arrival_date}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
