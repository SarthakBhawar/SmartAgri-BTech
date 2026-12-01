import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Droplets, HandCoins, HeartHandshake, Leaf, Landmark, Search, ShieldCheck, Tractor, Wheat, X, Sprout, FlaskConical } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import MainNavbar from '../components/MainNavbar';
import SchemeSkeleton from '../components/SchemeSkeleton';
import SchemeVideoSection from '../components/SchemeVideoSection';
import { getSchemes } from '../services/schemeService';

const categories = [
  { key: 'all', value: 'All', icon: Landmark },
  { key: 'financialAssistance', value: 'Financial Assistance', icon: HandCoins },
  { key: 'cropInsurance', value: 'Crop Insurance', icon: ShieldCheck },
  { key: 'agriculture', value: 'Agriculture', icon: Wheat },
  { key: 'farmMechanization', value: 'Farm Mechanization', icon: Tractor },
  { key: 'irrigation', value: 'Irrigation', icon: Droplets },
  { key: 'horticulture', value: 'Horticulture', icon: Leaf },
  { key: 'loansCredit', value: 'Loans & Credit', icon: Landmark },
  { key: 'soilFertilizer', value: 'Soil & Fertilizer', icon: FlaskConical },
  { key: 'organicNaturalFarming', value: 'Organic/Natural Farming', icon: Sprout },
  { key: 'farmerWelfare', value: 'Farmer Welfare', icon: HeartHandshake },
  { key: 'scStFarmerSchemes', value: 'SC/ST Farmer Schemes', icon: HeartHandshake },
  { key: 'sustainableAgriculture', value: 'Sustainable Agriculture', icon: Sprout }
];

const localizedText = (value, language) => {
  if (!value) return '';
  return typeof value === 'object' ? (value[language] || value.en || '') : value;
};

const searchableText = (scheme, language) => [
  scheme.id,
  scheme.schemeCode,
  scheme.name,
  scheme.fullName,
  scheme.governmentLevel,
  scheme.state,
  scheme.ministryDepartment,
  localizedText(scheme.shortDescription, language),
  localizedText(scheme.description, language),
  scheme.category,
  scheme.youtubeSearchQuery,
  ...(scheme.agricultureActivities || []),
  ...(scheme.benefits || []),
  ...(scheme.eligibility || []),
  ...(scheme.requiredDocuments || []),
  ...(scheme.applicationProcess || [])
].join(' ').toLocaleLowerCase();

function SchemeCard({ scheme, language, t }) {
  const title = scheme.name || localizedText(scheme.title, language);
  const description = localizedText(scheme.shortDescription || scheme.description, language);
  const detailsPath = `/government-schemes/${encodeURIComponent(scheme.id)}`;

  return (
    <article className="card h-100 border-0 shadow-sm rounded-4 scheme-card">
      <div className="card-body p-4 d-flex flex-column">
        <div className="d-flex flex-wrap justify-content-between gap-2 mb-3">
          <span className="badge bg-success-subtle text-success rounded-pill px-3 py-2">{t(`schemes.categories.${categories.find((item) => item.value === scheme.category)?.key || 'agriculture'}`)}</span>
          <span className="badge bg-light text-dark border rounded-pill px-3 py-2">
            {scheme.governmentLevel === 'Maharashtra' ? t('schemes.maharashtraGovernment') : t('schemes.centralGovernment')}
          </span>
        </div>
        <span className="small text-uppercase fw-bold text-success mb-1">{scheme.governmentLevel}</span>
        <h2 className="h5 fw-bold text-dark">{title}</h2>
        <p className="small text-muted">{scheme.ministryDepartment}</p>
        <p className="text-secondary">{description}</p>

        <div className="mb-3">
            <h3 className="small fw-bold">{t('schemes.keyBenefits')}</h3>
            {scheme.benefits?.length ? <ul className="small text-secondary ps-3 mb-0">
              {scheme.benefits.slice(0, 2).map((benefit) => <li key={benefit}>{benefit}</li>)}
            </ul> : <p className="small text-secondary mb-0">{t('schemes.detailNotPublished')}</p>}
        </div>
        {scheme.eligibility?.length > 0 && (
          <p className="small text-secondary mb-4">
            <strong>{t('schemes.eligibility')}: </strong>{scheme.eligibility[0]}
          </p>
        )}

        <div className="mt-auto d-grid gap-2">
          <Link to={detailsPath} className="btn btn-agri-primary rounded-pill d-flex align-items-center justify-content-center gap-2">
            {t('schemes.viewDetails')} <ArrowRight size={16} aria-hidden="true" />
          </Link>
          {scheme.officialWebsite && (
            <a href={scheme.officialWebsite} target="_blank" rel="noopener noreferrer" className="btn btn-outline-success rounded-pill">
              {t('schemes.checkOfficialWebsite')}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default function GovernmentSchemes() {
  const { t, i18n } = useTranslation();
  const language = i18n.language?.split('-')[0] || 'en';
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [videoQuery, setVideoQuery] = useState('government schemes for farmers India');

  const loadSchemes = () => {
    setLoading(true);
    setLoadFailed(false);
    getSchemes()
      .then(setSchemes)
      .catch(() => setLoadFailed(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadSchemes();
  }, []);

  const visibleSchemes = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return schemes.filter((scheme) => {
      const matchesCategory = activeCategory === 'All' || scheme.category === activeCategory;
      return matchesCategory && (!normalizedQuery || searchableText(scheme, language).includes(normalizedQuery));
    });
  }, [schemes, query, activeCategory, language]);

  const selectCategory = (category) => {
    setActiveCategory(category);
    setVideoQuery(category === 'All' ? 'government schemes for farmers India' : `${category} schemes for farmers India`);
  };

  return (
    <div className="min-vh-100 bg-light">
      <MainNavbar />
      <main className="container py-4 py-lg-5">
        <section className="scheme-hero rounded-5 p-4 p-md-5 mb-4 mb-lg-5">
          <div className="row align-items-center g-4">
            <div className="col-12 col-lg-8">
              <span className="badge bg-white text-success rounded-pill px-3 py-2 mb-3">{t('schemes.officialInformation')}</span>
              <h1 className="display-5 fw-bold text-dark mb-3">{t('schemes.title')}</h1>
              <p className="lead text-secondary mb-4">{t('schemes.subtitle')}</p>
              <label htmlFor="scheme-search" className="visually-hidden">{t('schemes.searchPlaceholder')}</label>
              <div className="input-group input-group-lg bg-white rounded-pill shadow-sm overflow-hidden">
                <span className="input-group-text bg-white border-0 ps-4"><Search className="text-success" aria-hidden="true" /></span>
                <input
                  id="scheme-search"
                  type="search"
                  className="form-control border-0 shadow-none"
                  placeholder={t('schemes.searchPlaceholder')}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
                {query && (
                  <button className="btn bg-white border-0 text-success px-3" type="button" onClick={() => setQuery('')} aria-label={t('schemes.clearSearch')}>
                    <X aria-hidden="true" />
                  </button>
                )}
              </div>
              <p className="small text-muted mt-2 mb-0">{t('schemes.searchHint')}</p>
            </div>
            <div className="col-12 col-lg-4 text-center" aria-label={t('schemes.farmerIllustrationAlt')} role="img">
              <div className="scheme-hero-illustration" aria-hidden="true">👩‍🌾🌱🌾</div>
              <div className="d-inline-flex align-items-center gap-2 bg-white rounded-pill px-3 py-2 shadow-sm text-success fw-semibold">
                <BookOpen size={18} aria-hidden="true" /> {t('schemes.farmerSupport')}
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="scheme-categories-title" className="mb-4 mb-lg-5">
          <div className="d-flex justify-content-between align-items-end gap-3 mb-3">
            <div>
              <h2 className="h3 fw-bold mb-1" id="scheme-categories-title">{t('schemes.browseCategories')}</h2>
              <p className="text-muted mb-0">{t('schemes.categoryHint')}</p>
            </div>
            <span className="badge bg-white border text-secondary rounded-pill px-3 py-2">{t('schemes.schemeCount', { count: visibleSchemes.length })}</span>
          </div>
          <div className="scheme-category-scroller">
            {categories.map(({ key, value, icon: Icon }) => (
              <button
                className={`scheme-category-button ${activeCategory === value ? 'active' : ''}`}
                type="button"
                key={value}
                aria-pressed={activeCategory === value}
                onClick={() => selectCategory(value)}
              >
                <Icon size={20} aria-hidden="true" />
                <span>{t(`schemes.categories.${key}`)}</span>
              </button>
            ))}
          </div>
        </section>

        <section aria-labelledby="scheme-results-title">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h2 className="h3 fw-bold mb-0" id="scheme-results-title">{t('schemes.availableSchemes')}</h2>
            {activeCategory !== 'All' && (
              <button className="btn btn-sm btn-outline-success rounded-pill" onClick={() => selectCategory('All')} type="button">
                {t('schemes.allSchemes')}
              </button>
            )}
          </div>

          {loading ? <SchemeSkeleton /> : loadFailed ? (
            <div className="alert alert-warning rounded-4 d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3" role="alert">
              <span>{t('schemes.loadError')}</span>
              <button type="button" className="btn btn-outline-success rounded-pill" onClick={loadSchemes}>{t('schemes.tryAgain')}</button>
            </div>
          ) : visibleSchemes.length ? (
            <div className="row g-4">
              {visibleSchemes.map((scheme) => (
                <div className="col-12 col-md-6 col-xl-4 col-xxl-3" key={scheme.schemeCode || scheme.id}>
                  <SchemeCard scheme={scheme} language={language} t={t} />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center bg-white border rounded-4 p-5">
              <Search className="text-success mb-3" size={32} aria-hidden="true" />
              <p className="fw-semibold text-secondary mb-2">{t('schemes.noResults')}</p>
              {query && <button className="btn btn-outline-success rounded-pill" onClick={() => setQuery('')} type="button">{t('schemes.clearSearch')}</button>}
            </div>
          )}
        </section>

            <SchemeVideoSection query={videoQuery} />
      </main>
    </div>
  );
}
