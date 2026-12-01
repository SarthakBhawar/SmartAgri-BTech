import { useState, useEffect } from 'react';
import { 
  FileUp, Database, CheckCircle2, AlertCircle, RefreshCw, 
  UploadCloud, Sparkles, Table, FileText, Check, TrendingUp
} from 'lucide-react';
import api from '../services/api';
import AdminNavbar from '../components/AdminNavbar';

const sampleMandiJSON = [
  {
    "state": "Maharashtra",
    "district": "Latur",
    "market": "Latur APMC",
    "crop": "Soybean",
    "commodity": "Soybean",
    "variety": "Yellow (Yellow-Grade A)",
    "min_price": 6100,
    "max_price": 6550,
    "modal_price": 6330,
    "unit": "Quintal",
    "arrival_quantity": 420,
    "arrival_unit": "Tonnes",
    "category": "Oilseeds",
    "arrival_date": "08/10/2026"
  },
  {
    "state": "Maharashtra",
    "district": "Latur",
    "market": "Latur APMC",
    "crop": "Arhar / Tur",
    "commodity": "Arhar / Tur",
    "variety": "Red (Marathwada)",
    "min_price": 9500,
    "max_price": 10400,
    "modal_price": 10000,
    "unit": "Quintal",
    "arrival_quantity": 280,
    "arrival_unit": "Tonnes",
    "category": "Pulses",
    "arrival_date": "08/10/2026"
  },
  {
    "state": "Maharashtra",
    "district": "Solapur",
    "market": "Solapur APMC",
    "crop": "Onion",
    "commodity": "Onion",
    "variety": "Red Onion",
    "min_price": 3200,
    "max_price": 4100,
    "modal_price": 3800,
    "unit": "Quintal",
    "arrival_quantity": 650,
    "arrival_unit": "Tonnes",
    "category": "Vegetables",
    "arrival_date": "08/10/2026"
  },
  {
    "state": "Maharashtra",
    "district": "Ahilyanagar",
    "market": "Rahuri APMC",
    "crop": "Pomegranate",
    "commodity": "Pomegranate",
    "variety": "Bhagwa / Ruby",
    "min_price": 7500,
    "max_price": 9200,
    "modal_price": 8500,
    "unit": "Quintal",
    "arrival_quantity": 180,
    "arrival_unit": "Tonnes",
    "category": "Fruits",
    "arrival_date": "08/10/2026"
  },
  {
    "state": "Maharashtra",
    "district": "Akola",
    "market": "Akola APMC",
    "crop": "Cotton",
    "commodity": "Cotton",
    "variety": "Medium Staple",
    "min_price": 7800,
    "max_price": 8400,
    "modal_price": 8100,
    "unit": "Quintal",
    "arrival_quantity": 310,
    "arrival_unit": "Tonnes",
    "category": "Commercial Crop",
    "arrival_date": "08/10/2026"
  }
];

export default function AdminMandiUpload() {
  const [jsonInput, setJsonInput] = useState('');
  const [isValidJson, setIsValidJson] = useState(true);
  const [parsedCount, setParsedCount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [notification, setNotification] = useState({ type: '', message: '' });

  const [dbPrices, setDbPrices] = useState([]);
  const [loadingDb, setLoadingDb] = useState(true);

  const fetchDbPrices = async () => {
    setLoadingDb(true);
    try {
      const { data } = await api.get('/admin/mandi-prices');
      if (data && Array.isArray(data.prices)) {
        setDbPrices(data.prices);
      }
    } catch (err) {
      console.error("Failed to fetch mandi prices from database:", err);
    } finally {
      setLoadingDb(false);
    }
  };

  useEffect(() => {
    fetchDbPrices();
  }, []);

  const handleJsonChange = (val) => {
    setJsonInput(val);
    if (!val.trim()) {
      setIsValidJson(true);
      setParsedCount(0);
      return;
    }

    try {
      const parsed = JSON.parse(val);
      const items = Array.isArray(parsed) ? parsed : (parsed.data || parsed.records || []);
      if (Array.isArray(items)) {
        setIsValidJson(true);
        setParsedCount(items.length);
      } else {
        setIsValidJson(false);
        setParsedCount(0);
      }
    } catch (err) {
      setIsValidJson(false);
      setParsedCount(0);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content === 'string') {
        handleJsonChange(content);
      }
    };
    reader.readAsText(file);
  };

  const handleLoadSample = () => {
    const formatted = JSON.stringify(sampleMandiJSON, null, 2);
    handleJsonChange(formatted);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setNotification({ type: '', message: '' });

    if (!jsonInput.trim()) {
      setNotification({ type: 'danger', message: 'Please upload a JSON file or paste JSON data.' });
      return;
    }

    if (!isValidJson || parsedCount === 0) {
      setNotification({ type: 'danger', message: 'Invalid JSON syntax. Please check array structure.' });
      return;
    }

    setSubmitting(true);
    try {
      const parsedData = JSON.parse(jsonInput);
      const { data } = await api.post('/admin/mandi-upload', parsedData);

      if (data.success) {
        setNotification({
          type: 'success',
          message: `✅ ${data.message}`
        });
        setJsonInput('');
        setParsedCount(0);
        fetchDbPrices();
      }
    } catch (err) {
      setNotification({
        type: 'danger',
        message: err.response?.data?.message || 'Failed to import daily mandi prices to MongoDB.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-vh-100 bg-slate-900 text-white" style={{ backgroundColor: '#0f172a' }}>
      
      {/* STRICT REQUIREMENT: Render ONLY AdminNavbar (No farmer portal navbar!) */}
      <AdminNavbar />

      <main className="container-fluid max-w-7xl py-4 px-3 px-md-4">
        
        {/* Top Header Card */}
        <div className="card border-0 shadow-lg rounded-4 p-4 mb-4 bg-slate-800 border-top border-4 border-emerald-500" style={{ backgroundColor: '#1e293b' }}>
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
            <div>
              <div className="d-flex align-items-center gap-2 mb-1">
                <span className="badge bg-emerald-500 text-white fw-bold px-3 py-1 rounded-pill">
                  📥 Daily Mandi Prices JSON Import
                </span>
                <span className="badge bg-slate-700 text-slate-300 rounded-pill px-3 py-1">
                  MongoDB Collection `mandiprices`
                </span>
              </div>
              <h2 className="h3 fw-extrabold text-white mb-1 d-flex align-items-center gap-2">
                <Database className="text-emerald-400 w-7 h-7" /> Import Wholesale Daily Mandi Prices
              </h2>
              <p className="text-slate-400 small mb-0">Upload daily market rate JSON file or paste JSON records to store in MongoDB database.</p>
            </div>

            <button
              type="button"
              className="btn btn-outline-warning btn-sm rounded-pill px-4 py-2 fw-bold d-inline-flex align-items-center gap-2"
              onClick={handleLoadSample}
            >
              <Sparkles className="w-4 h-4 text-amber-400" /> Load Sample Daily Prices JSON
            </button>
          </div>
        </div>

        {/* Notifications */}
        {notification.message && (
          <div className={`alert alert-${notification.type} alert-dismissible fade show rounded-3 shadow-md mb-4`} role="alert">
            <strong>{notification.message}</strong>
            <button type="button" className="btn-close" onClick={() => setNotification({ type: '', message: '' })} />
          </div>
        )}

        <div className="row g-4 mb-5">
          
          {/* JSON Upload & Input Form */}
          <div className="col-12 col-lg-7">
            <div className="card border-0 shadow-md rounded-4 p-4 bg-slate-800" style={{ backgroundColor: '#1e293b' }}>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold text-white mb-0 d-flex align-items-center gap-2">
                  <FileUp className="text-emerald-400 w-5 h-5" /> Select JSON File or Paste Mandi Data
                </h5>

                {jsonInput.trim() && (
                  <span className={`badge ${isValidJson ? 'bg-success' : 'bg-danger'} px-3 py-1 rounded-pill fw-bold`}>
                    {isValidJson ? `Valid JSON (${parsedCount} records)` : 'Invalid JSON Syntax'}
                  </span>
                )}
              </div>

              {/* Upload File Input */}
              <div className="mb-3 p-3 bg-slate-900 border border-slate-700 rounded-3 text-center">
                <label className="form-label text-slate-300 small fw-bold d-block mb-2">
                  📁 Choose `.json` file from computer:
                </label>
                <input
                  type="file"
                  accept=".json,application/json"
                  className="form-control bg-slate-800 text-white border-slate-700"
                  onChange={handleFileUpload}
                />
              </div>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label text-slate-300 small fw-bold d-flex justify-content-between">
                    <span>Paste Daily Mandi Price JSON Content:</span>
                    <button type="button" className="btn btn-link text-emerald-400 p-0 text-decoration-none small fw-bold" onClick={handleLoadSample}>
                      Use Sample JSON
                    </button>
                  </label>
                  <textarea
                    rows="12"
                    className={`form-control bg-slate-950 font-mono text-white border-2 rounded-3 ${
                      !isValidJson && jsonInput.trim() ? 'border-danger' : 'border-slate-700'
                    }`}
                    style={{ fontSize: '13px', lineHeight: '1.4' }}
                    placeholder='[&#10;  {&#10;    "state": "Maharashtra",&#10;    "district": "Latur",&#10;    "market": "Latur APMC",&#10;    "crop": "Soybean",&#10;    "modal_price": 6330,&#10;    "arrival_date": "08/10/2026"&#10;  }&#10;]'
                    value={jsonInput}
                    onChange={(e) => handleJsonChange(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || !isValidJson || !jsonInput.trim()}
                  className="btn btn-success btn-lg w-100 fw-bold rounded-pill shadow-md d-flex align-items-center justify-content-center gap-2"
                >
                  {submitting ? 'Storing in MongoDB...' : <>💾 Save Mandi Prices in MongoDB Database</>}
                </button>
              </form>
            </div>
          </div>

          {/* Guidelines & Quick Specs Card */}
          <div className="col-12 col-lg-5">
            <div className="card border-0 shadow-md rounded-4 p-4 bg-slate-800 h-100" style={{ backgroundColor: '#1e293b' }}>
              <h5 className="fw-bold text-white mb-3 d-flex align-items-center gap-2">
                <FileText className="text-amber-400 w-5 h-5" /> Mandi JSON Format Specifications
              </h5>

              <p className="text-slate-300 small lh-base mb-3">
                The daily mandi price importer supports JSON arrays or wrapping objects. The backend automatically updates matching commodity records or inserts new market rates in the MongoDB <code className="text-emerald-400">mandiprices</code> collection.
              </p>

              <div className="p-3 bg-slate-950 rounded-3 mb-3 border border-slate-800">
                <strong className="text-emerald-400 d-block mb-2 small fw-bold">Supported JSON Keys:</strong>
                <ul className="text-slate-300 small mb-0 ps-3 lh-lg">
                  <li><code className="text-white">state</code>: e.g. "Maharashtra"</li>
                  <li><code className="text-white">district</code>: e.g. "Latur", "Solapur", "Nashik"</li>
                  <li><code className="text-white">market</code> / <code className="text-white">mandi</code>: e.g. "Latur APMC"</li>
                  <li><code className="text-white">crop</code> / <code className="text-white">commodity</code>: e.g. "Soybean"</li>
                  <li><code className="text-white">modal_price</code>: Wholesale rate in ₹/quintal</li>
                  <li><code className="text-white">arrival_date</code>: e.g. "08/10/2026"</li>
                </ul>
              </div>

              <div className="p-3 bg-emerald-950 bg-opacity-40 rounded-3 border border-emerald-800 text-slate-300 small">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 mb-1 d-block" />
                <strong>Live Database Sync:</strong> Stored mandi prices are instantly reflected on the farmer dashboard and market price finder pages.
              </div>
            </div>
          </div>

        </div>

        {/* Currently Stored Mandi Prices Table */}
        <div className="card border-0 shadow-lg rounded-4 overflow-hidden bg-slate-800" style={{ backgroundColor: '#1e293b' }}>
          <div className="card-header bg-slate-950 p-4 border-bottom border-slate-700 d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2">
            <div>
              <h4 className="fw-bold text-white mb-1 d-flex align-items-center gap-2">
                <TrendingUp className="text-emerald-400 w-6 h-6" /> Stored Mandi Prices in MongoDB (`mandiprices` Table)
              </h4>
              <p className="text-slate-400 small mb-0">Showing latest wholesale price records stored in MongoDB database.</p>
            </div>

            <button type="button" className="btn btn-outline-secondary btn-sm rounded-pill fw-bold text-slate-300" onClick={fetchDbPrices}>
              <RefreshCw className="w-4 h-4 d-inline me-1" /> Refresh Table
            </button>
          </div>

          {loadingDb ? (
            <div className="text-center py-5 text-slate-400">
              <RefreshCw className="w-8 h-8 spin text-success mb-2" />
              <p className="fw-bold">Loading Mandi Prices from MongoDB...</p>
            </div>
          ) : dbPrices.length === 0 ? (
            <div className="text-center py-5 text-slate-400">
              <Database className="w-12 h-12 text-slate-500 mb-2" />
              <h5>No Mandi Price records found in MongoDB database.</h5>
              <p className="small mb-0">Use the form above to import daily JSON prices.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-dark table-hover align-middle mb-0" style={{ backgroundColor: '#1e293b' }}>
                <thead>
                  <tr className="text-slate-400">
                    <th className="ps-4">Crop / Commodity</th>
                    <th>APMC Market & District</th>
                    <th>State</th>
                    <th>Price Range (Min - Max)</th>
                    <th>Modal Wholesale Rate</th>
                    <th className="pe-4 text-end">Report Date</th>
                  </tr>
                </thead>
                <tbody>
                  {dbPrices.map((item, idx) => (
                    <tr key={item._id || idx}>
                      <td className="ps-4">
                        <strong className="text-emerald-400 fs-6 d-block mb-0.5">{item.crop || item.commodity}</strong>
                        <span className="badge bg-slate-700 text-slate-300 small">{item.variety || 'Local'}</span>
                      </td>
                      <td>
                        <strong className="text-white d-block">{item.market || item.mandi}</strong>
                        <span className="text-slate-400 small">📍 {item.district} District</span>
                      </td>
                      <td>
                        <span className="text-slate-300 small">{item.state}</span>
                      </td>
                      <td>
                        <span className="text-slate-400 small">₹{item.min_price || '—'} - ₹{item.max_price || '—'}</span>
                      </td>
                      <td>
                        <strong className="fs-5 text-success">₹{item.modal_price?.toLocaleString('en-IN') || item.modal_price}</strong>
                        <span className="text-slate-400 small ms-1">/qtl</span>
                      </td>
                      <td className="pe-4 text-end text-slate-400 small">
                        📅 {item.arrival_date || 'Live'}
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
