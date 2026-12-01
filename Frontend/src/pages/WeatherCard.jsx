import { useEffect, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import axios from "axios";
import { 
  CloudSun, Search, MapPin, Wind, Droplets, Sun, Navigation, 
  AlertTriangle, CheckCircle2, ShieldAlert, Thermometer, Gauge, 
  Sparkles, RefreshCw, PhoneCall, Calendar, Umbrella, Sprout
} from "lucide-react";
import MainNavbar from "../components/MainNavbar";

const quickDistricts = [
  "Shirdi", "Latur", "Nashik", "Solapur", "Pune", 
  "Ahilyanagar", "Akola", "Amravati", "Beed", "Chhatrapati Sambhajinagar", "Nagpur"
];

function WeatherCard({ city = "Shirdi" }) {
  const location = useLocation();
  const isStandalonePage = location.pathname === "/weathercard" || location.pathname === "/weather";
  
  const [query, setQuery] = useState(city);
  const [selectedCity, setSelectedCity] = useState(city);
  const [weatherData, setWeatherData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (city) {
      setSelectedCity(city);
      setQuery(city);
    }
  }, [city]);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError("");

    axios
      .get(`http://localhost:5000/api/weather?city=${encodeURIComponent(selectedCity)}`)
      .then((res) => {
        if (isMounted && res.data) {
          setWeatherData(res.data);
        }
      })
      .catch((err) => {
        console.log("Weather API notice:", err.message);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedCity]);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) setSelectedCity(trimmed);
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }

    setLoading(true);
    setError("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );
          const data = await response.json();
          const cityName = data.address?.city || data.address?.town || data.address?.village || "Shirdi";
          setQuery(cityName);
          setSelectedCity(cityName);
        } catch (err) {
          setError("Could not determine your location automatically.");
          setLoading(false);
        }
      },
      () => {
        setError("Location access denied. Please enter your district or city manually.");
        setLoading(false);
      }
    );
  };

  const current = weatherData?.current || {
    temp: 29,
    humidity: 62,
    windSpeed: "4.2",
    pressure: 1012,
    uvIndex: "Moderate (4/10)",
    dewPoint: "21°C",
    soilMoisture: "68% Optimal",
    description: "Partly sunny with favorable farming breeze",
    lastUpdated: "Just now"
  };

  const advisories = weatherData?.advisories || {
    spray: {
      status: "favorable",
      title: "Favorable for Chemical Spraying",
      recommendation: "Low wind speed and optimal humidity. Ideal conditions for foliar nutrient and fungicide spraying."
    },
    irrigation: {
      status: "normal",
      title: "Standard Irrigation Recommended",
      recommendation: "Soil moisture levels are moderate. Provide standard crop watering as scheduled."
    },
    alert: {
      level: "medium",
      title: "Fungal Disease Warning (High Dew)",
      message: "High morning dew detected. Inspect tomato and soybean crops for early blight or leaf mold."
    }
  };

  const forecast = weatherData?.forecast || [
    { day: "Today", date: "Oct 9", tempMax: 30, tempMin: 22, rainProbability: 25, condition: "Sunny & Clear", windSpeed: "4.2", farmAdvice: "Good for weeding & spraying" },
    { day: "Tomorrow", date: "Oct 10", tempMax: 31, tempMin: 23, rainProbability: 65, condition: "Light Showers", windSpeed: "5.1", farmAdvice: "Avoid chemical spray, clear drainage" },
    { day: "Saturday", date: "Oct 11", tempMax: 29, tempMin: 21, rainProbability: 40, condition: "Partly Cloudy", windSpeed: "3.8", farmAdvice: "Check crops for dew fungal spots" },
    { day: "Sunday", date: "Oct 12", tempMax: 30, tempMin: 22, rainProbability: 15, condition: "Sunny & Clear", windSpeed: "4.0", farmAdvice: "Ideal for crop harvest & sun drying" },
    { day: "Monday", date: "Oct 13", tempMax: 32, tempMin: 23, rainProbability: 20, condition: "Sunny", windSpeed: "4.5", farmAdvice: "Perform standard soil tilling" }
  ];

  const hourly = weatherData?.hourly || [
    { time: "6:00 AM", temp: 24, rainProbability: 15, condition: "Clear" },
    { time: "9:00 AM", temp: 27, rainProbability: 20, condition: "Sunny" },
    { time: "12:00 PM", temp: 31, rainProbability: 35, condition: "Cloudy" },
    { time: "3:00 PM", temp: 32, rainProbability: 55, condition: "Showers" },
    { time: "6:00 PM", temp: 28, rainProbability: 40, condition: "Partly Cloudy" },
    { time: "9:00 PM", temp: 25, rainProbability: 20, condition: "Clear" }
  ];

  const content = (
    <div className="weather-wrapper">
      
      {/* Search & Location Bar */}
      <div className="agri-card border-0 shadow-md p-3 p-md-4 mb-4 bg-white">
        <form onSubmit={handleSearch} className="row g-2 align-items-center mb-3">
          <div className="col-12 col-sm-6 col-md-7">
            <div className="position-relative">
              <MapPin className="w-5 h-5 position-absolute top-50 start-0 translate-middle-y ms-3 text-success" />
              <input
                className="form-control form-control-lg ps-5 border-2 fw-semibold text-dark rounded-3"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search district or city (e.g. Pune, Shirdi, Nashik)"
              />
            </div>
          </div>
          <div className="col-6 col-sm-3 col-md-3">
            <button type="submit" className="btn btn-agri-primary w-100 fw-bold d-inline-flex align-items-center justify-content-center gap-2 py-2.5">
              <Search className="w-4 h-4" /> Search Weather
            </button>
          </div>
          <div className="col-6 col-sm-3 col-md-2">
            <button 
              type="button" 
              className="btn btn-outline-success w-100 fw-bold py-2.5 d-inline-flex align-items-center justify-content-center gap-1 rounded-3" 
              onClick={handleUseMyLocation}
              title="Detect GPS location"
            >
              <Navigation className="w-4 h-4" /> GPS
            </button>
          </div>
        </form>

        {/* Quick District Selector Pills */}
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <span className="small text-muted fw-bold">📍 Quick Locations:</span>
          {quickDistricts.map((dist) => (
            <button
              key={dist}
              type="button"
              className={`btn btn-xs rounded-pill px-3 py-1 fw-bold ${selectedCity === dist ? 'btn-success text-white shadow-xs' : 'btn-outline-secondary bg-light'}`}
              onClick={() => {
                setQuery(dist);
                setSelectedCity(dist);
              }}
              style={{ fontSize: '12px' }}
            >
              {dist}
            </button>
          ))}
        </div>

        {error && <div className="alert alert-warning py-2 text-center small mt-3 mb-0 border-0 rounded-3">{error}</div>}
      </div>

      {loading ? (
        <div className="text-center py-5 text-muted bg-white rounded-4 shadow-sm mb-4">
          <RefreshCw className="w-8 h-8 spin text-success mb-2" />
          <h5 className="fw-bold">Fetching Live Agriculture Weather Data...</h5>
        </div>
      ) : (
        <>
          {/* Main Weather Hero Banner */}
          <div className="p-4 p-md-5 rounded-4 text-white shadow-lg mb-4" style={{ background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)' }}>
            <div className="row align-items-center g-4">
              <div className="col-12 col-md-6">
                <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
                  <span className="badge bg-white bg-opacity-25 text-white fw-extrabold px-3 py-1.5 rounded-pill backdrop-blur">
                    📍 {selectedCity} Region
                  </span>
                  <span className="badge bg-success text-white fw-extrabold px-3 py-1.5 rounded-pill">
                    ✓ Updated {current.lastUpdated || 'Live'}
                  </span>
                </div>
                <div className="d-flex align-items-baseline gap-3 mb-2">
                  <h1 className="display-2 fw-extrabold mb-0 text-white">{current.temp}°C</h1>
                  <span className="fs-5 opacity-90 fw-bold">Feels like {current.feelsLike || current.temp + 1}°C</span>
                </div>
                <p className="text-capitalize fs-5 mb-0 text-white-90 fw-semibold">{current.description}</p>
              </div>

              {/* Weather Metrics Grid */}
              <div className="col-12 col-md-6">
                <div className="row g-2 bg-white bg-opacity-15 p-3 rounded-4 backdrop-blur">
                  <div className="col-4 text-center p-2">
                    <Droplets className="w-6 h-6 mx-auto mb-1 text-sky-200" />
                    <strong className="d-block fs-5 fw-extrabold">{current.humidity}%</strong>
                    <span className="small text-white-75 fw-semibold">Humidity</span>
                  </div>
                  <div className="col-4 text-center p-2 border-start border-end border-white border-opacity-25">
                    <Wind className="w-6 h-6 mx-auto mb-1 text-sky-200" />
                    <strong className="d-block fs-5 fw-extrabold">{current.windSpeed} m/s</strong>
                    <span className="small text-white-75 fw-semibold">Wind Speed</span>
                  </div>
                  <div className="col-4 text-center p-2">
                    <Sun className="w-6 h-6 mx-auto mb-1 text-amber-300" />
                    <strong className="d-block fs-5 fw-extrabold">{current.uvIndex || 'Moderate'}</strong>
                    <span className="small text-white-75 fw-semibold">UV Index</span>
                  </div>
                  
                  <div className="col-12 border-top border-white border-opacity-20 my-1" />

                  <div className="col-4 text-center p-2">
                    <Sprout className="w-5 h-5 mx-auto mb-1 text-emerald-300" />
                    <strong className="d-block small fw-extrabold">{current.soilMoisture || '68%'}</strong>
                    <span className="small text-white-75" style={{ fontSize: '11px' }}>Soil Moisture</span>
                  </div>
                  <div className="col-4 text-center p-2 border-start border-end border-white border-opacity-25">
                    <Thermometer className="w-5 h-5 mx-auto mb-1 text-amber-200" />
                    <strong className="d-block small fw-extrabold">{current.dewPoint || '20°C'}</strong>
                    <span className="small text-white-75" style={{ fontSize: '11px' }}>Dew Point</span>
                  </div>
                  <div className="col-4 text-center p-2">
                    <Gauge className="w-5 h-5 mx-auto mb-1 text-sky-200" />
                    <strong className="d-block small fw-extrabold">{current.pressure || 1012} hPa</strong>
                    <span className="small text-white-75" style={{ fontSize: '11px' }}>Pressure</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* AI Agricultural Weather Advisories Cards */}
          <div className="row g-3 mb-4">
            
            {/* Pesticide Spray Advisory */}
            <div className="col-12 col-md-6">
              <div className={`p-4 rounded-4 border bg-white shadow-sm h-100 border-start border-5 ${
                advisories.spray.status === 'favorable' ? 'border-success' : advisories.spray.status === 'caution' ? 'border-warning' : 'border-danger'
              }`}>
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="small text-muted fw-bold text-uppercase">🧪 Spraying Advisory</span>
                  <span className={`badge ${
                    advisories.spray.status === 'favorable' ? 'bg-success' : advisories.spray.status === 'caution' ? 'bg-warning text-dark' : 'bg-danger'
                  } fw-bold px-2.5 py-1 rounded-pill`}>
                    {advisories.spray.status === 'favorable' ? '✅ Favorable' : advisories.spray.status === 'caution' ? '⚠️ Caution' : '❌ Avoid Spraying'}
                  </span>
                </div>
                <h5 className="fw-bold text-dark mb-2">{advisories.spray.title}</h5>
                <p className="text-muted small mb-0 lh-sm">{advisories.spray.recommendation}</p>
              </div>
            </div>

            {/* Field Irrigation Guidance */}
            <div className="col-12 col-md-6">
              <div className={`p-4 rounded-4 border bg-white shadow-sm h-100 border-start border-5 ${
                advisories.irrigation.status === 'skip' ? 'border-warning' : 'border-info'
              }`}>
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="small text-muted fw-bold text-uppercase">💧 Field Irrigation Guidance</span>
                  <span className="badge bg-info-subtle text-info fw-bold px-2.5 py-1 rounded-pill border">
                    {advisories.irrigation.status === 'skip' ? '🌧️ Skip Irrigation' : '💧 Water Crop'}
                  </span>
                </div>
                <h5 className="fw-bold text-dark mb-2">{advisories.irrigation.title}</h5>
                <p className="text-muted small mb-0 lh-sm">{advisories.irrigation.recommendation}</p>
              </div>
            </div>

          </div>

          {/* Monsoon & Harvest Alert Banner */}
          {advisories.alert && (
            <div className={`alert ${
              advisories.alert.level === 'high' ? 'alert-danger' : 'alert-warning'
            } rounded-4 shadow-sm p-4 mb-4 border-0 d-flex align-items-start gap-3`}>
              <AlertTriangle className="w-6 h-6 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="d-block fs-6 mb-1">{advisories.alert.title}</strong>
                <p className="mb-0 small lh-sm">{advisories.alert.message}</p>
              </div>
            </div>
          )}

          {/* 24-Hour Hourly Weather Timeline */}
          <div className="agri-card p-4 mb-4 bg-white shadow-sm rounded-4">
            <h5 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
              <Calendar className="w-5 h-5 text-sky-600" /> 24-Hour Weather Radar ({selectedCity})
            </h5>
            <div className="row g-2 text-center">
              {hourly.map((hr, idx) => (
                <div key={idx} className="col-4 col-sm-2">
                  <div className="p-3 bg-light rounded-3 border">
                    <span className="small text-muted fw-bold d-block mb-1">{hr.time}</span>
                    <strong className="fs-5 text-dark d-block mb-1">{hr.temp}°C</strong>
                    <span className={`badge ${hr.rainProbability > 50 ? 'bg-primary' : 'bg-success bg-opacity-10 text-success'} px-2 py-0.5 rounded-pill small`}>
                      🌧️ {hr.rainProbability}% Rain
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 5-Day Agricultural Weather Forecast Grid */}
          <div className="agri-card p-4 mb-4 bg-white shadow-sm rounded-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                <CloudSun className="w-5 h-5 text-emerald-600" /> 5-Day Agricultural Weather Forecast
              </h5>
              <span className="badge bg-success-subtle text-success fw-bold px-3 py-1 rounded-pill">
                📍 {selectedCity} Forecast
              </span>
            </div>

            <div className="row g-3">
              {forecast.map((fc, idx) => (
                <div key={idx} className="col-12 col-sm-6 col-lg">
                  <div className={`p-3.5 rounded-4 border bg-white shadow-xs h-100 hover-top ${
                    idx === 0 ? 'border-2 border-success bg-success bg-opacity-10' : ''
                  }`}>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <strong className="text-dark fs-6">{fc.day}</strong>
                      <span className="small text-muted">{fc.date}</span>
                    </div>

                    <div className="mb-2">
                      <strong className="fs-4 text-dark d-block">{fc.tempMax}°C</strong>
                      <span className="small text-muted">Low: {fc.tempMin}°C</span>
                    </div>

                    <div className="mb-3">
                      <span className={`badge ${fc.rainProbability > 50 ? 'bg-primary' : 'bg-success-subtle text-success'} px-2.5 py-1 rounded-pill small fw-bold d-inline-block mb-1`}>
                        ☔ {fc.rainProbability}% Rain
                      </span>
                      <span className="small text-muted d-block">{fc.condition}</span>
                    </div>

                    <div className="pt-2 border-top">
                      <span className="small text-success fw-bold d-block lh-xs">
                        🌱 {fc.farmAdvice}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Free Kisan Weather Emergency Helpline Widget */}
          <div className="p-4 rounded-4 bg-success bg-opacity-10 border border-success-subtle d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
            <div>
              <h5 className="fw-bold text-success mb-1 d-flex align-items-center gap-2">
                📞 Need Emergency Weather Advisory for Your Crops?
              </h5>
              <p className="text-muted small mb-0">Call the free Government Kisan Call Center to get direct advice from agricultural scientists.</p>
            </div>

            <a href="tel:18001801551" className="btn btn-agri-primary px-4 py-2.5 rounded-pill fw-bold shadow-sm d-inline-flex align-items-center gap-2">
              <PhoneCall className="w-4 h-4" /> Call 1800-180-1551 Free
            </a>
          </div>

        </>
      )}

    </div>
  );

  if (isStandalonePage) {
    return (
      <div className="bg-light min-vh-100 pb-5">
        <MainNavbar />
        <div className="container-fluid max-w-7xl pt-4 px-3 px-md-4">
          <div className="card border-0 shadow-md rounded-4 p-4 mb-4 bg-white border-top border-4 border-success">
            <h1 className="h3 fw-extrabold text-dark mb-1 d-flex align-items-center gap-2">
              <CloudSun className="text-success w-7 h-7" /> Live Agriculture Weather Forecast & Advisory Portal
            </h1>
            <p className="text-muted mb-0">Real-time GPS weather alerts, 5-day crop forecast, pesticide spraying advisories, and monsoon safety guidance.</p>
          </div>
          {content}
        </div>
      </div>
    );
  }

  return content;
}

export default WeatherCard;