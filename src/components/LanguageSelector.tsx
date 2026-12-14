import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { SUPPORTED_LANGUAGES, Language } from '../i18n/translations';
import { Globe, ChevronDown, Check } from 'lucide-react';

interface LanguageSelectorProps {
  variant?: 'pill' | 'compact' | 'minimal';
  className?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  variant = 'pill',
  className = '',
}) => {
  const { language, setLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentOption = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (code: Language) => {
    setLanguage(code);
    setIsOpen(false);
  };

  return (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      {variant === 'pill' && (
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[var(--radius-card)] bg-surface hover:bg-raised text-text text-xs font-bold uppercase tracking-wider border border-line transition-colors cursor-pointer"
          aria-label="Selecionar idioma"
          aria-expanded={isOpen}
        >
          <Globe className="w-3.5 h-3.5 text-amber" />
          <span>{currentOption.code.toUpperCase()}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-muted transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-text' : ''
            }`}
          />
        </button>
      )}

      {variant === 'compact' && (
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="inline-flex items-center justify-center w-9 h-9 rounded-[var(--radius-card)] bg-surface hover:bg-raised border border-line text-text text-xs font-bold cursor-pointer"
          aria-label="Idioma"
          aria-expanded={isOpen}
        >
          <span>{currentOption.code.toUpperCase()}</span>
        </button>
      )}

      {isOpen && (
        <div className="absolute right-0 mt-2 w-44 rounded-[var(--radius-card)] bg-surface border border-line shadow-2xl py-1.5 z-50">
          <div className="px-3 py-1.5 border-b border-line flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted">
            <Globe className="w-3 h-3 text-amber" />
            <span>Idioma</span>
          </div>

          <div className="p-1 space-y-0.5">
            {SUPPORTED_LANGUAGES.map((option) => {
              const isSelected = option.code === language;
              return (
                <button
                  key={option.code}
                  type="button"
                  onClick={() => handleSelect(option.code)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded-[8px] transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-coral text-white font-bold'
                      : 'text-text hover:bg-raised font-semibold'
                  }`}
                >
                  <span>{option.nativeName}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
