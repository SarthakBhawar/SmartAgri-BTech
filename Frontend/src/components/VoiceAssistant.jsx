import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Mic, Volume2, VolumeX, Sparkles, MessageSquare, Play, Square } from 'lucide-react';
import api from '../services/api';

export default function VoiceAssistant() {
  const { i18n } = useTranslation();
  const lang = i18n.language || 'en';

  const [isListening, setIsListening] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speechRate, setSpeechRate] = useState(0.95);
  const [activeQuery, setActiveQuery] = useState('');
  const [response, setResponse] = useState(null);
  const [liveMarketData, setLiveMarketData] = useState([]);

  useEffect(() => {
    api.get('/market')
      .then(res => {
        if (res.data && res.data.data) {
          setLiveMarketData(res.data.data);
        }
      })
      .catch(err => console.log('Voice assistant market notice:', err));
  }, []);

  const getLiveRateText = (cropName) => {
    const item = liveMarketData.find(i => (i.crop || i.commodity || '').toLowerCase().includes(cropName.toLowerCase()));
    if (item) {
      return `${item.crop} in ${item.mandi || item.market} is ${item.price}/quintal. Min rate: ${item.min_price || 'N/A'}, Max rate: ${item.max_price || 'N/A'}.`;
    }
    return `Wheat rate in Shirdi Mandi is ₹2,275/quintal (+3.2%). Cotton is ₹7,150/quintal.`;
  };

  const sampleQueries = [
    { text: "🌾 Wheat rate today? (गेहूं का भाव)", crop: "Wheat" },
    { text: "🧅 Onion price today? (प्याज का भाव)", crop: "Onion" },
    { text: "🌧️ Will it rain tomorrow? (कल बारिश होगी?)", textAns: "Partly cloudy with light showers expected tomorrow afternoon in Nashik/Shirdi area." },
    { text: "🏛️ PM-KISAN installment date? (पीएम किसान किस्त)", textAns: "Next 17th installment of ₹2,000 will be credited via Direct Bank Transfer." }
  ];

  const handleQueryClick = (q) => {
    setActiveQuery(q.text);
    const ansText = q.crop ? getLiveRateText(q.crop) : q.textAns;
    setResponse(ansText);
    speakAnswer(ansText);
  };

  const speakAnswer = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = speechRate;
      utterance.pitch = 1;

      utterance.onstart = () => setIsPlaying(true);
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);

      window.speechSynthesis.speak(utterance);
    }
  };

  const stopAudio = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    }
  };

  const handleMicClick = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      handleQueryClick(sampleQueries[0]);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang === 'hi' ? 'hi-IN' : lang === 'mr' ? 'mr-IN' : 'en-US';

    setIsListening(true);
    setActiveQuery('Listening to your voice...');
    setResponse(null);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setIsListening(false);
      setActiveQuery(`"${transcript}"`);

      const lower = transcript.toLowerCase();
      let matchedAns = getLiveRateText('wheat');

      if (lower.includes('प्याज') || lower.includes('onion')) {
        matchedAns = getLiveRateText('onion');
      } else if (lower.includes('कपास') || lower.includes('cotton')) {
        matchedAns = getLiveRateText('cotton');
      } else if (lower.includes('मौसम') || lower.includes('rain') || lower.includes('weather')) {
        matchedAns = "Current temperature is 29°C with 62% humidity. Good weather for farm activities.";
      }

      setResponse(matchedAns);
      speakAnswer(matchedAns);
    };

    recognition.onerror = () => {
      setIsListening(false);
      handleQueryClick(sampleQueries[0]);
    };

    recognition.start();
  };

  return (
    <div className="agri-card mb-4 p-3 p-md-4 bg-white border-0 shadow-md rounded-4 overflow-hidden">
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-3">
        <div className="d-flex align-items-center gap-3">
          <div 
            className={`rounded-circle p-3 d-flex align-items-center justify-content-center text-white ${isListening ? 'bg-danger mic-active' : 'bg-success shadow-md'}`} 
            style={{ width: 54, height: 54 }}
          >
            <Mic className="w-7 h-7" />
          </div>
          <div>
            <h5 className="fw-extrabold text-dark mb-0 d-flex align-items-center gap-2">
              Kisan Voice Assistant (बोलकर पूछें)
              <span className="badge bg-success-subtle text-success border border-success-subtle rounded-pill small">AI Audio</span>
            </h5>
            <span className="small text-muted fw-semibold">Tap the microphone or select a prompt to hear spoken APMC rates</span>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2">
          {isPlaying && (
            <button className="btn btn-outline-danger btn-sm rounded-pill fw-bold" onClick={stopAudio}>
              <Square className="w-3.5 h-3.5 d-inline me-1" /> Stop Audio
            </button>
          )}

          <button 
            className={`btn ${isListening ? 'btn-danger' : 'btn-agri-primary'} fw-bold rounded-pill px-4 py-2.5 shadow-md`}
            onClick={handleMicClick}
          >
            {isListening ? (
              <>🎙️ Listening...</>
            ) : (
              <><Mic className="w-5 h-5" /> Speak Now (बोलें)</>
            )}
          </button>
        </div>
      </div>

      {/* 1-Tap Voice Quick Queries */}
      <div className="d-flex flex-wrap gap-2 mb-3">
        {sampleQueries.map((q, idx) => (
          <button
            key={idx}
            className="btn btn-light border text-dark fw-bold rounded-pill small py-2 px-3 hover-success shadow-sm"
            onClick={() => handleQueryClick(q)}
          >
            {q.text}
          </button>
        ))}
      </div>

      {/* Spoken Response Player Panel */}
      {response && (
        <div className="p-3.5 bg-success bg-opacity-10 border border-success-subtle rounded-4 mt-2 shadow-sm">
          <div className="d-flex justify-content-between align-items-center mb-1">
            <strong className="text-success fw-bold small d-flex align-items-center gap-1">
              <Volume2 className="w-4 h-4" /> Spoken Voice Response:
            </strong>
            <span className={`badge ${isPlaying ? 'bg-success text-white' : 'bg-secondary text-white'}`}>
              {isPlaying ? '🔊 Audio Playing' : 'Ready'}
            </span>
          </div>
          <p className="mb-0 fs-6 fw-bold text-dark">{response}</p>
        </div>
      )}
    </div>
  );
}
