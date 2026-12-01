import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Sprout, TrendingUp, CloudSun, ShieldCheck, ArrowRight, CheckCircle2, UserPlus, LogIn, PhoneCall } from 'lucide-react';

import MainNavbar from '../components/MainNavbar';

export default function Home() {
  const { t } = useTranslation();

  const featureList = [
    {
      title: t('aiCropGuidance') || 'Smart Crop & Fertilizer Advisor',
      text: t('aiCropGuidanceText') || 'Tailored NPK fertilizer dosage and high-yield crop recommendations based on soil type and monsoon season.',
      icon: <Sprout className="w-8 h-8 text-emerald-600" />,
      color: '#059669',
      badge: 'AI Powered'
    },
    {
      title: t('liveWeatherAlerts') || 'GPS Weather & Rain Alerts',
      text: t('liveWeatherAlertsText') || 'Real-time weather condition monitoring, temperature gauge, humidity, and rain advisory alerts for your farm.',
      icon: <CloudSun className="w-8 h-8 text-sky-600" />,
      color: '#0284c7',
      badge: 'Live GPS'
    },
    {
      title: t('marketSupport') || 'Agmarknet Mandi Price Tracker',
      text: t('marketSupportText') || 'Track current mandi rates and selling opportunities using real-time market updates.',
      icon: <TrendingUp className="w-8 h-8 text-amber-600" />,
      color: '#d97706',
      badge: 'Govt Verified'
    }
  ];

  return (
    <div className="bg-light min-vh-100 d-flex flex-column justify-content-between">
      <div>
        <MainNavbar />

        {/* Hero Section */}
        <section className="container py-4 py-md-5">
          <div className="p-4 p-md-5 agri-hero-banner text-white position-relative">
            <div className="row align-items-center py-3">
              <div className="col-12 col-lg-7">
                <span className="agri-badge agri-badge-gold mb-3 shadow-sm">
                  ✨ Empowering Indian Farmers & Agriculture
                </span>
                <h1 className="display-4 fw-extrabold mb-3 text-white">
                  {t('heroTitle') || 'Smart Agriculture Portal for Modern Farmers'}
                </h1>
                <p className="fs-5 opacity-90 mb-4 lh-base" style={{ maxWidth: '600px' }}>
                  {t('heroText') || 'Access real-time APMC Mandi commodity rates, AI crop recommendations, GPS weather forecasts, and government agricultural schemes in one farmer-friendly platform.'}
                </p>

                <div className="d-flex flex-wrap gap-3">
                  <Link className="btn btn-agri-gold px-4 py-3 shadow-lg" to="/dashboard">
                    🚀 Open Farmer Dashboard
                  </Link>
                  <Link className="btn btn-light text-success fw-bold px-4 py-3 rounded-3 shadow-sm d-inline-flex align-items-center gap-2" to="/register">
                    <UserPlus className="w-5 h-5" /> {t('createAccount')}
                  </Link>
                </div>
              </div>

              <div className="col-12 col-lg-5 mt-4 mt-lg-0 text-center">
                <div className="p-4 bg-white bg-opacity-15 rounded-4 border border-white border-opacity-25 shadow-lg text-start backdrop-blur">
                  <h4 className="fw-bold text-warning mb-3 d-flex align-items-center gap-2">
                    <ShieldCheck className="w-6 h-6" /> What SmartAgri Offers:
                  </h4>
                  <ul className="list-unstyled d-flex flex-column gap-3 mb-0">
                    <li className="d-flex align-items-center gap-3 fs-6">
                      <CheckCircle2 className="w-5 h-5 text-warning flex-shrink-0" />
                      <span>{t('featureList1') || 'Real-time Daily APMC Mandi Prices'}</span>
                    </li>
                    <li className="d-flex align-items-center gap-3 fs-6">
                      <CheckCircle2 className="w-5 h-5 text-warning flex-shrink-0" />
                      <span>{t('featureList2') || 'AI Crop Advisory & Fertilizer Calculations'}</span>
                    </li>
                    <li className="d-flex align-items-center gap-3 fs-6">
                      <CheckCircle2 className="w-5 h-5 text-warning flex-shrink-0" />
                      <span>{t('featureList3') || 'Kisan Voice Assistant & Multi-language Support'}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Key Features Grid */}
        <section className="container py-4">
          <div className="text-center mb-5">
            <span className="agri-badge agri-badge-green mb-2">🌾 Core Services</span>
            <h2 className="display-6 fw-extrabold text-dark mb-2">
              Comprehensive Agriculture Services
            </h2>
            <p className="text-muted fs-5 mb-0 max-w-2xl mx-auto">
              Everything you need to optimize crop yields, monitor mandi prices, and access government subsidies.
            </p>
          </div>

          <div className="row g-4">
            {featureList.map((feature, idx) => (
              <div key={idx} className="col-12 col-md-4">
                <div className="agri-card p-4 h-100 hover-top d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div className="p-3 rounded-4" style={{ backgroundColor: `${feature.color}15` }}>
                        {feature.icon}
                      </div>
                      <span className="badge bg-light text-dark border fw-semibold rounded-pill px-3 py-1">
                        {feature.badge}
                      </span>
                    </div>

                    <h3 className="h4 fw-bold text-dark mb-2">{feature.title}</h3>
                    <p className="text-muted mb-4">{feature.text}</p>
                  </div>

                  <Link to="/dashboard" className="btn btn-agri-outline w-100 fw-bold">
                    Explore Service <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Quick Stats & Helpline Banner */}
        <section className="container py-4 mb-4">
          <div className="agri-card p-4 p-md-5 bg-white">
            <div className="row text-center g-4 align-items-center">
              <div className="col-12 col-md-4 border-end-md">
                <strong className="display-5 fw-extrabold text-success d-block">24/7</strong>
                <span className="text-muted fw-bold d-block mt-1">Kisan Helpline Support</span>
                <a href="tel:18001801551" className="btn btn-sm btn-outline-success rounded-pill mt-2 fw-semibold d-inline-flex align-items-center gap-1">
                  <PhoneCall className="w-3 h-3" /> 1800-180-1551
                </a>
              </div>

              <div className="col-12 col-md-4 border-end-md">
                <strong className="display-5 fw-extrabold text-warning d-block">100%</strong>
                <span className="text-muted fw-bold d-block mt-1">Mobile & Touch Friendly</span>
                <span className="badge bg-warning-subtle text-warning-emphasis rounded-pill mt-2">Available in Hindi, Marathi & English</span>
              </div>

              <div className="col-12 col-md-4">
                <strong className="display-5 fw-extrabold text-primary d-block">Agmarknet</strong>
                <span className="text-muted fw-bold d-block mt-1">Govt Verified Live Feed</span>
                <span className="badge bg-info-subtle text-info-emphasis rounded-pill mt-2">Daily APMC Rates</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="bg-dark text-white py-4 border-top">
        <div className="container text-center text-md-between d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
          <div className="d-flex align-items-center gap-2">
            <span className="fs-4">🌾</span>
            <span className="fw-bold text-success">SmartAgri Kisan Portal</span>
          </div>

          <p className="small text-white-50 mb-0">
            © {new Date().getFullYear()} SmartAgri. Empowering Agriculture with Technology.
          </p>

          <div className="d-flex gap-3 text-white-50 small">
            <Link to="/dashboard" className="text-white-50 text-decoration-none hover-white">Dashboard</Link>
            <Link to="/market-finder" className="text-white-50 text-decoration-none hover-white">Mandi Finder</Link>
            <Link to="/login" className="text-white-50 text-decoration-none hover-white">Login</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
