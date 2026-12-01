import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Plus, Trash2, Edit3, Landmark, Search, ShieldCheck, 
  ExternalLink, CheckCircle2, AlertCircle, RefreshCw, LogOut, Sparkles, Building2
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import AdminNavbar from '../components/AdminNavbar';

const categoryOptions = [
  "Financial Assistance",
  "Crop Insurance",
  "Agriculture",
  "Farm Mechanization",
  "Irrigation",
  "Horticulture",
  "Loans & Credit",
  "Soil & Fertilizer",
  "Organic/Natural Farming",
  "Farmer Welfare",
  "SC/ST Farmer Schemes",
  "Sustainable Agriculture"
];

export default function AdminSchemes() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');

  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notification, setNotification] = useState({ type: '', message: '' });

  // Form State for Adding New Scheme
  const [formData, setFormData] = useState({
    name: '',
    schemeCode: '',
    category: 'Financial Assistance',
    governmentLevel: 'Central',
    state: 'All',
    ministryDepartment: 'Ministry of Agriculture & Farmers Welfare',
    benefitBadge: '',
    shortDescription: '',
    description: '',
    eligibility: '',
    benefits: '',
    requiredDocuments: '',
    applicationProcess: '',
    officialWebsite: '',
    applicationUrl: ''
  });

  const fetchSchemes = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/schemes');
      if (data && Array.isArray(data.schemes)) {
        setSchemes(data.schemes);
      }
    } catch (err) {
      setNotification({ type: 'danger', message: 'Failed to fetch schemes from database.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchemes();
  }, []);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCreateScheme = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setNotification({ type: 'danger', message: 'Scheme Name is required.' });
      return;
    }

    setSubmitting(true);
    setNotification({ type: '', message: '' });

    try {
      const { data } = await api.post('/schemes', formData);
      if (data.success) {
        setNotification({ type: 'success', message: `✅ Scheme "${data.scheme.name}" successfully added to MongoDB database!` });
        setShowAddModal(false);
        setFormData({
          name: '',
          schemeCode: '',
          category: 'Financial Assistance',
          governmentLevel: 'Central',
          state: 'All',
          ministryDepartment: 'Ministry of Agriculture & Farmers Welfare',
          benefitBadge: '',
          shortDescription: '',
          description: '',
          eligibility: '',
          benefits: '',
          requiredDocuments: '',
          applicationProcess: '',
          officialWebsite: '',
          applicationUrl: ''
        });
        fetchSchemes();
      }
    } catch (err) {
      setNotification({ type: 'danger', message: err.response?.data?.message || 'Failed to add scheme to MongoDB database.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteScheme = async (schemeId, schemeName) => {
    if (!window.confirm(`Are you sure you want to delete scheme "${schemeName}" from MongoDB database?`)) {
      return;
    }

    try {
      const { data } = await api.delete(`/schemes/${encodeURIComponent(schemeId)}`);
      if (data.success) {
        setNotification({ type: 'success', message: `🗑️ Scheme "${schemeName}" successfully deleted from MongoDB!` });
        setSchemes(schemes.filter(s => s.id !== schemeId && s._id !== schemeId));
      }
    } catch (err) {
      setNotification({ type: 'danger', message: err.response?.data?.message || 'Failed to delete scheme.' });
    }
  };

  const filteredSchemes = schemes.filter(s => {
    const q = searchTerm.toLowerCase();
    const nameMatch = (s.name || '').toLowerCase().includes(q) || (s.id || '').toLowerCase().includes(q);
    const catMatch = filterCategory === 'All' || s.category === filterCategory;
    return nameMatch && catMatch;
  });

  return (
    <div className="bg-slate-900 text-white min-vh-100 pb-5" style={{ backgroundColor: '#0f172a' }}>
      <AdminNavbar />

      <div className="container-fluid max-w-7xl pt-4 px-3 px-md-4">

        {/* Top Header Card */}
        <div className="card border-0 shadow-md rounded-4 p-4 mb-4 bg-white border-top border-4 border-success">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
            <div>
              <div className="d-flex align-items-center gap-2 mb-1">
                <span className="badge bg-success-subtle text-success fw-bold px-3 py-1 rounded-pill">
                  🔐 Admin Management Console
                </span>
                <span className="badge bg-primary text-white rounded-pill px-2.5 py-1">MongoDB Live Feed</span>
              </div>
              <h2 className="h3 fw-extrabold text-dark mb-1 d-flex align-items-center gap-2">
                <Landmark className="text-success w-7 h-7" /> Government Schemes Database Administrator
              </h2>
              <p className="text-muted small mb-0">Add, edit, or delete government schemes stored in MongoDB database for farmers.</p>
            </div>

            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="btn btn-success fw-bold rounded-pill px-4 py-2.5 shadow-sm d-inline-flex align-items-center gap-2"
                onClick={() => setShowAddModal(true)}
              >
                <Plus className="w-5 h-5" /> Add New Scheme to MongoDB
              </button>
            </div>
          </div>
        </div>

        {/* Notifications */}
        {notification.message && (
          <div className={`alert alert-${notification.type} alert-dismissible fade show rounded-3 shadow-sm mb-4`} role="alert">
            <strong>{notification.message}</strong>
            <button type="button" className="btn-close" onClick={() => setNotification({ type: '', message: '' })} />
          </div>
        )}

        {/* Filter and Search Bar */}
        <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
          <div className="row g-3 align-items-center">
            <div className="col-12 col-md-6">
              <div className="position-relative">
                <Search className="w-4 h-4 text-muted position-absolute top-50 start-0 translate-middle-y ms-3" />
                <input
                  type="text"
                  className="form-control ps-5 border-2 rounded-pill"
                  placeholder="Search scheme name or code in MongoDB..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="col-12 col-md-4">
              <select
                className="form-select border-2 rounded-pill fw-bold text-dark"
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                <option value="All">All Categories ({schemes.length})</option>
                {categoryOptions.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-2 text-end">
              <button type="button" className="btn btn-outline-secondary w-100 rounded-pill fw-bold" onClick={fetchSchemes}>
                <RefreshCw className="w-4 h-4 d-inline me-1" /> Refresh DB
              </button>
            </div>
          </div>
        </div>

        {/* Schemes Table */}
        <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
          <div className="card-header bg-white py-3 px-4 d-flex justify-content-between align-items-center border-bottom">
            <strong className="text-dark fs-5">Current Schemes in MongoDB Database ({filteredSchemes.length})</strong>
            <span className="badge bg-success-subtle text-success fw-bold px-3 py-1.5 rounded-pill">
              Source: MongoDB Collection `schemes`
            </span>
          </div>

          {loading ? (
            <div className="text-center py-5 text-muted">
              <RefreshCw className="w-8 h-8 spin text-success mb-2" />
              <p className="fw-bold mb-0">Fetching government schemes from MongoDB...</p>
            </div>
          ) : filteredSchemes.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <Landmark className="w-12 h-12 text-muted mb-2" />
              <h5>No matching schemes found in database.</h5>
              <p className="small mb-3">Click "Add New Scheme" to add a scheme to MongoDB.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table agri-table align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th className="fw-bold ps-4">Scheme Code & Title</th>
                    <th className="fw-bold">Category</th>
                    <th className="fw-bold">Level & State</th>
                    <th className="fw-bold">Financial Benefit Badge</th>
                    <th className="fw-bold">Official Portal</th>
                    <th className="fw-bold text-end pe-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSchemes.map((scheme) => {
                    const titleText = typeof scheme.title === 'object' ? (scheme.title.en || scheme.name) : (scheme.name || scheme.title);
                    const descText = typeof scheme.shortDescription === 'object' ? scheme.shortDescription.en : scheme.shortDescription;

                    return (
                      <tr key={scheme.id || scheme._id}>
                        <td className="ps-4">
                          <strong className="fs-6 text-success d-block mb-0.5">{titleText}</strong>
                          <span className="badge bg-light text-dark border me-2 small">{scheme.schemeCode || scheme.id}</span>
                          <span className="text-muted small">{descText?.slice(0, 60)}...</span>
                        </td>
                        <td>
                          <span className="badge bg-success-subtle text-success fw-bold px-2.5 py-1 rounded-pill">
                            {scheme.category || 'Agriculture'}
                          </span>
                        </td>
                        <td>
                          <span className="d-block fw-bold text-dark small">{scheme.governmentLevel || 'Central'}</span>
                          <span className="text-muted small">📍 {scheme.state || 'All'}</span>
                        </td>
                        <td>
                          {scheme.benefitBadge ? (
                            <span className="badge bg-warning text-dark fw-bold px-2.5 py-1 rounded-pill">
                              ⚡ {scheme.benefitBadge}
                            </span>
                          ) : (
                            <span className="text-muted small">—</span>
                          )}
                        </td>
                        <td>
                          {scheme.officialWebsite ? (
                            <a href={scheme.officialWebsite} target="_blank" rel="noopener noreferrer" className="btn btn-outline-success btn-xs rounded-pill fw-bold d-inline-flex align-items-center gap-1">
                              Visit Link <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <span className="text-muted small">—</span>
                          )}
                        </td>
                        <td className="text-end pe-4">
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm rounded-pill px-3 fw-bold d-inline-flex align-items-center gap-1"
                            onClick={() => handleDeleteScheme(scheme.id || scheme._id, titleText)}
                            title="Delete scheme from MongoDB"
                          >
                            <Trash2 className="w-4 h-4" /> Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

      {/* Modal / Form for Adding New Scheme */}
      {showAddModal && (
        <div className="modal d-block bg-dark bg-opacity-50" style={{ zIndex: 1060, overflowY: 'auto' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered py-4">
            <div className="modal-content rounded-4 border-0 shadow-2xl">
              <div className="modal-header bg-success text-white rounded-top-4 p-3 px-4">
                <h5 className="modal-title fw-bold d-flex align-items-center gap-2">
                  <Plus className="w-5 h-5" /> Add New Government Scheme to MongoDB Database
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowAddModal(false)} />
              </div>

              <form onSubmit={handleCreateScheme}>
                <div className="modal-body p-4">
                  <div className="row g-3">
                    
                    <div className="col-12 col-md-8">
                      <label className="form-label fw-bold small text-dark">Scheme Name / Title <span className="text-danger">*</span></label>
                      <input
                        type="text"
                        name="name"
                        className="form-control border-2 fw-bold text-dark rounded-3"
                        placeholder="e.g. Chief Minister Solar Agriculture Pump Yojana"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="col-12 col-md-4">
                      <label className="form-label fw-bold small text-dark">Scheme Code (Unique)</label>
                      <input
                        type="text"
                        name="schemeCode"
                        className="form-control border-2 fw-bold text-dark rounded-3"
                        placeholder="e.g. CMSAPY-MH"
                        value={formData.schemeCode}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="col-12 col-md-4">
                      <label className="form-label fw-bold small text-dark">Category</label>
                      <select
                        name="category"
                        className="form-select border-2 fw-bold text-dark rounded-3"
                        value={formData.category}
                        onChange={handleInputChange}
                      >
                        {categoryOptions.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    <div className="col-12 col-md-4">
                      <label className="form-label fw-bold small text-dark">Government Level</label>
                      <select
                        name="governmentLevel"
                        className="form-select border-2 fw-bold text-dark rounded-3"
                        value={formData.governmentLevel}
                        onChange={handleInputChange}
                      >
                        <option value="Central">Central (India)</option>
                        <option value="State">State (Maharashtra / Specific State)</option>
                      </select>
                    </div>

                    <div className="col-12 col-md-4">
                      <label className="form-label fw-bold small text-dark">State</label>
                      <input
                        type="text"
                        name="state"
                        className="form-control border-2 fw-bold text-dark rounded-3"
                        placeholder="e.g. All or Maharashtra"
                        value={formData.state}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="col-12 col-md-8">
                      <label className="form-label fw-bold small text-dark">Ministry / Department</label>
                      <input
                        type="text"
                        name="ministryDepartment"
                        className="form-control border-2 text-dark rounded-3"
                        placeholder="e.g. Department of Agriculture & Farmers Welfare"
                        value={formData.ministryDepartment}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="col-12 col-md-4">
                      <label className="form-label fw-bold small text-dark">Highlight Benefit Badge</label>
                      <input
                        type="text"
                        name="benefitBadge"
                        className="form-control border-2 text-dark rounded-3"
                        placeholder="e.g. 90% Subsidy or ₹10,000 DBT"
                        value={formData.benefitBadge}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-bold small text-dark">Short Summary Description</label>
                      <textarea
                        name="shortDescription"
                        rows="2"
                        className="form-control border-2 text-dark rounded-3"
                        placeholder="Brief summary of what benefits this scheme offers to working farmers."
                        value={formData.shortDescription}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-bold small text-dark">Detailed Description</label>
                      <textarea
                        name="description"
                        rows="3"
                        className="form-control border-2 text-dark rounded-3"
                        placeholder="Full background, objective, and implementation overview."
                        value={formData.description}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label fw-bold small text-dark">Eligibility Criteria (comma or new lines)</label>
                      <textarea
                        name="eligibility"
                        rows="3"
                        className="form-control border-2 text-dark rounded-3"
                        placeholder="e.g. Small & marginal farmers, Must hold 7/12 land extract, Resident of Maharashtra"
                        value={formData.eligibility}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label fw-bold small text-dark">Key Benefits (comma or new lines)</label>
                      <textarea
                        name="benefits"
                        rows="3"
                        className="form-control border-2 text-dark rounded-3"
                        placeholder="e.g. Up to 90% subsidy on solar pump, 24x7 irrigation support"
                        value={formData.benefits}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label fw-bold small text-dark">Required Documents (comma or new lines)</label>
                      <textarea
                        name="requiredDocuments"
                        rows="2"
                        className="form-control border-2 text-dark rounded-3"
                        placeholder="e.g. Aadhaar Card, 7/12 Land Record, Bank Passbook, Passport Photo"
                        value={formData.requiredDocuments}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label fw-bold small text-dark">Application Process Steps</label>
                      <textarea
                        name="applicationProcess"
                        rows="2"
                        className="form-control border-2 text-dark rounded-3"
                        placeholder="e.g. Apply online on MahaDBT portal, upload documents, field verification"
                        value={formData.applicationProcess}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label fw-bold small text-dark">Official Government Website Link</label>
                      <input
                        type="url"
                        name="officialWebsite"
                        className="form-control border-2 text-dark rounded-3"
                        placeholder="https://mahadbt.maharashtra.gov.in"
                        value={formData.officialWebsite}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label fw-bold small text-dark">Direct Application Link (Optional)</label>
                      <input
                        type="url"
                        name="applicationUrl"
                        className="form-control border-2 text-dark rounded-3"
                        placeholder="https://mahadbt.maharashtra.gov.in/Farmer/Register"
                        value={formData.applicationUrl}
                        onChange={handleInputChange}
                      />
                    </div>

                  </div>
                </div>

                <div className="modal-footer bg-light p-3 px-4 rounded-bottom-4">
                  <button type="button" className="btn btn-outline-secondary rounded-pill px-4 fw-bold" onClick={() => setShowAddModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" disabled={submitting} className="btn btn-success rounded-pill px-5 fw-bold shadow-md">
                    {submitting ? 'Saving to MongoDB...' : '💾 Save Scheme in MongoDB Database'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
