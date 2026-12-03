import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Questionnaire } from './components/Questionnaire';
import { ResultsDashboard } from './components/ResultsDashboard';
import { SchemeDirectory } from './components/SchemeDirectory';
import { SchemeDetailModal } from './components/SchemeDetailModal';
import { ApplicationTracker } from './components/ApplicationTracker';
import { AdminPanel } from './components/AdminPanel';
import { AiAssistantModal } from './components/AiAssistantModal';
import { Footer } from './components/Footer';
import { OfflineIndicator } from './components/OfflineIndicator';
import { DocumentGuideSection } from './components/DocumentGuideSection';
import { SchemeTranslationProvider, useSchemeTranslation } from './context/SchemeTranslationContext';
import { FileText, ArrowRight, Sprout, Users, GraduationCap, HeartPulse, Home, Briefcase, Coins, Shield } from 'lucide-react';
import { LANGUAGES } from './i18n';
import { SCHEME_CATEGORIES } from './data/schemeCategories';
import { Scheme, SchemeStats, UserProfile, EligibilityResults, SavedScheme } from './types';

const RECENTLY_VIEWED_KEY = 'schemesetu_recently_viewed';
const LANGUAGE_STORAGE_KEY = 'schemesetu_language';

export interface ActiveDocumentContextInfo {
  id: string;
  name: string;
  category?: string;
  state?: string;
  district?: string;
}

interface AppContentProps {
  language: string;
  setLanguage: (lang: string) => void;
}

const AppContent: React.FC<AppContentProps> = ({ language, setLanguage }) => {
  const { st, dtDoc, tCategory } = useSchemeTranslation();
  const [activeTab, setActiveTab] = useState<string>('home');
  const [directoryCategory, setDirectoryCategory] = useState<string>('All');
  const [stats, setStats] = useState<SchemeStats>({
    total: 0,
    central: 0,
    states: 0,
    states_count: 36,
    categories_count: 35,
    documents_total: 37,
  });
  const [eligibilityResults, setEligibilityResults] = useState<EligibilityResults | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [savedSchemes, setSavedSchemes] = useState<SavedScheme[]>([]);
  const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);
  const [activeDocument, setActiveDocument] = useState<ActiveDocumentContextInfo | null>(null);
  const [recentlyViewed, setRecentlyViewed] = useState<Scheme[]>(() => {
    try {
      const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [docBannerError, setDocBannerError] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    fetchStats();
    fetchSavedSchemes();
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/stats');
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch stats', err);
    }
  };

  const fetchSavedSchemes = async () => {
    try {
      const res = await fetch('/api/saved-schemes');
      const data = await res.json();
      setSavedSchemes(data);
    } catch (err) {
      console.error('Failed to fetch saved schemes', err);
    }
  };

  const handleOpenScheme = (scheme: Scheme) => {
    setSelectedScheme(scheme);
    setRecentlyViewed(prev => {
      const updated = [scheme, ...prev.filter(s => s.id !== scheme.id)].slice(0, 6);
      try {
        localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage quota error
      }
      return updated;
    });
  };

  const handleResultsEvaluated = (results: EligibilityResults, profile: UserProfile) => {
    setEligibilityResults(results);
    setUserProfile(profile);
    setActiveTab('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveScheme = async (schemeId: string) => {
    try {
      const res = await fetch('/api/saved-schemes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scheme_id: schemeId, status: 'Interested' }),
      });
      if (res.ok) {
        fetchSavedSchemes();
      }
    } catch (err) {
      console.error('Failed to save scheme', err);
    }
  };

  const handleUpdateStatus = async (schemeId: string, status: string, refNum: string) => {
    try {
      const res = await fetch('/api/saved-schemes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scheme_id: schemeId, status, reference_number: refNum }),
      });
      if (res.ok) {
        fetchSavedSchemes();
      }
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  const handleRemoveScheme = async (schemeId: string) => {
    try {
      const res = await fetch(`/api/saved-schemes/${schemeId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        fetchSavedSchemes();
      }
    } catch (err) {
      console.error('Failed to remove scheme', err);
    }
  };

  const openCategoryInDirectory = (category: string) => {
    setDirectoryCategory(category);
    setActiveTab('directory');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const savedSchemeIds = savedSchemes.map(s => s.scheme_id);

  const featuredCategories = [
    {
      title: st('featuredFarmersTitle'),
      desc: st('featuredFarmersDesc'),
      cat: 'Farmers and Agriculture',
      icon: Sprout,
    },
    {
      title: st('featuredWomenTitle'),
      desc: st('featuredWomenDesc'),
      cat: 'Girls and Women Empowerment',
      icon: Users,
    },
    {
      title: st('featuredEduTitle'),
      desc: st('featuredEduDesc'),
      cat: 'Education and Scholarships',
      icon: GraduationCap,
    },
    {
      title: st('featuredHealthTitle'),
      desc: st('featuredHealthDesc'),
      cat: 'Health and Medical Assistance',
      icon: HeartPulse,
    },
    {
      title: st('featuredHousingTitle'),
      desc: st('featuredHousingDesc'),
      cat: 'Housing and Home Construction',
      icon: Home,
    },
    {
      title: st('featuredMsmeTitle'),
      desc: st('featuredMsmeDesc'),
      cat: 'MSME and Entrepreneurship',
      icon: Briefcase,
    },
    {
      title: st('featuredPensionTitle'),
      desc: st('featuredPensionDesc'),
      cat: 'Pension and Retirement',
      icon: Shield,
    },
    {
      title: st('featuredFinanceTitle'),
      desc: st('featuredFinanceDesc'),
      cat: 'Financial Inclusion',
      icon: Coins,
    },
  ];

  return (
    <div className="min-h-screen bg-[#080808] text-white font-sans flex flex-col selection:bg-[#D4AF37] selection:text-[#080808]">
      {mapsQuotaExceeded && (
        <div className="no-print bg-[#171717] border-b border-[#D4AF37]/40 text-[#F5D76E] px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-white hover:text-[#F5D76E]"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={tab => {
          if (tab === 'directory') setDirectoryCategory('All');
          if (tab !== 'documents') setActiveDocument(null);
          setActiveTab(tab);
        }}
        savedCount={savedSchemes.length}
        onOpenAi={() => setIsAiOpen(true)}
        language={language}
        setLanguage={setLanguage}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <>
            <Hero
              onStartEligibility={() => {
                setActiveTab('questionnaire');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onExploreSchemes={() => openCategoryInDirectory('All')}
              stats={stats}
              language={language}
            />

            {/* Welfare Categories Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-14">
              <div>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
                      {stats.categories_count || 35} {st('officialWelfareHeader')} ·{' '}
                      {stats.total > 0 ? stats.total.toLocaleString('en-IN') : ''} {st('verifiedSchemesLabel')}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                      {st('exploreCategoriesTitle')}
                    </h2>
                    <p className="text-[#B8B8B8] text-sm mt-1">
                      {st('exploreCategoriesSub')}
                    </p>
                  </div>

                  <button
                    onClick={() => openCategoryInDirectory('All')}
                    className="px-4 py-2.5 rounded-xl bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/30 text-xs font-bold text-[#F5D76E] inline-flex items-center gap-1.5 self-start sm:self-auto"
                  >
                    <span>
                      {st('browseAllCategoriesBtn')} ({stats.categories_count || 35})
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {featuredCategories.map((item, idx) => {
                    const IconComp = item.icon;
                    const count = stats.byCategory?.[item.cat] || 0;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => openCategoryInDirectory(item.cat)}
                        className="text-left bg-[#171717] p-6 rounded-2xl border border-[#D4AF37]/25 hover:border-[#F5D76E] shadow-lg transition-all cursor-pointer group flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-4">
                            <div className="w-10 h-10 rounded-xl bg-[#111111] border border-[#D4AF37]/40 flex items-center justify-center">
                              <IconComp className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />
                            </div>
                            {count > 0 && (
                              <span className="text-xs font-mono font-bold text-[#F5D76E] tabular-nums">
                                {count.toLocaleString('en-IN')}
                              </span>
                            )}
                          </div>
                          <h3 className="text-base font-bold text-white group-hover:text-[#F5D76E] transition-colors">
                            {item.title}
                          </h3>
                          <p className="text-xs text-[#B8B8B8] mt-1.5 leading-relaxed">{item.desc}</p>
                        </div>
                        <div className="mt-5 pt-4 border-t border-[#D4AF37]/15 flex items-center justify-between text-xs font-bold text-[#D4AF37]">
                          <span>{st('viewSchemesLink')}</span>
                          <span className="group-hover:translate-x-1 transition-transform">{st('exploreLink')}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Quick Access Bar for All 35 Categories */}
                <div className="mt-6 bg-[#111111] rounded-2xl border border-[#D4AF37]/20 p-5">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#B8B8B8] mb-3">
                    {st('allWelfareSectorsTitle')} ({SCHEME_CATEGORIES.length})
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {SCHEME_CATEGORIES.map(cat => {
                      const cnt = stats.byCategory?.[cat];
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => openCategoryInDirectory(cat)}
                          className="px-3 py-1.5 rounded-lg bg-[#171717] hover:bg-[#242424] border border-[#D4AF37]/20 hover:border-[#F5D76E] text-xs font-medium text-[#B8B8B8] hover:text-white transition-colors inline-flex items-center gap-1.5"
                        >
                          <span>{tCategory(cat)}</span>
                          {cnt !== undefined && (
                            <span className="text-[11px] font-mono font-bold text-[#D4AF37] tabular-nums">
                              ({cnt})
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Dedicated DOCUMENT KAISE BANWAYEIN Dashboard Card (Preserved Module) */}
              <section
                aria-label="Document Kaise Banwayein"
                className="bg-[#111111] rounded-3xl border border-[#D4AF37]/40 shadow-2xl overflow-hidden hover:border-[#F5D76E] transition-colors text-white"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
                  <div className="lg:col-span-7 p-8 sm:p-10 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-[#171717] border border-[#D4AF37]/50 text-[#D4AF37] flex items-center justify-center shadow-sm">
                        <FileText className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#F5D76E]">
                        {st('docBannerTag')}
                      </span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                      <span className="text-[#F5D76E]">DOCUMENT</span> KAISE BANWAYEIN
                    </h2>

                    <p className="text-white/95 text-base font-medium leading-relaxed">
                      {st('docBannerSubtitle')}
                    </p>

                    <p className="text-xs sm:text-sm text-[#B8B8B8] leading-relaxed">
                      {st('docBannerDesc')}
                    </p>

                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      <button
                        onClick={() => {
                          setActiveTab('documents');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="px-6 py-3.5 bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] hover:brightness-110 text-[#080808] font-extrabold text-sm rounded-xl shadow-lg shadow-[#D4AF37]/10 transition-all inline-flex items-center gap-2"
                      >
                        <FileText className="w-4 h-4 text-[#080808]" aria-hidden="true" />
                        <span>{dtDoc('allDocuments')}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-5 h-56 sm:h-64 lg:h-full bg-[#171717] relative overflow-hidden border-t lg:border-t-0 lg:border-l border-[#D4AF37]/25">
                    {!docBannerError ? (
                      <img
                        src="/src/assets/images/document_guide_banner_1796213470108.jpg"
                        alt="Document Kaise Banwayein — Indian Certificates and Identity Guide"
                        referrerPolicy="no-referrer"
                        onError={() => setDocBannerError(true)}
                        className="w-full h-full object-cover opacity-90"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[#171717] to-[#080808] text-white text-center">
                        <FileText className="w-14 h-14 text-[#D4AF37] mb-3" aria-hidden="true" />
                        <p className="font-bold text-base text-[#F5D76E]">DOCUMENT KAISE BANWAYEIN</p>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </div>
          </>
        )}

        {activeTab === 'questionnaire' && (
          <Questionnaire
            onResultsEvaluated={handleResultsEvaluated}
            language={language}
          />
        )}

        {activeTab === 'results' && eligibilityResults && userProfile && (
          <ResultsDashboard
            results={eligibilityResults}
            profile={userProfile}
            onSelectScheme={handleOpenScheme}
            onSaveScheme={handleSaveScheme}
            savedSchemeIds={savedSchemeIds}
            language={language}
          />
        )}

        {activeTab === 'directory' && (
          <SchemeDirectory
            onSelectScheme={handleOpenScheme}
            onSaveScheme={handleSaveScheme}
            savedSchemeIds={savedSchemeIds}
            language={language}
            initialCategory={directoryCategory}
            recentlyViewed={recentlyViewed}
            stats={stats}
          />
        )}

        {activeTab === 'documents' && (
          <DocumentGuideSection
            language={language}
            setLanguage={setLanguage}
            onActiveDocumentChange={setActiveDocument}
          />
        )}

        {activeTab === 'tracker' && (
          <ApplicationTracker
            savedSchemes={savedSchemes}
            onUpdateStatus={handleUpdateStatus}
            onRemoveScheme={handleRemoveScheme}
            language={language}
          />
        )}

        {activeTab === 'admin' && (
          <AdminPanel
            onSchemeAdded={fetchStats}
            language={language}
          />
        )}
      </main>

      {/* Scheme Detail Modal */}
      <SchemeDetailModal
        scheme={selectedScheme}
        onClose={() => setSelectedScheme(null)}
        onSaveScheme={handleSaveScheme}
        isSaved={selectedScheme ? savedSchemeIds.includes(selectedScheme.id) : false}
        language={language}
      />

      {/* AI Assistant Modal */}
      <AiAssistantModal
        isOpen={isAiOpen}
        onClose={() => setIsAiOpen(false)}
        language={language}
        aiContext={{
          activeTab,
          activeScheme: selectedScheme,
          activeDocument,
          userProfile,
          savedCount: savedSchemes.length,
        }}
      />

      {/* Footer */}
      <Footer language={language} />

      {/* Offline Status Indicator */}
      <OfflineIndicator language={language} />
    </div>
  );
};

export default function App() {
  const [language, setLanguageState] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (saved && LANGUAGES.some(l => l.code === saved)) {
        return saved;
      }
    } catch {
      // Ignore storage read failure
    }
    return 'en';
  });

  useEffect(() => {
    try {
      if (localStorage.getItem(LANGUAGE_STORAGE_KEY)) return;
    } catch {
      // Continue to backend fallback check
    }
    fetch('/api/user/language')
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        const remoteLang = data?.language;
        if (remoteLang && LANGUAGES.some(l => l.code === remoteLang)) {
          setLanguageState(remoteLang);
          try {
            localStorage.setItem(LANGUAGE_STORAGE_KEY, remoteLang);
          } catch {
            // Ignore
          }
        }
      })
      .catch(() => {
        // Ignore network error
      });
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const setLanguage = (nextLang: string) => {
    setLanguageState(nextLang);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLang);
    } catch {
      // Ignore
    }
    fetch('/api/user/language', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language: nextLang }),
    }).catch(() => {
      // Ignore network error
    });
  };

  return (
    <SchemeTranslationProvider language={language}>
      <AppContent language={language} setLanguage={setLanguage} />
    </SchemeTranslationProvider>
  );
}
