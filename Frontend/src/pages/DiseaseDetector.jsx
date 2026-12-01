import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, CheckCircle2, ExternalLink, ImagePlus, LoaderCircle, Pill, RotateCcw, Sprout, UploadCloud } from 'lucide-react';
import MainNavbar from '../components/MainNavbar';
import api from '../services/api';
import './DiseaseDetector.css';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const CONFIDENCE_FOR_MEDICINE_GUIDANCE = 60;

const productImageQueries = {
  'Tomato___Bacterial_spot': 'tomato bacterial spot copper fungicide India product bottle label',
  'Tomato___Early_blight': 'tomato early blight mancozeb fungicide India product bottle label',
  'Tomato___Late_blight': 'tomato late blight fungicide India product bottle label',
  'Tomato___Leaf_Mold': 'tomato leaf mold fungicide India product bottle label',
  'Tomato___Septoria_leaf_spot': 'tomato septoria leaf spot fungicide India product bottle label',
  'Tomato___Spider_mites Two-spotted_spider_mite': 'tomato spider mite miticide India product bottle label',
  'Tomato___Target_Spot': 'tomato target spot fungicide India product bottle label',
};

const marathiDiseaseNames = {
  'Tomato___Bacterial_spot': 'जीवाणूजन्य ठिपके',
  'Tomato___Early_blight': 'अर्ली ब्लाइट (लवकर येणारा करपा)',
  'Tomato___Late_blight': 'लेट ब्लाइट (उशिरा येणारा करपा)',
  'Tomato___Leaf_Mold': 'पानांवरील बुरशी',
  'Tomato___Septoria_leaf_spot': 'सेप्टोरिया पानांवरील ठिपके',
  'Tomato___Spider_mites Two-spotted_spider_mite': 'कोळी किडीचा प्रादुर्भाव',
  'Tomato___Target_Spot': 'लक्ष्याकार ठिपके',
  'Tomato___Tomato_Yellow_Leaf_Curl_Virus': 'टोमॅटो पिवळा पर्णगुच्छ विषाणू',
  'Tomato___Tomato_mosaic_virus': 'टोमॅटो मोझॅक विषाणू',
  'Tomato___healthy': 'निरोगी पान',
};

const marathiAlternativeNames = {
  'Bacterial spot': 'जीवाणूजन्य ठिपके',
  'Early blight': 'अर्ली ब्लाइट (लवकर येणारा करपा)',
  'Late blight': 'लेट ब्लाइट (उशिरा येणारा करपा)',
  'Leaf Mold': 'पानांवरील बुरशी',
  'Septoria leaf spot': 'सेप्टोरिया पानांवरील ठिपके',
  'Spider mites Two-spotted spider mite': 'कोळी किडीचा प्रादुर्भाव',
  'Target Spot': 'लक्ष्याकार ठिपके',
  'Tomato Yellow Leaf Curl Virus': 'टोमॅटो पिवळा पर्णगुच्छ विषाणू',
  'Tomato mosaic virus': 'टोमॅटो मोझॅक विषाणू',
  healthy: 'निरोगी पान',
};

const treatmentGuides = {
  'Tomato___Bacterial_spot': {
    actions: ['Remove badly affected leaves and crop debris; avoid handling plants while wet.', 'Use clean seed/transplants and avoid overhead watering to limit splash spread.'],
    medicine: 'Copper-based protectants may offer partial prevention on new growth, but they do not cure infected leaves and copper resistance can occur. Ask your local agriculture officer before use.',
  },
  'Tomato___Early_blight': {
    actions: ['Remove infected lower leaves and clear crop debris; rotate away from tomato and potato crops.', 'Water at the soil line and improve airflow around plants.'],
    medicine: 'For confirmed, spreading disease, ask about a tomato-registered protectant fungicide. Some guidelines list mancozeb or chlorothalonil; availability and approval vary by location.',
  },
  'Tomato___Late_blight': {
    actions: ['Act quickly: isolate/remove badly affected plants and avoid overhead irrigation.', 'Keep volunteer tomato and potato plants and nearby nightshade weeds under control.'],
    medicine: 'Late blight can spread rapidly. Contact your local agriculture officer or KVK promptly for a currently registered tomato product; suitable active ingredients depend on local approvals and resistance.',
  },
  'Tomato___Leaf_Mold': {
    actions: ['Increase spacing and ventilation; avoid wetting leaves and remove heavily infected foliage.', 'Water early in the day and keep the greenhouse or canopy as dry as practical.'],
    medicine: 'A spray may not be needed for limited infection. If it is spreading, confirm the diagnosis and ask for a fungicide registered for tomato leaf mold in your area.',
  },
  'Tomato___Septoria_leaf_spot': {
    actions: ['Remove infected lower leaves and plant debris; rotate crops and control volunteer tomatoes.', 'Use mulch and water at the base to reduce soil splash onto leaves.'],
    medicine: 'For confirmed, spreading disease, ask your local agriculture officer about a tomato-labeled protectant fungicide; some local guidelines list mancozeb or copper products.',
  },
  'Tomato___Spider_mites Two-spotted_spider_mite': {
    actions: ['Check leaf undersides for mites and fine webbing; rinse leaf undersides with water.', 'Remove weeds and avoid unnecessary broad-spectrum insecticides that can harm mite predators.'],
    medicine: 'This is a mite, not a fungal disease. If infestation is confirmed and damaging, ask for a miticide specifically labeled for tomato and follow local guidance.',
  },
  'Tomato___Target_Spot': {
    actions: ['Remove infected leaves and crop debris; avoid overhead watering and improve airflow.', 'Check nearby plants and monitor new growth for spreading spots.'],
    medicine: 'If confirmed and spreading, ask your local agriculture officer for a fungicide registered for target spot on tomato; do not substitute a product intended for another crop.',
  },
  'Tomato___Tomato_Yellow_Leaf_Curl_Virus': {
    actions: ['There is no cure for an infected plant; remove confirmed infected plants to limit spread.', 'Use healthy seedlings and locally recommended resistant varieties; monitor for whiteflies.'],
    medicine: 'No spray cures this virus. Whitefly management may reduce spread, but use an insecticide only if locally recommended and labeled for tomato; spraying will not heal infected plants.',
  },
  'Tomato___Tomato_mosaic_virus': {
    actions: ['There is no cure; remove confirmed infected plants and do not compost diseased material.', 'Disinfect tools and hands between plants; use certified virus-free seed and seedlings.'],
    medicine: 'No medicine or fungicide cures this virus. Focus on sanitation and preventing plant-to-plant transmission.',
  },
  'Tomato___healthy': {
    actions: ['No disease treatment is indicated by this result.', 'Keep monitoring leaves and water at the soil line; use clean tools and seedlings.'],
    medicine: 'No medicine is needed for a healthy result. Avoid preventive pesticide spraying unless a local expert identifies a specific risk.',
  },
};

const marathiTreatmentGuides = {
  'Tomato___Bacterial_spot': {
    actions: ['जास्त बाधित पाने आणि पिकांचे अवशेष काढा; पाने ओली असताना झाडांना हात लावू नका.', 'निरोगी बियाणे/रोपे वापरा आणि रोगाचा प्रसार कमी करण्यासाठी पानांवरून पाणी देणे टाळा.'],
    medicine: 'तांबे-आधारित प्रतिबंधक औषध नवीन पानांचे काही प्रमाणात संरक्षण करू शकते; मात्र बाधित पाने बरी होत नाहीत. वापरण्यापूर्वी स्थानिक कृषी अधिकाऱ्यांचा सल्ला घ्या.',
  },
  'Tomato___Early_blight': {
    actions: ['बाधित खालची पाने आणि पिकांचे अवशेष काढा; टोमॅटो व बटाट्यापासून पीक फेरपालट करा.', 'पानांऐवजी झाडाच्या बुंध्याशी पाणी द्या आणि हवा खेळती राहील असे अंतर ठेवा.'],
    medicine: 'रोगाची खात्री करून तो वाढत असल्यास, टोमॅटोवरील वापरासाठी नोंदणीकृत प्रतिबंधक बुरशीनाशकाबाबत स्थानिक कृषी अधिकाऱ्यांना विचारा. मंजुरी उत्पादन व प्रदेशानुसार बदलते.',
  },
  'Tomato___Late_blight': {
    actions: ['त्वरित उपाय करा: जास्त बाधित झाडे वेगळी करा/काढा आणि पानांवरून पाणी देणे टाळा.', 'स्वतः उगवलेली टोमॅटो-बटाट्याची झाडे आणि जवळची तणे काढून टाका.'],
    medicine: 'लेट ब्लाइट वेगाने पसरू शकतो. महाराष्ट्रात सध्या नोंदणीकृत टोमॅटो उत्पादनाबाबत त्वरित स्थानिक कृषी अधिकारी किंवा KVK शी संपर्क साधा.',
  },
  'Tomato___Leaf_Mold': {
    actions: ['झाडांमध्ये अंतर आणि हवा खेळती ठेवा; पानं ओली करू नका आणि जास्त बाधित पाने काढा.', 'सकाळी पाणी द्या आणि शक्यतो झाडांचा पाला कोरडा ठेवा.'],
    medicine: 'मर्यादित प्रादुर्भावात फवारणीची गरज नसू शकते. रोग पसरत असल्यास निदानाची खात्री करा आणि टोमॅटोवरील वापरासाठी नोंदणीकृत बुरशीनाशकाबाबत विचारा.',
  },
  'Tomato___Septoria_leaf_spot': {
    actions: ['बाधित खालची पाने व पिकांचे अवशेष काढा; पीक फेरपालट करा आणि स्वतः उगवलेली टोमॅटोची झाडे काढा.', 'मातीची उडणारी माती पानांवर लागू नये म्हणून आच्छादन वापरा आणि बुंध्याशी पाणी द्या.'],
    medicine: 'रोगाची खात्री करून तो पसरत असल्यास, टोमॅटोच्या लेबलवरील प्रतिबंधक बुरशीनाशकाबाबत स्थानिक कृषी अधिकाऱ्यांना विचारा.',
  },
  'Tomato___Spider_mites Two-spotted_spider_mite': {
    actions: ['पानांच्या खालच्या बाजूला कोळी आणि बारीक जाळे तपासा; पानांचा खालचा भाग पाण्याने धुवा.', 'तण काढा आणि उपयुक्त कीटकांना हानी करणारी व्यापक कीटकनाशके विनाकारण वापरू नका.'],
    medicine: 'ही बुरशी नसून कोळी कीड आहे. प्रादुर्भावाची खात्री होऊन नुकसान होत असल्यास, टोमॅटोवरील वापरासाठी लेबल असलेल्या कोळी-नाशकाबाबत विचारा.',
  },
  'Tomato___Target_Spot': {
    actions: ['बाधित पाने व पिकांचे अवशेष काढा; पानांवरून पाणी देणे टाळा आणि हवा खेळती ठेवा.', 'जवळची झाडे तपासा आणि नवीन पानांवर ठिपके वाढत आहेत का ते पाहा.'],
    medicine: 'रोगाची खात्री करून तो पसरत असल्यास, टोमॅटोवरील लक्ष्याकार ठिपक्यांसाठी नोंदणीकृत बुरशीनाशकाबाबत स्थानिक कृषी अधिकाऱ्यांना विचारा.',
  },
  'Tomato___Tomato_Yellow_Leaf_Curl_Virus': {
    actions: ['बाधित झाडावर उपचार नाही; प्रसार कमी करण्यासाठी खात्री झालेली बाधित झाडे काढा.', 'निरोगी रोपे आणि स्थानिक शिफारशीतील रोगप्रतिकारक वाण वापरा; पांढरी माशी तपासा.'],
    medicine: 'या विषाणूवर कोणतीही फवारणी उपचार करत नाही. पांढऱ्या माशीचे नियंत्रण प्रसार कमी करू शकते; मात्र फवारणीने बाधित झाड बरे होत नाही.',
  },
  'Tomato___Tomato_mosaic_virus': {
    actions: ['या विषाणूवर उपचार नाही; खात्री झालेली बाधित झाडे काढा आणि त्यांचा कंपोस्ट करू नका.', 'झाडांदरम्यान अवजारे आणि हात निर्जंतुक करा; प्रमाणित विषाणूमुक्त बियाणे व रोपे वापरा.'],
    medicine: 'या विषाणूवर कोणतेही औषध किंवा बुरशीनाशक उपचार करत नाही. स्वच्छता राखा आणि झाडांमधील प्रसार रोखा.',
  },
  'Tomato___healthy': {
    actions: ['या निष्कर्षानुसार रोगावरील उपचाराची गरज नाही.', 'पानांची नियमित तपासणी करा, बुंध्याशी पाणी द्या आणि स्वच्छ अवजारे व निरोगी रोपे वापरा.'],
    medicine: 'निरोगी निष्कर्षासाठी औषधाची गरज नाही. स्थानिक तज्ज्ञांनी विशिष्ट धोका सांगितल्याशिवाय प्रतिबंधक फवारणी करू नका.',
  },
};

const pageText = {
  en: {
    dashboard: 'Dashboard', plantHealth: 'Plant health', kicker: 'TOMATO LEAF ANALYSIS',
    title: <>Spot trouble<br /><em>before it spreads.</em></>,
    intro: 'Upload a clear photo of a tomato leaf. The trained model compares it with ten common tomato leaf conditions.',
    leafImage: 'Your leaf image', removeImage: 'Remove image', selectedLeaf: 'Selected tomato leaf',
    choosePhoto: 'Choose a leaf photo', fileTypes: 'JPG, PNG or WebP · up to 10 MB', browse: 'Browse images',
    analyze: 'Analyze image', analyzing: 'Analyzing leaf...', privacy: 'Your image is processed for this result and is not saved.',
    analysis: 'Analysis', modelResult: 'MODEL RESULT', likelyMatch: 'MOST LIKELY MATCH',
    confidence: 'Model confidence', otherMatches: 'Other matches', nextSteps: 'Suggested next steps',
    medicine: 'Spray / treatment guidance', lowConfidence: 'The model confidence is below 60%, so treatment guidance is hidden. Retake a clear leaf photo or ask an agriculture expert to confirm the problem before spraying.',
    productImages: 'Product bottle images', imageSearch: 'Search images for products related to this result', viewImages: 'View bottle images',
    safety: 'Search results are examples, not endorsements. Product registration and dose vary. Before spraying, confirm that the current CIBRC label includes tomato and this disease. Follow the label exactly for dose, protective equipment, re-entry time, and days before harvest. Do not mix products unless the label permits it.',
    labelLookup: 'Check official Indian pesticide uses and labels (CIBRC)',
    disclaimer: 'This is an AI screening result, not a definitive diagnosis. Confirm uncertain results with an agricultural expert.',
    emptyTitle: 'Your result will appear here', emptyText: 'Upload a photo and run the analysis to see the closest matches.',
    footer: 'TOMATO DISEASE MODEL', invalidImage: 'Choose a JPG, PNG, or WebP image.',
    largeImage: 'The image must be smaller than 10 MB.',
    predictionError: 'Prediction failed. Make sure the backend and ML environment are running.',
  },
  mr: {
    dashboard: 'डॅशबोर्ड', plantHealth: 'पीक आरोग्य', kicker: 'टोमॅटो पानांचे विश्लेषण',
    title: <>रोग लवकर ओळखा<br /><em>आणि प्रसार रोखा.</em></>,
    intro: 'टोमॅटोच्या पानाचा स्पष्ट फोटो अपलोड करा. मॉडेल फोटोची टोमॅटोच्या पानांवरील दहा सामान्य समस्यांशी तुलना करेल.',
    leafImage: 'पानाचा फोटो', removeImage: 'फोटो काढा', selectedLeaf: 'निवडलेले टोमॅटोचे पान',
    choosePhoto: 'पानाचा फोटो निवडा', fileTypes: 'JPG, PNG किंवा WebP · कमाल १० MB', browse: 'फोटो निवडा',
    analyze: 'फोटो तपासा', analyzing: 'पान तपासत आहे...', privacy: 'तुमचा फोटो या निकालासाठी वापरला जातो; तो जतन केला जात नाही.',
    analysis: 'विश्लेषण', modelResult: 'मॉडेलचा निकाल', likelyMatch: 'सर्वाधिक शक्य जुळणारा रोग',
    confidence: 'मॉडेलचा विश्वास', otherMatches: 'इतर शक्य निष्कर्ष', nextSteps: 'पुढील उपाय',
    medicine: 'फवारणी / उपचार मार्गदर्शन', lowConfidence: 'मॉडेलचा विश्वास ६०% पेक्षा कमी आहे, त्यामुळे उपचार मार्गदर्शन दाखवलेले नाही. स्पष्ट फोटो पुन्हा घ्या किंवा फवारणीपूर्वी कृषी तज्ज्ञांकडून रोगाची खात्री करा.',
    productImages: 'औषधाच्या बाटलीची छायाचित्रे', imageSearch: 'या निष्कर्षाशी संबंधित औषधांची छायाचित्रे शोधा', viewImages: 'बाटलीची छायाचित्रे पहा',
    safety: 'शोधातील छायाचित्रे ही उदाहरणे आहेत; शिफारस नाहीत. औषधाची नोंदणी व मात्रा बदलू शकते. फवारणीपूर्वी सध्याच्या CIBRC लेबलावर टोमॅटो आणि हा रोग नमूद आहे याची खात्री करा. मात्रा, सुरक्षा साधने, शेतात पुन्हा प्रवेशाची वेळ आणि काढणीपूर्व प्रतीक्षा कालावधी यासाठी लेबल तंतोतंत पाळा. लेबल परवानगी देत नसेल तर औषधे मिसळू नका.',
    labelLookup: 'भारतातील अधिकृत कीटकनाशक वापर व लेबले तपासा (CIBRC)',
    disclaimer: 'हा AI-आधारित प्राथमिक अंदाज आहे; अंतिम निदान नाही. शंका असल्यास कृषी तज्ज्ञांकडून खात्री करा.',
    emptyTitle: 'तुमचा निकाल येथे दिसेल', emptyText: 'फोटो अपलोड करून तपासणी सुरू करा; जुळणारे निष्कर्ष येथे दिसतील.',
    footer: 'टोमॅटो रोग ओळख मॉडेल', invalidImage: 'JPG, PNG किंवा WebP फोटो निवडा.',
    largeImage: 'फोटोचा आकार १० MB पेक्षा कमी असावा.',
    predictionError: 'तपासणी अयशस्वी झाली. बॅकएंड आणि ML सेवा सुरू आहेत का ते तपासा.',
  },
};

function translateDiseaseName(diseaseName, language) {
  if (language !== 'mr') return diseaseName;
  return marathiAlternativeNames[diseaseName] || diseaseName;
}

export default function DiseaseDetector() {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage === 'mr' ? 'mr' : 'en';
  const text = pageText[language];
  const inputRef = useRef(null);
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const treatment = result
    ? (language === 'mr' ? marathiTreatmentGuides : treatmentGuides)[result.disease]
    : null;
  const medicineGuidanceAvailable = result?.confidence >= CONFIDENCE_FOR_MEDICINE_GUIDANCE;
  const productImageQuery = result ? productImageQueries[result.disease] : null;
  const productImageSearchUrl = productImageQuery
    ? `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(productImageQuery)}`
    : '';

  useEffect(() => {
    if (!image) {
      setPreviewUrl('');
      return undefined;
    }
    const url = URL.createObjectURL(image);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  function selectImage(file) {
    setError('');
    setResult(null);
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError(text.invalidImage);
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError(text.largeImage);
      return;
    }
    setImage(file);
  }

  async function analyzeImage(event) {
    event.preventDefault();
    if (!image || loading) return;
    setLoading(true);
    setError('');
    setResult(null);
    const formData = new FormData();
    formData.append('image', image);

    try {
      const response = await api.post('/disease/predict', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || text.predictionError);
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setImage(null);
    setResult(null);
    setError('');
    if (inputRef.current) inputRef.current.value = '';
  }

  return (
    <div className="bg-light min-vh-100">
      <MainNavbar />
      <main className="disease-page pt-3" lang={language}>
        <header className="disease-topbar">
          <Link to="/dashboard" className="disease-back"><ArrowLeft size={18} /> {text.dashboard}</Link>
          <span className="disease-brand"><span>SmartAgri</span><span>{text.plantHealth}</span></span>
        </header>

      <section className="disease-layout">
        <div className="disease-heading">
          <span className="disease-kicker"><span className="disease-live-dot" /> {text.kicker}</span>
          <h1>{text.title}</h1>
          <p>{text.intro}</p>
        </div>

        <div className="disease-workspace">
          <form className="disease-upload-panel" onSubmit={analyzeImage}>
            <div className="disease-panel-title">
              <div><span className="disease-step">01</span><h2>{text.leafImage}</h2></div>
              {image && <button type="button" className="disease-icon-button" onClick={reset} aria-label={text.removeImage} title={text.removeImage}><RotateCcw size={17} /></button>}
            </div>

            <input
              ref={inputRef}
              className="disease-file-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => selectImage(event.target.files?.[0])}
            />

            {image ? (
              <div className="disease-preview-wrap">
                <img className="disease-preview" src={previewUrl} alt={text.selectedLeaf} />
                <div className="disease-file-meta"><CheckCircle2 size={17} /><span>{image.name}</span></div>
              </div>
            ) : (
              <button type="button" className="disease-dropzone" onClick={() => inputRef.current?.click()}>
                <span className="disease-upload-icon"><ImagePlus size={25} /></span>
                <strong>{text.choosePhoto}</strong>
                <span>{text.fileTypes}</span>
                <span className="disease-browse"><UploadCloud size={16} /> {text.browse}</span>
              </button>
            )}

            {error && <p className="disease-error" role="alert">{error}</p>}
            <button type="submit" className="disease-submit" disabled={!image || loading}>
              {loading ? <><LoaderCircle className="disease-spinner" size={18} /> {text.analyzing}</> : text.analyze}
            </button>
            <p className="disease-privacy">{text.privacy}</p>
          </form>

          <section className={`disease-result-panel${result ? ' has-result' : ''}`} aria-live="polite">
            <div className="disease-panel-title">
              <div><span className="disease-step">02</span><h2>{text.analysis}</h2></div>
              {result && <span className="disease-result-tag">{text.modelResult}</span>}
            </div>

            {result ? (
              <div className="disease-result-content">
                <span className="disease-result-label">{text.likelyMatch}</span>
                <h3>{marathiDiseaseNames[result.disease] && language === 'mr' ? marathiDiseaseNames[result.disease] : result.diseaseName}</h3>
                <div className="disease-confidence-row"><span>{text.confidence}</span><strong>{result.confidence}%</strong></div>
                <div className="disease-confidence-track"><span style={{ width: `${Math.min(result.confidence, 100)}%` }} /></div>
                <div className="disease-alternatives">
                  <h4>{text.otherMatches}</h4>
                  {result.topPredictions?.slice(1).map((prediction) => (
                    <div className="disease-alternative" key={prediction.diseaseName}>
                      <span>{translateDiseaseName(prediction.diseaseName, language)}</span><strong>{prediction.confidence}%</strong>
                    </div>
                  ))}
                </div>
                {treatment && (
                  <section className="disease-treatment" aria-labelledby="disease-treatment-title">
                    <h4 id="disease-treatment-title"><Sprout size={16} /> {text.nextSteps}</h4>
                    <ul>
                      {treatment.actions.map((action) => <li key={action}>{action}</li>)}
                    </ul>
                    <div className="disease-medicine-guidance">
                      <strong><Pill size={15} /> {text.medicine}</strong>
                      <p>{medicineGuidanceAvailable ? treatment.medicine : text.lowConfidence}</p>
                    </div>
                    {medicineGuidanceAvailable && productImageSearchUrl && (
                      <div className="disease-product-search">
                        <div><strong>{text.productImages}</strong><span>{text.imageSearch}</span></div>
                        <a href={productImageSearchUrl} target="_blank" rel="noreferrer">
                          {text.viewImages} <ExternalLink size={14} />
                        </a>
                      </div>
                    )}
                    <p className="disease-safety-note">{text.safety}</p>
                    <a className="disease-source-link" href="https://ppqs.gov.in/divisions/cib-rc/major-uses-of-pesticides" target="_blank" rel="noreferrer">{text.labelLookup}</a>
                  </section>
                )}
                <p className="disease-disclaimer">{text.disclaimer}</p>
              </div>
            ) : (
              <div className="disease-empty-state">
                <div className="disease-leaf-mark">✳</div>
                <strong>{text.emptyTitle}</strong>
                <span>{text.emptyText}</span>
              </div>
            )}
          </section>
        </div>
        <footer className="disease-footer">SMARTAGRI <span>·</span> {text.footer}</footer>
      </section>
    </main>
    </div>
  );
}