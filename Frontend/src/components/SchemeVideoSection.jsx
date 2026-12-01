import { useEffect, useState } from 'react';
import { ExternalLink, PlayCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getSchemeVideos } from '../services/schemeService';

export default function SchemeVideoSection({ query, schemeId }) {
  const { t } = useTranslation();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setFailed(false);
    setVideos([]);

    getSchemeVideos({ query, schemeId })
      .then((results) => {
        if (active) setVideos(results);
      })
      .catch(() => {
        if (active) setFailed(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [query, schemeId]);

  return (
    <section className="mt-5" aria-labelledby="scheme-videos-title">
      <div className="d-flex align-items-center gap-2 mb-3">
        <PlayCircle className="text-success" aria-hidden="true" />
        <h2 id="scheme-videos-title" className="h3 fw-bold mb-0">{t('schemes.videosTitle')}</h2>
      </div>
      {loading ? (
        <p className="text-muted" role="status">{t('schemes.videosLoading')}</p>
      ) : failed || videos.length === 0 ? (
        <p className="alert alert-light border rounded-4 text-muted mb-0" role="status">
          {t('schemes.videosUnavailable')}
        </p>
      ) : (
        <div className="row g-3">
          {videos.map((video) => (
            <div className="col-12 col-md-6 col-lg-4" key={video.videoId}>
              <article className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden">
                <img
                  src={video.thumbnail}
                  alt={t('schemes.videoThumbnailAlt', { title: video.title })}
                  className="w-100"
                  loading="lazy"
                  style={{ aspectRatio: '16 / 9', objectFit: 'cover' }}
                />
                <div className="card-body d-flex flex-column">
                  <span className="badge bg-success-subtle text-success align-self-start mb-2">{video.scheme || video.category || query}</span>
                  <h3 className="h6 fw-bold">{video.title}</h3>
                  <p className="text-muted small flex-grow-1">{video.description}</p>
                  <a className="btn btn-outline-success rounded-pill align-self-start" href={video.watchUrl} target="_blank" rel="noopener noreferrer">
                    {t('schemes.watchVideo')} <ExternalLink size={15} className="ms-1" aria-hidden="true" />
                  </a>
                </div>
              </article>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
