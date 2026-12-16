import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { SUPPORTED_LANGUAGES, Language } from '../i18n/translations';
import { CaretDown, Check } from '@phosphor-icons/react';
import { TrilingualGlobeEmblem } from './icons/BrandIcons';

interface LanguageSelectorProps {
  variant?: 'pill' | 'compact' | 'minimal' | 'light';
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
          className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-full hover:bg-white/10 text-white/85 hover:text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          aria-label="Selecionar idioma"
          aria-expanded={isOpen}
        >
          <TrilingualGlobeEmblem className="w-3.5 h-3.5 text-amber" />
          <span>{currentOption.code.toUpperCase()}</span>
          <CaretDown
            className={`w-3.5 h-3.5 text-white/60 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-white' : ''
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

      {variant === 'light' && (
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-white hover:bg-[#F2EAE0] border border-[#DDD2C2] text-[#16141B] text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          aria-label="Selecionar idioma"
          aria-expanded={isOpen}
        >
          <TrilingualGlobeEmblem className="w-3.5 h-3.5 text-[#C98212]" />
          <span>{currentOption.code.toUpperCase()}</span>
          <CaretDown
            className={`w-3.5 h-3.5 text-[#645E6D] transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-[#16141B]' : ''
            }`}
          />
        </button>
      )}

      {isOpen && (
        <div
          className={`absolute right-0 mt-2 w-44 rounded-[var(--radius-card)] py-1.5 z-50 ${
            variant === 'light'
              ? 'bg-white border border-[#E5DACA] shadow-xl text-[#16141B]'
              : 'bg-surface border border-line shadow-2xl'
          }`}
        >
          <div
            className={`px-3 py-1.5 border-b flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider ${
              variant === 'light' ? 'border-[#E5DACA] text-[#645E6D]' : 'border-line text-muted'
            }`}
          >
            <TrilingualGlobeEmblem className={`w-3 h-3 ${variant === 'light' ? 'text-[#C98212]' : 'text-amber'}`} />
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
                      ? 'bg-[#E5483D] text-white font-bold'
                      : variant === 'light'
                        ? 'text-[#16141B] hover:bg-[#F5EFE6] font-semibold'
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
