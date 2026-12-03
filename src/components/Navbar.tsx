import React from 'react';
import { Sparkles, Bookmark, FileText } from 'lucide-react';
import { LANGUAGES, t } from '../i18n';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  savedCount: number;
  onOpenAi: () => void;
  language: string;
  setLanguage: (lang: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  savedCount,
  onOpenAi,
  language,
  setLanguage,
}) => {
  return (
    <header className="no-print sticky top-0 z-50 bg-[#080808]/95 backdrop-blur-md border-b border-[#D4AF37]/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Zone 1: Brand wordmark */}
          <div
            className="flex items-center gap-3 cursor-pointer shrink-0 group"
            onClick={() => setActiveTab('home')}
          >
            <div className="w-10 h-10 rounded-xl bg-[#171717] border border-[#D4AF37]/50 flex items-center justify-center shadow-sm group-hover:border-[#F5D76E] transition-colors overflow-hidden">
              <img
                src="/assets/aistudio/DASHBOARD_2d2204b0.jpg"
                alt="Titan Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold tracking-tight text-white">
                  Scheme<span className="text-[#F5D76E]">Setu</span>
                </span>
                <span className="hidden sm:inline-block text-[10px] tracking-wider uppercase text-[#D4AF37] border border-[#D4AF37]/30 bg-[#171717] font-semibold px-1.5 py-0.5 rounded">
                  Jan Samasya
                </span>
              </div>
              <p className="text-[11px] text-[#B8B8B8] font-medium leading-tight">
                {t('subtitle', language)}
              </p>
            </div>
          </div>

          {/* Zone 2: Navigation Links */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#B8B8B8]">
            <button
              onClick={() => setActiveTab('home')}
              className={`transition-colors whitespace-nowrap shrink-0 py-1 hover:text-white ${
                activeTab === 'home' ? 'text-[#F5D76E] font-semibold border-b-2 border-[#D4AF37]' : ''
              }`}
            >
              {t('home', language)}
            </button>
            <button
              onClick={() => setActiveTab('questionnaire')}
              className={`transition-colors whitespace-nowrap shrink-0 py-1 hover:text-white ${
                activeTab === 'questionnaire' ? 'text-[#F5D76E] font-semibold border-b-2 border-[#D4AF37]' : ''
              }`}
            >
              {t('checkEligibility', language)}
            </button>
            <button
              onClick={() => setActiveTab('directory')}
              className={`transition-colors whitespace-nowrap shrink-0 py-1 hover:text-white ${
                activeTab === 'directory' ? 'text-[#F5D76E] font-semibold border-b-2 border-[#D4AF37]' : ''
              }`}
            >
              {t('allSchemes', language)}
            </button>
            <button
              onClick={() => setActiveTab('documents')}
              className={`transition-colors whitespace-nowrap shrink-0 py-1 hover:text-white flex items-center gap-1.5 ${
                activeTab === 'documents' ? 'text-[#F5D76E] font-semibold border-b-2 border-[#D4AF37]' : ''
              }`}
            >
              <FileText className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              <span>{t('documentGuide', language)}</span>
            </button>
            <button
              onClick={() => setActiveTab('tracker')}
              className={`transition-colors whitespace-nowrap shrink-0 py-1 hover:text-white flex items-center gap-1.5 ${
                activeTab === 'tracker' ? 'text-[#F5D76E] font-semibold border-b-2 border-[#D4AF37]' : ''
              }`}
            >
              <Bookmark className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              <span>{t('tracker', language)}</span>
              {savedCount > 0 && (
                <span className="bg-[#D4AF37]/20 text-[#F5D76E] border border-[#D4AF37]/40 text-xs px-1.5 py-0.2 rounded font-mono font-bold">
                  {savedCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('admin')}
              className={`transition-colors whitespace-nowrap shrink-0 py-1 hover:text-white ${
                activeTab === 'admin' ? 'text-[#F5D76E] font-semibold border-b-2 border-[#D4AF37]' : ''
              }`}
            >
              {t('admin', language)}
            </button>
          </nav>

          {/* Zone 3: Primary Actions & 30+ Languages Selector */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              onClick={onOpenAi}
              aria-label={t('aiAssistant', language)}
              className="px-3.5 py-2 text-xs font-bold text-[#080808] bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] hover:brightness-110 rounded-xl transition-all shadow-sm flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#080808]" aria-hidden="true" />
              <span className="hidden sm:inline">{t('aiAssistant', language)}</span>
            </button>

            <select
              value={language}
              onChange={e => setLanguage(e.target.value)}
              aria-label="Select language"
              className="px-2.5 py-2 text-xs font-semibold text-white bg-[#171717] hover:bg-[#222222] rounded-xl transition-colors border border-[#D4AF37]/30 focus:outline-none focus:ring-2 focus:ring-[#D4AF37] max-w-[140px]"
            >
              {LANGUAGES.map(lang => (
                <option key={lang.code} value={lang.code} className="bg-[#111111] text-white">
                  {lang.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Strip */}
        <nav aria-label="Mobile navigation" className="flex lg:hidden items-center gap-2 overflow-x-auto pb-2.5 pt-1 text-xs font-semibold">
          {[
            { id: 'home', label: t('home', language) },
            { id: 'questionnaire', label: t('checkEligibility', language) },
            { id: 'directory', label: t('allSchemes', language) },
            { id: 'documents', label: t('documentGuide', language) },
            { id: 'tracker', label: `${t('tracker', language)}${savedCount > 0 ? ` (${savedCount})` : ''}` },
            { id: 'admin', label: t('admin', language) },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 transition-colors border ${
                activeTab === item.id
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] border-[#F5D76E]'
                  : 'bg-[#171717] text-[#B8B8B8] border-[#D4AF37]/20 hover:text-white hover:border-[#D4AF37]/50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
};

