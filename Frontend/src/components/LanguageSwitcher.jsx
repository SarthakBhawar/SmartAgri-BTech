import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe, ChevronDown, Check } from 'lucide-react';

const languages = [
  { code: 'en', name: 'English', label: 'English' },
  { code: 'mr', name: 'मराठी', label: 'Marathi' },
  { code: 'hi', name: 'हिन्दी', label: 'Hindi' }
];

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const currentLangCode = ['en', 'hi', 'mr'].includes(i18n.resolvedLanguage) ? i18n.resolvedLanguage : 'en';
  const currentLangObj = languages.find(l => l.code === currentLangCode) || languages[0];

  function changeLanguage(code) {
    i18n.changeLanguage(code);
    localStorage.setItem('lang', code);
    setIsOpen(false);
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="position-relative" ref={dropdownRef}>
      <button
        type="button"
        className="btn btn-light border rounded-pill px-3 py-1.5 d-flex align-items-center gap-2 shadow-xs hover-shadow"
        onClick={() => setIsOpen(open => !open)}
        aria-expanded={isOpen}
        aria-label="Select Language"
      >
        <Globe className="w-4 h-4 text-success" />
        <span className="fw-bold text-dark small">{currentLangObj.name}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div
          className="dropdown-menu d-block shadow-lg border-0 rounded-4 mt-2 end-0 p-1.5"
          style={{ position: 'absolute', top: '100%', right: 0, minWidth: '160px', zIndex: 1060 }}
        >
          <div className="px-3 py-1.5 border-bottom text-muted small fw-bold">
            🌐 Select Language
          </div>
          {languages.map((lang) => {
            const isSelected = currentLangCode === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                className={`dropdown-item rounded-3 py-2 px-3 fw-bold d-flex align-items-center justify-content-between text-dark ${
                  isSelected ? 'bg-success bg-opacity-10 text-success' : 'hover-light'
                }`}
                onClick={() => changeLanguage(lang.code)}
              >
                <span>{lang.name} <small className="text-muted font-normal ms-1">({lang.label})</small></span>
                {isSelected && <Check className="w-4 h-4 text-success ms-2" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
