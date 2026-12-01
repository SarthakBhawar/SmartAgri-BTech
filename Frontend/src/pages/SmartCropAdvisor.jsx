import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Activity, AlertTriangle, CalendarDays, CheckCircle2, CloudRain, Droplets, MapPin, MessageSquareText, Save, Search, Sprout, Thermometer, Wind } from 'lucide-react';
import api from '../services/api';

const emptyProfile = {
  location: '',
  district: '',
  state: '',
  landSize: '',
  landUnit: 'acre',
  selectedCrop: '',
  cropVariety: '',
  growthStage: '',
  season: '',
  soilType: '',
  irrigationAvailability: '',
  previousCrop: '',
};
const crops = ['Soybean', 'Cotton', 'Maize', 'Pigeonpea', 'Chickpea', 'Wheat', 'Sorghum (Jowar)'];
const growthStages = ['Seedling', 'Vegetative', 'Flowering', 'Fruiting/Pod Formation', 'Maturity', 'Harvest'];
const seasons = ['Kharif', 'Rabi', 'Zaid'];
const soilTypes = ['Black Soil', 'Alluvial Soil', 'Red / Loamy Soil', 'Sandy Soil', 'Other'];

const getLocationLabel = (profile) => profile.location || [profile.district, profile.state].filter(Boolean).join(', ');
const toNumberOrUndefined = (value) => value === '' || value === null || value === undefined ? undefined : Number(value);
const readNumber = (value) => value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value)) ? Number(value) : undefined;
const buildAdvisorInput = (profile, weather) => ({
  soilType: profile.soilType,
  season: profile.season,
  irrigationAvailability: profile.irrigationAvailability,
  selectedCrop: profile.selectedCrop,
  growthStage: profile.growthStage,
  location: profile.location,
  state: profile.state,
  weather: weather || { dataAvailable: false }
});
const matchesSavedProfile = (profile, savedInput) => {
  const currentInput = buildAdvisorInput(profile, null);
  return !savedInput?.soil && ['soilType', 'season', 'irrigationAvailability', 'selectedCrop', 'growthStage', 'location', 'state']
    .every((field) => (currentInput[field] || '') === (savedInput?.[field] || ''));
};
const normalizeWeather = (data) => ({
  temperatureC: readNumber(data?.main?.temp),
  humidityPercent: readNumber(data?.main?.humidity),
  rainfallMm: readNumber(data?.rain?.['1h'] ?? data?.rain?.['3h']),
  windMetersPerSecond: readNumber(data?.wind?.speed),
  condition: data?.weather?.[0]?.description || '',
  rainProbabilityPercent: undefined,
  dataAvailable: Boolean(data?.main && data?.weather?.[0])
});

function FormField({ label, children }) {
  return <div className="col-12 col-md-6 col-xl-4"><label className="form-label fw-semibold">{label}{children}</label></div>;
}

function ValueInput({ value, onChange, type = 'text', ...props }) {
  return <input className="form-control mt-1" value={value ?? ''} onChange={(event) => onChange(event.target.value)} type={type} {...props} />;
}

export default function SmartCropAdvisor() {
  const { t, i18n } = useTranslation();
  const [profile, setProfile] = useState(emptyProfile);
  const [weather, setWeather] = useState(null);
  const [weatherError, setWeatherError] = useState('');
  const [marketPrices, setMarketPrices] = useState([]);
  const [marketStatus, setMarketStatus] = useState('idle');
  const [recommendation, setRecommendation] = useState(null);
  const [adviceGeneratedAt, setAdviceGeneratedAt] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [advising, setAdvising] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [aiInput, setAiInput] = useState('');
  const [aiChats, setAiChats] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [schemeOptions, setSchemeOptions] = useState([]);
  const [sessionId, setSessionId] = useState('smart-crop-advisor');

  const locationLabel = getLocationLabel(profile);
  const fetchWeather = useCallback(async (location) => {
    if (!location) {
      setWeather(null);
      setWeatherError('');
      return null;
    }
    setWeatherError('');
    try {
      const response = await api.get('/weather', { params: { city: location } });
      const current = normalizeWeather(response.data);
      setWeather(current);
      return current;
    } catch {
      setWeather(null);
      setWeatherError(t('smartAdvisor.weatherUnavailable'));
      return null;
    }
  }, [t]);

  const fetchMarketPrices = async (farmerProfile) => {
    if (!farmerProfile.state || !farmerProfile.district) {
      setMarketPrices([]);
      setMarketStatus('missing-location');
      return;
    }
    setMarketStatus('loading');
    try {
      const response = await api.get('/mandi-prices', {
        params: { state: farmerProfile.state, district: farmerProfile.district }
      });
      setMarketPrices(response.data?.data || []);
      setMarketStatus('available');
    } catch {
      setMarketPrices([]);
      setMarketStatus('unavailable');
    }
  };

  const fetchAiSchemes = useCallback(async () => {
    try {
      const response = await api.get('/schemes', { params: { limit: 3 } });
      setSchemeOptions(response.data?.schemes || []);
    } catch {
      setSchemeOptions([]);
    }
  }, []);

  const quickPrompts = [
    'What should I do for my crop today?',
    'Is rain expected for my area?',
    'Which mandi prices matter for my crop?',
    'Are there any schemes useful for my farm?'
  ];

  const submitAiQuestion = async (promptText = '') => {
    const trimmed = (promptText || aiInput || '').trim();
    if (!trimmed || aiLoading) return;

    const userMessage = { role: 'user', text: trimmed };
    setAiChats((current) => [...current, userMessage]);
    setAiInput('');
    setAiError('');
    setAiLoading(true);

    try {
      const payload = {
        message: trimmed,
        sessionId,
        weather,
        marketPrices: marketPrices.slice(0, 5),
        schemes: schemeOptions.slice(0, 3),
        diseaseSummary: recommendation?.diseaseSummary || null
      };

      const response = await api.post('/ai/farmer-assistant', payload);
      const assistantReply = response.data?.reply || 'I could not generate a response right now.';
      setAiChats((current) => [...current, { role: 'assistant', text: assistantReply }]);
    } catch (submitError) {
      const serverMessage = submitError.response?.data?.message || 'The assistant could not answer right now.';
      setAiError(serverMessage);
      setAiChats((current) => [...current, { role: 'assistant', text: `I’m unable to answer that right now. ${serverMessage}` }]);
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    api.get('/auth/me')
      .then(async ({ data }) => {
        if (!active) return;
        const existing = { ...emptyProfile, ...data };
        setProfile(existing);
        const location = getLocationLabel(existing);
        const currentWeather = await fetchWeather(location);
        await fetchMarketPrices(existing);
        await fetchAiSchemes();
        try {
          const latest = await api.get('/advisor/latest');
          const history = latest.data?.history;
          if (active && history && matchesSavedProfile(existing, history.input)) {
            setRecommendation(history.advice);
            setAdviceGeneratedAt(history.generatedAt);
          } else if (active && existing.selectedCrop) {
            await requestAdvice(existing, currentWeather);
          }
        } catch {
          if (active && existing.selectedCrop) {
            setError(t('smartAdvisor.savedAdviceLoadError'));
            await requestAdvice(existing, currentWeather);
          }
        }
      })
      .catch(() => {
        if (active) setError(t('smartAdvisor.profileLoadError'));
      })
      .finally(() => {
        if (active) setProfileLoading(false);
      });
    return () => { active = false; };
  // requestAdvice is invoked only after profile hydration; keeping this effect one-shot avoids permission or fetch loops.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchWeather, t]);

  const patchProfile = (key, value) => setProfile((current) => ({ ...current, [key]: value }));
  const requestAdvice = async (selectedProfile = profile, currentWeather = weather) => {
    setAdvising(true);
    setError('');
    try {
      const response = await api.post('/advisor/recommend', buildAdvisorInput(selectedProfile, currentWeather));
      setRecommendation(response.data);
      setAdviceGeneratedAt(response.data.generatedAt);
    } catch {
      setError(t('smartAdvisor.adviceError'));
    } finally {
      setAdvising(false);
    }
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const payload = {
        ...profile,
        landSize: toNumberOrUndefined(profile.landSize),
      };
      const response = await api.put('/auth/profile', payload);
      setProfile({ ...emptyProfile, ...response.data.profile });
      setMessage(t('smartAdvisor.saved'));
      const currentWeather = await fetchWeather(getLocationLabel(response.data.profile));
      await fetchMarketPrices(response.data.profile);
      await requestAdvice(response.data.profile, currentWeather);
    } catch (saveError) {
      setError(saveError.response?.data?.message || t('smartAdvisor.saveError'));
    } finally {
      setSaving(false);
    }
  };

  const refreshAdvice = async (event) => {
    event.preventDefault();
    const currentWeather = await fetchWeather(locationLabel);
    await requestAdvice(profile, currentWeather);
  };

  const weatherAdvisories = recommendation?.weatherAdvisories || [];
  const stageCalendar = recommendation?.growthCalendar;
  const currentStageIndex = useMemo(() => {
    if (!stageCalendar?.stages || !profile.growthStage) return -1;
    const stage = profile.growthStage.toLowerCase();
    const stageAliases = stage.split('/').map((value) => value.trim());
    return stageCalendar.stages.findIndex((item) => stageAliases.some((alias) => item.toLowerCase().includes(alias) || alias.includes(item.toLowerCase())));
  }, [stageCalendar, profile.growthStage]);

  return (
    <div className="smart-advisor">
      <section className="rounded-4 p-4 p-lg-5 mb-4 text-white" style={{ background: 'linear-gradient(120deg, #075d43, #14936a)' }}>
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
          <div>
            <span className="badge bg-white text-success rounded-pill mb-3">{t('smartAdvisor.badge')}</span>
            <h1 className="h2 fw-bold mb-2">{t('smartAdvisor.title')}</h1>
            <p className="mb-0 opacity-90">{t('smartAdvisor.subtitle')}</p>
          </div>
          {locationLabel && <span className="badge bg-white bg-opacity-25 text-white rounded-pill px-3 py-2"><MapPin size={15} className="me-1" />{locationLabel}</span>}
        </div>
      </section>

      {error && <div className="alert alert-warning" role="alert">{error}</div>}
      {message && <div className="alert alert-success" role="status">{message}</div>}

      <section className="card border-0 shadow-sm rounded-4 mb-4">
        <div className="card-body p-4">
          <h2 className="h4 fw-bold mb-1"><Sprout className="text-success me-2" size={21} />{t('smartAdvisor.profileTitle')}</h2>
          <p className="text-secondary">{t('smartAdvisor.profileHelp')}</p>
          {profileLoading ? <p role="status">{t('smartAdvisor.loadingProfile')}</p> : (
            <form onSubmit={saveProfile}>
              <div className="row g-3">
                <FormField label={t('smartAdvisor.location')}><ValueInput value={profile.location} onChange={(value) => patchProfile('location', value)} placeholder={t('smartAdvisor.locationPlaceholder')} /></FormField>
                <FormField label={t('smartAdvisor.district')}><ValueInput value={profile.district} onChange={(value) => patchProfile('district', value)} /></FormField>
                <FormField label={t('smartAdvisor.state')}><ValueInput value={profile.state} onChange={(value) => patchProfile('state', value)} /></FormField>
                <FormField label={t('smartAdvisor.farmSize')}><div className="input-group mt-1"><input className="form-control" type="number" min="0" step="any" value={profile.landSize ?? ''} onChange={(event) => patchProfile('landSize', event.target.value)} /><select className="form-select" value={profile.landUnit || 'acre'} onChange={(event) => patchProfile('landUnit', event.target.value)}><option value="acre">{t('smartAdvisor.acres')}</option><option value="hectare">{t('smartAdvisor.hectares')}</option></select></div></FormField>
                <FormField label={t('smartAdvisor.selectedCrop')}><select className="form-select mt-1" value={profile.selectedCrop || ''} onChange={(event) => patchProfile('selectedCrop', event.target.value)}><option value="">{t('smartAdvisor.choose')}</option>{crops.map((crop) => <option key={crop} value={crop}>{t(`smartAdvisor.cropNames.${crop}`)}</option>)}</select></FormField>
                <FormField label={t('smartAdvisor.cropVariety')}><ValueInput value={profile.cropVariety} onChange={(value) => patchProfile('cropVariety', value)} /></FormField>
                <FormField label={t('smartAdvisor.growthStage')}><select className="form-select mt-1" value={profile.growthStage || ''} onChange={(event) => patchProfile('growthStage', event.target.value)}><option value="">{t('smartAdvisor.choose')}</option>{growthStages.map((stage) => <option key={stage} value={stage}>{t(`smartAdvisor.stages.${stage}`)}</option>)}</select></FormField>
                <FormField label={t('smartAdvisor.season')}><select className="form-select mt-1" value={profile.season || ''} onChange={(event) => patchProfile('season', event.target.value)}><option value="">{t('smartAdvisor.choose')}</option>{seasons.map((season) => <option key={season} value={season}>{t(`smartAdvisor.seasons.${season}`)}</option>)}</select></FormField>
                <FormField label={t('smartAdvisor.soilType')}><select className="form-select mt-1" value={profile.soilType || ''} onChange={(event) => patchProfile('soilType', event.target.value)}><option value="">{t('smartAdvisor.choose')}</option>{soilTypes.map((soil) => <option key={soil} value={soil}>{t(`smartAdvisor.soils.${soil}`)}</option>)}</select></FormField>
                <FormField label={t('smartAdvisor.irrigation')}><select className="form-select mt-1" value={profile.irrigationAvailability || ''} onChange={(event) => patchProfile('irrigationAvailability', event.target.value)}><option value="">{t('smartAdvisor.choose')}</option><option value="Available">{t('smartAdvisor.available')}</option><option value="Limited">{t('smartAdvisor.limited')}</option><option value="Rainfed">{t('smartAdvisor.rainfed')}</option></select></FormField>
                <FormField label={t('smartAdvisor.previousCrop')}><ValueInput value={profile.previousCrop} onChange={(value) => patchProfile('previousCrop', value)} /></FormField>
              </div>

              <div className="d-flex flex-wrap gap-2 mt-4">
                <button type="submit" className="btn btn-success rounded-pill px-4" disabled={saving || profileLoading}><Save size={16} className="me-1" />{saving ? t('smartAdvisor.saving') : t('smartAdvisor.saveProfile')}</button>
                <button type="button" className="btn btn-outline-success rounded-pill px-4" onClick={refreshAdvice} disabled={advising || profileLoading}><Search size={16} className="me-1" />{advising ? t('smartAdvisor.generating') : t('smartAdvisor.getAdvice')}</button>
              </div>
            </form>
          )}
        </div>
      </section>

      <section id="weather" className="card border-0 shadow-sm rounded-4 mb-4">
        <div className="card-body p-4">
          <h2 className="h4 fw-bold mb-3"><CloudRain className="text-primary me-2" size={22} />{t('smartAdvisor.weatherTitle')}</h2>
          {weatherError ? <p className="alert alert-light border mb-0">{weatherError}</p> : weather?.dataAvailable ? (
            <>
              <p className="text-secondary">{t('smartAdvisor.currentConditionsFor')} <strong>{locationLabel}</strong></p>
              <div className="row g-3">
                {[
                  [Thermometer, t('smartAdvisor.temperature'), weather.temperatureC === undefined ? t('smartAdvisor.notProvided') : `${weather.temperatureC} °C`],
                  [Droplets, t('smartAdvisor.humidity'), weather.humidityPercent === undefined ? t('smartAdvisor.notProvided') : `${weather.humidityPercent}%`],
                  [CloudRain, t('smartAdvisor.rainProbability'), weather.rainProbabilityPercent === undefined ? t('smartAdvisor.notProvided') : `${weather.rainProbabilityPercent}%`],
                  [CloudRain, t('smartAdvisor.rainfall'), weather.rainfallMm === undefined ? t('smartAdvisor.notProvided') : `${weather.rainfallMm} mm`],
                  [Wind, t('smartAdvisor.wind'), weather.windMetersPerSecond === undefined ? t('smartAdvisor.notProvided') : `${weather.windMetersPerSecond} m/s`],
                  [Activity, t('smartAdvisor.condition'), weather.condition || t('smartAdvisor.notProvided')]
                ].map(([Icon, label, value]) => <div className="col-6 col-md-4 col-xl-2" key={label}><div className="h-100 rounded-3 bg-light p-3"><Icon size={18} className="text-success me-2" /><span className="small text-secondary">{label}</span><strong className="d-block mt-2">{value}</strong></div></div>)}
              </div>
            </>
          ) : <p className="text-secondary mb-0">{locationLabel ? t('smartAdvisor.weatherLoadingOrUnavailable') : t('smartAdvisor.addLocationForWeather')}</p>}
          <div className="mt-3">
            <h3 className="h6 fw-bold">{t('smartAdvisor.weatherAdvisory')}</h3>
            {weatherAdvisories.length ? <ul className="mb-0">{weatherAdvisories.map((item) => <li key={item}>{t(`smartAdvisor.weatherAdvisories.${item}`)}</li>)}</ul> : <p className="small text-secondary mb-0">{t('smartAdvisor.noWeatherAlert')}</p>}
          </div>
        </div>
      </section>

      <section className="card border-0 shadow-sm rounded-4 mb-4">
        <div className="card-body p-4">
          <h2 className="h4 fw-bold mb-3"><Activity className="text-warning me-2" size={22} />{t('smartAdvisor.marketTitle')}</h2>
          {marketStatus === 'loading' ? <p role="status">{t('smartAdvisor.marketLoading')}</p>
            : marketStatus === 'unavailable' ? <p className="text-secondary mb-0">{t('smartAdvisor.marketUnavailable')}</p>
              : marketStatus === 'missing-location' ? <p className="text-secondary mb-0">{t('smartAdvisor.marketNeedsDistrict')}</p>
                : marketPrices.length ? (
                  <>
                    <p className="small text-secondary">{t('smartAdvisor.marketNote')}</p>
                    <div className="row g-2">{marketPrices.slice(0, 6).map((item, index) => <div className="col-12 col-md-6 col-xl-4" key={`${item.commodity}-${item.market}-${item.date}-${index}`}>
                      <div className="border rounded-3 p-3 h-100">
                        <strong>{item.commodity || item.crop}</strong>
                        <span className="d-block text-success fw-bold">₹{Number(item.modalPrice).toLocaleString('en-IN')} {item.unit || 'per quintal'}</span>
                        <span className="small text-secondary">{item.market || item.mandi} · {item.date || item.arrival_date}</span>
                      </div>
                    </div>)}</div>
                  </>
                ) : <p className="text-secondary mb-0">{t('smartAdvisor.marketEmpty')}</p>}
        </div>
      </section>


      <section className="card border-0 shadow-sm rounded-4 mb-4">
        <div className="card-body p-4">
          <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
            <h2 className="h4 fw-bold mb-0"><MessageSquareText className="text-success me-2" size={22} />Farmer Assistant</h2>
            <span className="badge bg-success-subtle text-success">AI</span>
          </div>

          <div className="border rounded-4 bg-light p-3 mb-3" style={{ minHeight: '220px' }}>
            {aiChats.length === 0 ? (
              <p className="text-secondary mb-0">Ask about your crop, weather, mandi prices, or scheme support.</p>
            ) : (
              <div className="d-flex flex-column gap-2">
                {aiChats.map((chat, index) => (
                  <div className={`d-flex ${chat.role === 'user' ? 'justify-content-end' : 'justify-content-start'}`} key={`${chat.role}-${index}`}>
                    <div className={`rounded-3 p-3 ${chat.role === 'user' ? 'bg-success text-white' : 'bg-white border'}`} style={{ maxWidth: '80%' }}>
                      {chat.text}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {aiLoading && <div className="text-secondary small mt-3">Thinking...</div>}
          </div>

          {aiError && <div className="alert alert-warning mb-3" role="alert">{aiError}</div>}

          <div className="d-flex flex-wrap gap-2 mb-3">
            {['What should I do for my crop today?', 'Is rain expected for my area?', 'Which mandi prices matter for my crop?', 'Are there any schemes useful for my farm?'].map((prompt) => (
              <button type="button" className="btn btn-sm btn-outline-success rounded-pill" key={prompt} onClick={() => submitAiQuestion(prompt)} disabled={aiLoading}>
                {prompt}
              </button>
            ))}
          </div>

          <div className="input-group">
            <input
              type="text"
              className="form-control"
              value={aiInput}
              onChange={(event) => setAiInput(event.target.value)}
              onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); submitAiQuestion(); } }}
              placeholder="Ask a farm question..."
              aria-label="Ask the smart crop assistant"
            />
            <button type="button" className="btn btn-success" onClick={() => submitAiQuestion()} disabled={aiLoading}>
              {aiLoading ? 'Working...' : 'Ask'}
            </button>
          </div>
        </div>
      </section>
      {recommendation && (
        <>
          <section className="card border-0 shadow-sm rounded-4 mb-4">
            <div className="card-body p-4">
              <h2 className="h4 fw-bold"><Sprout className="text-success me-2" size={22} />{t('smartAdvisor.recommendationTitle')}</h2>
              <p className="small text-secondary">{t('smartAdvisor.scoreDisclaimer')}</p>
              {adviceGeneratedAt && <p className="small text-secondary">{t('smartAdvisor.savedAdviceAt', { date: new Date(adviceGeneratedAt).toLocaleString(i18n.resolvedLanguage || i18n.language) })}</p>}
              <div className="row g-3">
                {recommendation.recommendations.length === 0 ? <p className="text-secondary">{t('smartAdvisor.needMoreInputs')}</p> : recommendation.recommendations.map((crop, index) => <div className="col-12 col-md-4" key={crop.name}>
                  <article className="border rounded-4 p-3 h-100">
                    <div className="d-flex justify-content-between gap-2"><h3 className="h5 fw-bold">{['🥇', '🥈', '🥉'][index]} {t(`smartAdvisor.cropNames.${crop.name}`, { defaultValue: crop.name })}</h3><span className="badge bg-success-subtle text-success align-self-start">{t('smartAdvisor.suitabilityScore')}: {crop.score}</span></div>
                    <ul className="small text-secondary ps-3 mb-0">{crop.reasons.map((reason, reasonIndex) => {
                      const values = {
                        ...reason.values,
                        ...(reason.values?.soilType ? { soilType: t(`smartAdvisor.soils.${reason.values.soilType}`, { defaultValue: reason.values.soilType }) } : {}),
                        ...(reason.values?.season ? { season: t(`smartAdvisor.seasons.${reason.values.season}`, { defaultValue: reason.values.season }) } : {})
                      };
                      return <li key={`${reason.code}-${reasonIndex}`}>{t(`smartAdvisor.adviceReasons.${reason.code}`, values)}</li>;
                    })}</ul>
                  </article>
                </div>)}
              </div>
            </div>
          </section>

          <section className="card border-0 shadow-sm rounded-4 mb-4">
            <div className="card-body p-4">
              <h2 className="h4 fw-bold"><Droplets className="text-primary me-2" size={22} />{t('smartAdvisor.irrigationTitle')}</h2>
              <div className="d-flex align-items-start gap-3">
                {recommendation.irrigation.status === 'urgent' ? <AlertTriangle className="text-danger flex-shrink-0" /> : recommendation.irrigation.status === 'not-required' ? <CheckCircle2 className="text-success flex-shrink-0" /> : <Droplets className="text-warning flex-shrink-0" />}
                <div><strong>{t(`smartAdvisor.irrigationStatus.${recommendation.irrigation.status}`)}</strong><p className="text-secondary mb-0">{t(`smartAdvisor.irrigationReasons.${recommendation.irrigation.reasonCode}`, recommendation.irrigation.values || {})}</p></div>
              </div>
              <p className="small text-secondary mt-2 mb-0">{t('smartAdvisor.irrigationSafety')}</p>
            </div>
          </section>

          <section className="card border-0 shadow-sm rounded-4 mb-4">
            <div className="card-body p-4">
              <h2 className="h4 fw-bold"><CalendarDays className="text-success me-2" size={22} />{t('smartAdvisor.calendarTitle')}</h2>
              {!profile.selectedCrop ? <p className="text-secondary">{t('smartAdvisor.chooseCropForCalendar')}</p> : (
                <>
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-4">
                    {stageCalendar.stages.map((stage, index) => <div className="d-flex align-items-center gap-2" key={stage}>
                      <span className={`badge rounded-pill p-2 ${index === currentStageIndex ? 'bg-success' : 'bg-light text-dark border'}`} aria-current={index === currentStageIndex ? 'step' : undefined}>{t(`smartAdvisor.calendarStages.${stage}`, { defaultValue: stage })}{index === currentStageIndex ? ` · ${t('smartAdvisor.currentStage')}` : ''}</span>
                      {index < stageCalendar.stages.length - 1 && <span className="text-secondary" aria-hidden="true">→</span>}
                    </div>)}
                  </div>
                  <div className="row g-3">
                    {Object.entries(stageCalendar.guidance).map(([key, value]) => <div className="col-12 col-md-6" key={key}><div className="border rounded-3 p-3 h-100"><strong className="text-capitalize">{t(`smartAdvisor.guidance.${key}`)}</strong><p className="small text-secondary mb-0 mt-1">{t(`smartAdvisor.stageGuidance.${value}`)}</p></div></div>)}
                  </div>
                </>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
