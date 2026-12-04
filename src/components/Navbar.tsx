import React from 'react';
import { Bell, Sparkles, User } from 'lucide-react';
import { LANGUAGES, t } from '../i18n';
import { CitizenUser } from '../types';
import { InstallPromptButton } from './InstallPromptButton';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  savedCount: number;
  unreadNotificationsCount?: number;
  citizenUser: CitizenUser | null;
  onOpenAuth: () => void;
  onOpenAi: () => void;
  onOpenNotifications?: () => void;
  language: string;
  setLanguage: (lang: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  savedCount,
  unreadNotificationsCount = 0,
  citizenUser,
  onOpenAuth,
  onOpenAi,
  onOpenNotifications,
  language,
  setLanguage,
}) => {
  const isServicesActive =
    activeTab === 'services' ||
    activeTab === 'questionnaire' ||
    activeTab === 'results' ||
    activeTab === 'tracker';

  const isAboutActive = activeTab === 'about' || activeTab === 'admin';

  const navItems = [
    { id: 'home', label: t('home', language) || 'Home', active: activeTab === 'home' },
    { id: 'directory', label: t('governmentSchemesNav', language) || 'Government Schemes', active: activeTab === 'directory' },
    { id: 'documents', label: t('documentsNav', language) || 'Documents', active: activeTab === 'documents' },
    {
      id: 'services',
      label: t('citizenServicesNav', language) || 'Citizen Services',
      active: isServicesActive,
      count: savedCount > 0 ? savedCount : undefined,
    },
    { id: 'about', label: t('aboutNav', language) || 'About', active: isAboutActive },
  ];

  const userFirstName = citizenUser?.full_name?.trim().split(/\s+/)[0] || '';

  return (
    <header className="no-print sticky top-0 z-50 bg-[#080808]/95 backdrop-blur-md border-b border-[#D4AF37]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Zone 1: Brand Logo & Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 shrink-0 group text-left focus:outline-none"
          >
            <div className="w-9 h-9 rounded-lg bg-[#171717] border border-[#D4AF37]/50 flex items-center justify-center group-hover:border-[#F5D76E] transition-colors overflow-hidden">
              <img
                src="/assets/aistudio/DASHBOARD_2d2204b0.jpg"
                alt="SchemeSetu Logo"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="text-lg font-display font-bold tracking-tight text-white whitespace-nowrap shrink-0">
              Scheme<span className="text-[#F5D76E]">Setu</span>
            </span>
          </button>

          {/* Zone 2: Clean 5-Item Primary Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 text-[13px] font-medium text-[#B8B8B8]"
          >
            {navItems.map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative py-5 transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 hover:text-white ${
                  item.active ? 'text-[#F5D76E] font-semibold' : ''
                }`}
              >
                <span>{item.label}</span>
                {item.count !== undefined && (
                  <span className="text-[11px] font-mono font-bold text-[#D4AF37] tabular-nums">
                    ({item.count})
                  </span>
                )}
                {item.active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#D4AF37]"
                  />
                )}
              </button>
            ))}
          </nav>

          {/* Zone 3: Language Selector, Notifications, AI Entry, Install & Sign In / Profile */}
          <div className="flex items-center gap-2 shrink-0">
            <InstallPromptButton />

            {onOpenNotifications && (
              <button
                type="button"
                onClick={onOpenNotifications}
                aria-label={`Notifications${unreadNotificationsCount > 0 ? ` (${unreadNotificationsCount} unread)` : ''}`}
                title="Notifications & Appointments"
                className="relative p-2 rounded-lg bg-[#141414] hover:bg-[#1E1E1E] border border-[#D4AF37]/30 hover:border-[#F5D76E] text-[#F5D76E] transition-colors shrink-0"
              >
                <Bell className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] text-[10px] font-black leading-none flex items-center justify-center shadow">
                    {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                  </span>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onOpenAi}
              aria-label={t('aiAssistant', language)}
              className="px-3 py-1.5 text-xs font-semibold text-[#F5D76E] bg-[#141414] hover:bg-[#1E1E1E] border border-[#D4AF37]/40 hover:border-[#F5D76E] rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
              <span className="hidden sm:inline">{t('askAiShort', language) || 'Ask AI'}</span>
            </button>

            <select
              id="navbar-language-select"
              value={language}
              onChange={e => setLanguage(e.target.value)}
              aria-label="Select language"
              className="px-2.5 py-1.5 text-xs font-medium text-white bg-[#141414] hover:bg-[#1E1E1E] rounded-lg transition-colors border border-[#D4AF37]/25 focus:outline-none focus:border-[#F5D76E] max-w-[116px] sm:max-w-[132px]"
            >
              {LANGUAGES.map(lang => (
                <option key={lang.code} value={lang.code} className="bg-[#111111] text-white">
                  {lang.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onOpenAuth}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                citizenUser
                  ? 'bg-[#171717] text-[#F5D76E] border border-[#D4AF37]/50 hover:border-[#F5D76E]'
                  : 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] hover:brightness-110'
              }`}
            >
              <User className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{citizenUser ? userFirstName : t('signInBtn', language) || 'Sign in'}</span>
            </button>
          </div>
        </div>

        {/* Compact Mobile Navigation Strip */}
        <nav
          aria-label="Mobile navigation"
          className="flex lg:hidden items-center gap-4 overflow-x-auto h-10 border-t border-[#D4AF37]/15 text-xs font-medium"
        >
          {navItems.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`whitespace-nowrap shrink-0 py-1.5 transition-colors ${
                item.active
                  ? 'text-[#F5D76E] font-bold border-b-2 border-[#D4AF37]'
                  : 'text-[#B8B8B8] hover:text-white'
              }`}
            >
              {item.label}
              {item.count !== undefined ? ` (${item.count})` : ''}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
};
