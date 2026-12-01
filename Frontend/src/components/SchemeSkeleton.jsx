import { useTranslation } from 'react-i18next';

export default function SchemeSkeleton({ count = 6 }) {
  const { t } = useTranslation();
  return (
    <>
      <p className="text-muted" role="status">{t('schemes.loading')}</p>
      <div className="row g-4" aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
          <div className="col-12 col-md-6 col-xl-4 col-xxl-3" key={index}>
            <div className="card border-0 shadow-sm rounded-4 h-100 p-4 placeholder-glow">
              <span className="placeholder col-4 rounded-pill mb-3" />
              <span className="placeholder col-9 mb-2" />
              <span className="placeholder col-7 mb-4" />
              <span className="placeholder col-12 mb-2" />
              <span className="placeholder col-10 mb-4" />
              <span className="placeholder col-6 rounded-pill mt-auto" />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
