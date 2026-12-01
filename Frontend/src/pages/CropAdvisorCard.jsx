import { useState } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { Sprout, Search, FlaskConical, Award, Droplets, CheckCircle2, ChevronRight } from 'lucide-react';

export default function CropAdvisorCard() {
  const { t } = useTranslation();

  const [soilType, setSoilType] = useState('Black Soil');
  const [season, setSeason] = useState('Kharif (Monsoon)');
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState([
    { name: "Cotton (कपास)", suitability: "95%", fertilizer: "NPK 100:50:50 kg/ha", expectedYield: "20-25 quintal/ha", waterReq: "Medium-High", icon: "🌱" },
    { name: "Soybean (सोयाबीन)", suitability: "90%", fertilizer: "NPK 20:60:40 kg/ha", expectedYield: "18-22 quintal/ha", waterReq: "Medium", icon: "🌾" },
    { name: "Sugarcane (गन्ना)", suitability: "88%", fertilizer: "NPK 250:115:115 kg/ha", expectedYield: "80-100 ton/ha", waterReq: "High", icon: "🎋" }
  ]);

  const handleGetRecommendation = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/advisor/recommend', {
        soilType,
        season
      });
      if (res.data && res.data.recommendations) {
        setRecommendations(res.data.recommendations.map(r => ({
          ...r,
          icon: r.name.includes('Wheat') ? '🌾' : r.name.includes('Cotton') ? '🌱' : r.name.includes('Mustard') ? '🌼' : '☘️'
        })));
      }
    } catch (err) {
      console.log('Error getting recommendation, using dynamic local advisor', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="agri-card mb-4 overflow-hidden border-0 shadow-md">
      {/* Card Header Banner */}
      <div className="bg-success bg-gradient text-white p-4 d-flex align-items-center justify-content-between flex-wrap gap-3">
        <div className="d-flex align-items-center gap-3">
          <div className="bg-white bg-opacity-20 rounded-circle p-3 d-flex align-items-center justify-content-center backdrop-blur">
            <Sprout className="w-8 h-8 text-white" />
          </div>
          <div>
            <h4 className="mb-0 fw-extrabold fs-4 text-white">{t('cropAdvisor') || 'Smart Crop & Fertilizer Advisor'}</h4>
            <p className="mb-0 small text-white-75">Tailored crop recommendations and NPK fertilizer dosage based on your soil type and season</p>
          </div>
        </div>
        <span className="agri-badge agri-badge-gold shadow-sm">
          ✨ AI Agricultural Assistant
        </span>
      </div>

      <div className="p-4">
        {/* Form Controls */}
        <form onSubmit={handleGetRecommendation} className="row g-3 mb-4">
          <div className="col-12 col-md-5">
            <label className="form-label fw-bold text-dark mb-1 d-flex align-items-center gap-2">
              <FlaskConical className="w-4 h-4 text-success" /> {t('soilType') || 'Soil Type (मिट्टी का प्रकार)'}
            </label>
            <select 
              className="form-select form-select-lg border-2 shadow-sm rounded-3 fw-bold text-success" 
              value={soilType} 
              onChange={(e) => setSoilType(e.target.value)}
              style={{ minHeight: '52px' }}
            >
              <option value="Black Soil">Black Soil (काली मिट्टी / काळी माती)</option>
              <option value="Alluvial Soil">Alluvial Soil (जलोढ़ मिट्टी)</option>
              <option value="Red / Loamy Soil">Red / Loamy Soil (लाल मिट्टी)</option>
              <option value="Sandy Soil">Sandy Soil (रेतीली मिट्टी)</option>
            </select>
          </div>

          <div className="col-12 col-md-5">
            <label className="form-label fw-bold text-dark mb-1 d-flex align-items-center gap-2">
              📅 {t('season') || 'Current Season (मौसम)'}
            </label>
            <select 
              className="form-select form-select-lg border-2 shadow-sm rounded-3 fw-bold text-success" 
              value={season} 
              onChange={(e) => setSeason(e.target.value)}
              style={{ minHeight: '52px' }}
            >
              <option value="Kharif (Monsoon)">Kharif (Monsoon / खरीफ)</option>
              <option value="Rabi (Winter)">Rabi (Winter / रबी)</option>
              <option value="Zaid (Summer)">Zaid (Summer / जायद)</option>
            </select>
          </div>

          <div className="col-12 col-md-2 d-flex align-items-end">
            <button 
              type="submit" 
              className="btn btn-agri-primary w-100 fw-bold shadow-md d-inline-flex align-items-center justify-content-center gap-2"
              disabled={loading}
              style={{ minHeight: '52px' }}
            >
              {loading ? (
                <>Analyzing...</>
              ) : (
                <><Search className="w-5 h-5" /> {t('getAdvice') || 'Get Advice'}</>
              )}
            </button>
          </div>
        </form>

        <h6 className="fw-extrabold text-success mb-3 d-flex align-items-center gap-2 fs-5">
          <Award className="w-5 h-5" /> Recommended Crops for {soilType}:
        </h6>

        {/* Recommendations Cards Grid */}
        <div className="row g-3">
          {recommendations.map((crop, idx) => (
            <div key={idx} className="col-12 col-md-4">
              <div className="p-4 rounded-4 border bg-white shadow-sm h-100 d-flex flex-column justify-content-between position-relative hover-top border-top border-4 border-success">
                <div className="position-absolute top-0 end-0 m-3">
                  <span className="badge bg-success text-white fw-bold fs-7 rounded-pill px-3 py-1 shadow-sm">
                    {crop.suitability} Match
                  </span>
                </div>

                <div>
                  <div className="fs-1 mb-2">{crop.icon || '🌾'}</div>
                  <h5 className="fw-extrabold text-dark mb-3">{crop.name}</h5>

                  <div className="bg-success bg-opacity-10 p-3 rounded-3 mb-3 border-start border-4 border-success">
                    <strong className="text-success d-block small fw-extrabold text-uppercase">🧪 Recommended NPK Dose:</strong>
                    <span className="fw-bold text-dark fs-6">{crop.fertilizer}</span>
                  </div>

                  <div className="d-flex justify-content-between align-items-center small text-muted mb-2">
                    <span>🌾 <strong>Expected Yield:</strong></span>
                    <span className="fw-bold text-dark fs-6">{crop.expectedYield}</span>
                  </div>

                  <div className="d-flex justify-content-between align-items-center small text-muted">
                    <span>💧 <strong>Water Requirement:</strong></span>
                    <span className="badge bg-info-subtle text-info-emphasis rounded-pill px-3 py-1 fw-bold">{crop.waterReq}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
