import { useEffect, useState } from 'react';
import { ArrowLeft, ExternalLink, FileText, Landmark, ListChecks, ShieldCheck } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import MainNavbar from '../components/MainNavbar';
import SchemeVideoSection from '../components/SchemeVideoSection';
import { getScheme } from '../services/schemeService';

const localizedText = (value, language) => {
  if (!value) return '';
  return typeof value === 'object' ? (value[language] || value.en || '') : value;
};

const categoryKeys = {
  'Financial Assistance': 'financialAssistance',
  'Crop Insurance': 'cropInsurance',
  Agriculture: 'agriculture',
  'Farm Mechanization': 'farmMechanization',
  Irrigation: 'irrigation',
  Horticulture: 'horticulture',
  'Loans & Credit': 'loansCredit',
  'Soil & Fertilizer': 'soilFertilizer',
  'Organic/Natural Farming': 'organicNaturalFarming',
  'Farmer Welfare': 'farmerWelfare',
  'SC/ST Farmer Schemes': 'scStFarmerSchemes',
  'Sustainable Agriculture': 'sustainableAgriculture'
};

function InformationList({ title, values, icon: Icon }) {
  const { t } = useTranslation();
  return (
    <section className="card border-0 shadow-sm rounded-4 mb-3">
      <div className="card-body p-4">
        <h2 className="h5 fw-bold d-flex align-items-center gap-2 mb-3">
          <Icon size={19} className="text-success" aria-hidden="true" /> {title}
        </h2>
        {values?.length ? (
          <ul className="mb-0 ps-3 text-secondary">
            {values.map((value) => <li className="mb-2" key={value}>{value}</li>)}
          </ul>
        ) : <p className="mb-0 text-muted">{t('schemes.detailNotPublished')}</p>}
      </div>
    </section>
  );
}

export default function SchemeDetails() {
  const { schemeId } = useParams();
  const { t, i18n } = useTranslation();
  const language = i18n.language?.split('-')[0] || 'en';
  const [scheme, setScheme] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setFailed(false);
    getScheme(schemeId)
      .then((result) => {
        if (active) setScheme(result);
      })
      .catch(() => {
        if (active) {
          setScheme(null);
          setFailed(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [schemeId]);

  const title = scheme?.name || localizedText(scheme?.title, language);
  const description = localizedText(scheme?.description || scheme?.shortDescription, language);

  return (
    <div className="min-vh-100 bg-light">
      <MainNavbar />
      <main className="container py-4 py-lg-5">
        <Link to="/government-schemes" className="btn btn-outline-success rounded-pill mb-4">
          <ArrowLeft size={16} className="me-1" aria-hidden="true" /> {t('schemes.backToSchemes')}
        </Link>

        {loading ? (
          <div className="card border-0 shadow-sm rounded-4 p-5 text-center" role="status">{t('schemes.loading')}</div>
        ) : failed ? (
          <div className="alert alert-warning rounded-4" role="alert">{t('schemes.loadError')}</div>
        ) : scheme ? (
          <>
            <section className="scheme-detail-hero rounded-5 p-4 p-md-5 mb-4">
              <div className="d-flex flex-wrap gap-2 mb-3">
                <span className="badge bg-white text-success rounded-pill px-3 py-2">
                  {t(`schemes.categories.${categoryKeys[scheme.category] || 'agriculture'}`)}
                </span>
                <span className="badge bg-white text-dark rounded-pill px-3 py-2">
                  {scheme.governmentLevel === 'Maharashtra' ? t('schemes.maharashtraGovernment') : t('schemes.centralGovernment')}
                </span>
              </div>
              {scheme.fullName && scheme.fullName !== title && <p className="text-success fw-semibold small mb-2">{scheme.fullName}</p>}
              <h1 className="display-6 fw-bold mb-3">{title}</h1>
              <p className="lead text-secondary mb-3">{description}</p>
              <p className="mb-0 d-flex align-items-center gap-2 text-secondary"><Landmark size={18} aria-hidden="true" /> {scheme.ministryDepartment}</p>
              <p className="small text-secondary mt-2 mb-0">{t('schemes.lastVerified')}: {scheme.lastVerified}</p>
              <div className="d-flex flex-wrap gap-2 mt-4">
                {scheme.applicationUrl ? (
                  <a href={scheme.applicationUrl} target="_blank" rel="noopener noreferrer" className="btn btn-success rounded-pill px-4 py-2">
                    {t('schemes.applyNow')} <ExternalLink size={16} className="ms-1" aria-hidden="true" />
                  </a>
                ) : (
                  <button type="button" className="btn btn-success rounded-pill px-4 py-2" disabled title={t('schemes.applicationLinkUnverified')}>
                    {t('schemes.applyNow')}
                  </button>
                )}
                {scheme.officialWebsite && (
                  <a href={scheme.officialWebsite} target="_blank" rel="noopener noreferrer" className="btn btn-outline-success rounded-pill px-4 py-2">
                    {t('schemes.checkOfficialWebsite')} <ExternalLink size={16} className="ms-1" aria-hidden="true" />
                  </a>
                )}
              </div>
            </section>

            <div className="row g-3">
              <div className="col-12 col-lg-8">
                <section className="card border-0 shadow-sm rounded-4 mb-3">
                  <div className="card-body p-4">
                    <h2 className="h5 fw-bold">{t('schemes.overview')}</h2>
                    <p className="text-secondary mb-0">{description}</p>
                  </div>
                </section>
                <InformationList title={t('schemes.benefits')} values={scheme.benefits} icon={Landmark} />
                <InformationList title={t('schemes.eligibility')} values={scheme.eligibility} icon={ShieldCheck} />
                <InformationList title={t('schemes.requiredDocuments')} values={scheme.requiredDocuments} icon={FileText} />
                <InformationList title={t('schemes.applicationProcess')} values={scheme.applicationProcess} icon={ListChecks} />
              </div>

              <aside className="col-12 col-lg-4">
                <div className="card border-0 shadow-sm rounded-4 mb-3">
                  <div className="card-body p-4">
                    <h2 className="h5 fw-bold">{t('schemes.officialInfo')}</h2>
                    {scheme.officialWebsite && (
                      <p><a href={scheme.officialWebsite} target="_blank" rel="noopener noreferrer">{t('schemes.checkOfficialWebsite')} <ExternalLink size={14} aria-hidden="true" /></a></p>
                    )}
                    {scheme.officialSource && (
                      <p className="small mb-0"><strong>{t('schemes.officialSource')}: </strong>
                        <a href={scheme.officialSource} target="_blank" rel="noopener noreferrer">{scheme.officialSource}</a>
                      </p>
                    )}
                  </div>
                </div>
                <div className="alert alert-success rounded-4 small">
                  {t('schemes.guidelineDisclaimer')}
                </div>
              </aside>
            </div>

            <SchemeVideoSection schemeId={scheme.id} query={scheme.youtubeSearchQuery || title} />
          </>
        ) : (
          <div className="card border-0 shadow-sm rounded-4 p-5 text-center">
            <h1 className="h4">{t('schemes.notFound')}</h1>
            <Link to="/government-schemes" className="btn btn-success rounded-pill align-self-center">{t('schemes.backToSchemes')}</Link>
          </div>
        )}
      </main>
    </div>
  );
}
