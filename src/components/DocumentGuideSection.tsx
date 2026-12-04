import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Clock,
  IndianRupee,
  ArrowRight,
  Sparkles,
  RefreshCw,
  MapPin,
  Filter,
  RotateCcw,
  X,
  ExternalLink,
  ShieldCheck,
  Compass
} from 'lucide-react';
import { DocumentGuide, SelectedOffice, UserLocationContext } from '../types';
import { DOCUMENT_CATEGORIES } from '../data/documentsSeed';
import { INDIAN_STATES_AND_UTS, getStatePortalInfo } from '../data/indianStatesDistricts';
import { LANGUAGES } from '../i18n';
import { useSchemeTranslation } from '../context/SchemeTranslationContext';
import { DocumentSamplePreview } from './DocumentSamplePreview';
import { DocumentDetailPage } from './DocumentDetailPage';

interface DocumentGuideSectionProps {
  language: string;
  setLanguage: (lang: string) => void;
  targetDocumentId?: string | null;
  targetState?: string | null;
  targetFocusSection?: 'office' | 'top' | null;
  navigationToken?: number;
  selectedOffice?: SelectedOffice | null;
  userLocation?: UserLocationContext | null;
  onSelectOffice?: (office: SelectedOffice) => void;
  onBookAppointmentForOffice?: (
    office: SelectedOffice,
    meta?: {
      documentId?: string;
      documentName?: string;
      department?: string;
      officialAppointmentUrl?: string;
    }
  ) => void;
  onLocationResolved?: (loc: UserLocationContext) => void;
  onActiveDocumentChange?: (doc: {
    id: string;
    name: string;
    category?: string;
    state?: string;
    district?: string;
  } | null) => void;
}

interface FilterState {
  search: string;
  state: string;
  district: string;
  category: string;
  procedureType: string;
  language: string;
}

const DEFAULT_FILTERS: FilterState = {
  search: '',
  state: 'All',
  district: 'All Districts',
  category: 'All',
  procedureType: 'All',
  language: 'en',
};

export const DocumentGuideSection: React.FC<DocumentGuideSectionProps> = ({
  language,
  setLanguage,
  targetDocumentId = null,
  targetState = null,
  targetFocusSection = null,
  navigationToken = 0,
  selectedOffice = null,
  userLocation = null,
  onSelectOffice,
  onBookAppointmentForOffice,
  onLocationResolved,
  onActiveDocumentChange,
}) => {
  const { dtDoc, st, tDocCategory, tState, tDynamic, translateDynamicTexts } = useSchemeTranslation();
  const [documents, setDocuments] = useState<DocumentGuide[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeDocId, setActiveDocId] = useState<string | null>(targetDocumentId || null);
  const [detailLocation, setDetailLocation] = useState<{ state: string; district: string } | null>(
    targetState && targetState !== 'All' ? { state: targetState, district: 'All Districts' } : null
  );
  const [bannerImgFailed, setBannerImgFailed] = useState(false);
  const [visibleCount, setVisibleCount] = useState(48);
  const [translatingCards, setTranslatingCards] = useState(false);
  const [batchTranslateError, setBatchTranslateError] = useState('');

  const batchCooldownUntilRef = useRef<number>(0);
  const attemptedLangDocKeysRef = useRef<Set<string>>(new Set());

  // Draft controls vs committed applied filters
  const [draftFilters, setDraftFilters] = useState<FilterState>({
    ...DEFAULT_FILTERS,
    language,
  });
  const [appliedFilters, setAppliedFilters] = useState<FilterState>({
    ...DEFAULT_FILTERS,
    language,
  });
  const [filtersAppliedStatus, setFiltersAppliedStatus] = useState(false);

  // Keep draft/applied language synced when top Navbar changes language
  useEffect(() => {
    setBatchTranslateError('');
    setDraftFilters(prev => ({ ...prev, language }));
    setAppliedFilters(prev => ({ ...prev, language }));
  }, [language]);

  // Apply AI deep-navigation presets when navigationToken increments
  useEffect(() => {
    if (navigationToken <= 0) return;
    if (targetState && targetState !== 'All') {
      setDraftFilters(prev => ({ ...prev, state: targetState, district: 'All Districts' }));
      setAppliedFilters(prev => ({ ...prev, state: targetState, district: 'All Districts' }));
      setDetailLocation({ state: targetState, district: 'All Districts' });
    }
    if (targetDocumentId) {
      setActiveDocId(targetDocumentId);
    } else if (targetFocusSection === 'top') {
      setActiveDocId(null);
    }
  }, [navigationToken, targetDocumentId, targetState, targetFocusSection]);

  useEffect(() => {
    return () => {
      onActiveDocumentChange?.(null);
    };
  }, [onActiveDocumentChange]);

  useEffect(() => {
    if (!onActiveDocumentChange) return;
    if (!activeDocId) {
      onActiveDocumentChange(null);
      return;
    }
    const found = documents.find(d => d.id === activeDocId);
    onActiveDocumentChange({
      id: activeDocId,
      name: found?.name || activeDocId,
      category: found?.category,
      state: detailLocation?.state || appliedFilters.state,
      district: detailLocation?.district || appliedFilters.district,
    });
  }, [activeDocId, documents, detailLocation, appliedFilters.state, appliedFilters.district, onActiveDocumentChange]);

  useEffect(() => {
    setVisibleCount(48);
    fetchDocuments(appliedFilters);
  }, [
    appliedFilters.search,
    appliedFilters.state,
    appliedFilters.district,
    appliedFilters.category,
    appliedFilters.procedureType,
  ]);

  const fetchDocuments = async (filters: FilterState) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search.trim()) params.append('search', filters.search.trim());
      if (filters.category !== 'All') params.append('category', filters.category);
      if (filters.state !== 'All') params.append('state', filters.state);
      if (filters.district !== 'All Districts') params.append('district', filters.district);
      if (filters.procedureType !== 'All') params.append('procedureType', filters.procedureType);

      const res = await fetch(`/api/documents?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to load documents');
      const data: DocumentGuide[] = await res.json();
      setDocuments(data);
    } catch (err) {
      console.error('Error fetching document guides:', err);
    } finally {
      setLoading(false);
    }
  };

  const runBatchTranslate = async (forceRetry = false) => {
    if (language === 'en' || loading || documents.length === 0) return;
    if (!forceRetry && Date.now() < batchCooldownUntilRef.current) return;
    if (forceRetry) {
      batchCooldownUntilRef.current = 0;
      setBatchTranslateError('');
    }

    const visiblePool = [
      ...documents.filter(d => d.is_popular).slice(0, 4),
      ...documents.filter(d => d.is_recently_updated).slice(0, 4),
      ...documents.slice(0, Math.min(visibleCount, 24)),
    ];

    const seen = new Set<string>();
    const missingIds: string[] = [];
    const ageTexts: string[] = [];
    for (const d of visiblePool) {
      if (d.min_age_requirement) ageTexts.push(d.min_age_requirement);
      if (seen.has(d.id)) continue;
      seen.add(d.id);
      const attemptKey = `${language}:${d.id}`;
      if (!forceRetry && attemptedLangDocKeysRef.current.has(attemptKey)) continue;
      if (!d.translations?.[language]?.name || !d.translations?.[language]?.short_summary) {
        missingIds.push(d.id);
      }
      if (missingIds.length >= 25) break;
    }

    if (ageTexts.length > 0) {
      translateDynamicTexts(ageTexts, forceRetry);
    }

    if (missingIds.length === 0) return;

    missingIds.forEach(id => attemptedLangDocKeysRef.current.add(`${language}:${id}`));
    setTranslatingCards(true);
    setBatchTranslateError('');

    try {
      const langObj = LANGUAGES.find(l => l.code === language);
      const res = await fetch('/api/documents/translate-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentIds: missingIds,
          targetLanguage: language,
          targetLanguageName: langObj?.name || language,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 429 || res.status === 503) {
        batchCooldownUntilRef.current = Date.now() + 2 * 60 * 1000;
        setBatchTranslateError(data?.error || st('translationUnavailableNotice'));
        return;
      }
      if (!res.ok) {
        setBatchTranslateError(data?.error || st('translationUnavailableNotice'));
        return;
      }
      if (data?.translations) {
        setDocuments(prev =>
          prev.map(d => {
            const tr = data.translations[d.id];
            if (!tr) return d;
            return {
              ...d,
              translations: {
                ...(d.translations || {}),
                [language]: {
                  ...(d.translations?.[language] || {}),
                  ...tr,
                },
              },
            };
          })
        );
      }
    } catch {
      setBatchTranslateError(st('translationUnavailableNotice'));
    } finally {
      setTranslatingCards(false);
    }
  };

  // Automatic batched translation for visible document cards when non-English language is selected
  useEffect(() => {
    runBatchTranslate(false);
  }, [language, loading, documents.length, visibleCount]);

  const handleApplyFilters = (overrideFilters?: Partial<FilterState>) => {
    const next: FilterState = { ...draftFilters, ...(overrideFilters || {}) };
    setDraftFilters(next);
    setAppliedFilters(next);
    if (next.language !== language) {
      setLanguage(next.language);
    }
    const hasAnyActive =
      Boolean(next.search.trim()) ||
      next.state !== 'All' ||
      next.district !== 'All Districts' ||
      next.category !== 'All' ||
      next.procedureType !== 'All';
    setFiltersAppliedStatus(true);
    if (!hasAnyActive) {
      // Even when user explicitly hits APPLY FILTERS on default criteria, show applied feedback cleanly
      setFiltersAppliedStatus(true);
    }
  };

  const handleResetFilters = () => {
    const resetState: FilterState = {
      ...DEFAULT_FILTERS,
      language,
    };
    setDraftFilters(resetState);
    setAppliedFilters(resetState);
    setFiltersAppliedStatus(false);
  };

  const removeActiveChip = (key: keyof FilterState) => {
    const next = { ...appliedFilters };
    if (key === 'state') {
      next.state = 'All';
      next.district = 'All Districts';
    } else if (key === 'district') {
      next.district = 'All Districts';
    } else if (key === 'category') {
      next.category = 'All';
    } else if (key === 'procedureType') {
      next.procedureType = 'All';
    } else if (key === 'search') {
      next.search = '';
    }
    setDraftFilters(next);
    setAppliedFilters(next);
  };

  if (activeDocId) {
    return (
      <DocumentDetailPage
        documentId={activeDocId}
        initialState={detailLocation?.state || appliedFilters.state}
        initialDistrict={detailLocation?.district || appliedFilters.district}
        focusSection={targetFocusSection}
        focusToken={navigationToken}
        language={language}
        setLanguage={setLanguage}
        selectedOffice={selectedOffice}
        userLocation={userLocation}
        onSelectOffice={onSelectOffice}
        onBookAppointmentForOffice={onBookAppointmentForOffice}
        onLocationResolved={onLocationResolved}
        onContextLocationChange={(stName, distName) =>
          setDetailLocation({ state: stName, district: distName })
        }
        onBack={() => {
          setActiveDocId(null);
          setDetailLocation(null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  const draftStateMeta = draftFilters.state !== 'All' ? getStatePortalInfo(draftFilters.state) : undefined;
  const draftDistricts = draftStateMeta?.districts || ['All Districts'];

  const appliedStateMeta = appliedFilters.state !== 'All' ? getStatePortalInfo(appliedFilters.state) : undefined;

  const hasNarrowingFilter = Boolean(
    appliedFilters.search.trim() ||
    appliedFilters.category !== 'All' ||
    appliedFilters.procedureType !== 'All' ||
    appliedFilters.state !== 'All'
  );

  const popularDocs = documents.filter(d => d.is_popular).slice(0, 4);
  const recentDocs = documents.filter(d => d.is_recently_updated).slice(0, 4);

  const getLocalizedCardText = (doc: DocumentGuide) => {
    const tr = language !== 'en' ? doc.translations?.[language] : undefined;
    return {
      name: tr?.name || doc.name,
      summary: tr?.short_summary || doc.short_summary,
      fees: doc.active_state_procedure?.state_fees || tr?.fees || doc.fees,
      time: doc.active_state_procedure?.state_processing_time || tr?.processing_time || doc.processing_time,
    };
  };

  const procLabelMap: Record<string, string> = {
    new: dtDoc('procNew'),
    correction: dtDoc('procCorrection'),
    renewal: dtDoc('procRenewal'),
    duplicate: dtDoc('procDuplicate'),
  };

  const activeChips: { key: keyof FilterState; label: string }[] = [];
  if (appliedFilters.state !== 'All') {
    activeChips.push({ key: 'state', label: `${st('docStateFilterTag')} ${tState(appliedFilters.state)}` });
  }
  if (appliedFilters.district !== 'All Districts' && appliedFilters.state !== 'All') {
    activeChips.push({ key: 'district', label: `${st('docDistrictFilterTag')} ${appliedFilters.district}` });
  }
  if (appliedFilters.category !== 'All') {
    activeChips.push({ key: 'category', label: `${st('docCategoryLabel')}: ${tDocCategory(appliedFilters.category)}` });
  }
  if (appliedFilters.procedureType !== 'All') {
    activeChips.push({
      key: 'procedureType',
      label: `${dtDoc('procedureFilter')}: ${procLabelMap[appliedFilters.procedureType] || appliedFilters.procedureType}`,
    });
  }
  if (appliedFilters.search.trim()) {
    activeChips.push({ key: 'search', label: `${st('docSearchBtn')}: "${appliedFilters.search.trim()}"` });
  }

  return (
    <div className="bg-[#080808] text-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Premium Black & Gold Hero Banner */}
        <section className="bg-[#151515] rounded-3xl overflow-hidden shadow-2xl border border-[#D4AF37]/35">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 p-6 sm:p-10 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F5D76E]">
                <FileText className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                <span>{st('docGuideHeaderBadge')}</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight text-white">
                {dtDoc('moduleTitle')}
              </h1>
              <p className="text-[#B8B8B8] text-sm sm:text-base max-w-2xl leading-relaxed">
                {dtDoc('moduleSubtitle')}
              </p>

              {/* Primary Search & Smart Document Finder */}
              <form
                onSubmit={e => {
                  e.preventDefault();
                  handleApplyFilters();
                }}
                className="pt-2 flex flex-col sm:flex-row gap-2.5"
              >
                <label htmlFor="doc-search-input" className="sr-only">
                  {dtDoc('searchPlaceholder')}
                </label>
                <div className="relative flex-1 flex items-center">
                  <Search className="w-5 h-5 text-[#D4AF37] absolute left-4 pointer-events-none" aria-hidden="true" />
                  <input
                    id="doc-search-input"
                    type="search"
                    value={draftFilters.search}
                    onChange={e => setDraftFilters(prev => ({ ...prev, search: e.target.value }))}
                    placeholder={dtDoc('smartFinderSubtitle')}
                    className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-[#202020] border border-[#D4AF37]/30 text-white placeholder:text-[#8A8A8A] text-sm font-medium focus:outline-none focus:border-[#F5D76E]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3.5 rounded-2xl bg-[#D4AF37] hover:bg-[#F5D76E] text-[#080808] font-extrabold text-xs tracking-wide uppercase transition-colors shrink-0"
                >
                  {st('docSearchBtn')}
                </button>
              </form>

              {/* Smart Document Finder Quick Intents */}
              <div className="pt-1 space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F5D76E]">
                  <Compass className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                  <span>{dtDoc('smartFinderTitle')}:</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    { key: 'docIntentIncome', query: 'Income Certificate' },
                    { key: 'docIntentCaste', query: 'Caste Certificate' },
                    { key: 'docIntentScholarship', query: 'scholarship' },
                    { key: 'docIntentAddress', query: 'Domicile' },
                    { key: 'docIntentBank', query: 'Bank Account' },
                    { key: 'docIntentFarmer', query: 'Kisan Land Record' },
                  ].map(intent => (
                    <button
                      key={intent.key}
                      type="button"
                      onClick={() => handleApplyFilters({ search: intent.query, category: 'All' })}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold border transition-colors ${
                        appliedFilters.search === intent.query
                          ? 'bg-[#D4AF37] text-[#080808] border-[#D4AF37]'
                          : 'bg-[#202020] text-[#B8B8B8] border-[#D4AF37]/25 hover:border-[#F5D76E] hover:text-white'
                      }`}
                    >
                      {st(intent.key)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Privacy & Official Portal Security Notice */}
              <div className="flex items-start gap-2 text-[11px] text-[#B8B8B8] bg-[#080808]/65 border border-[#D4AF37]/20 rounded-xl px-3.5 py-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{dtDoc('securityNotice')}</span>
              </div>
            </div>

            <div className="lg:col-span-5 h-52 sm:h-64 lg:h-full bg-[#202020] relative overflow-hidden border-t lg:border-t-0 lg:border-l border-[#D4AF37]/25">
              {!bannerImgFailed ? (
                <img
                  src="/src/assets/images/document_guide_banner_1796213470108.jpg"
                  alt={dtDoc('moduleTitle')}
                  referrerPolicy="no-referrer"
                  onError={() => setBannerImgFailed(true)}
                  className="w-full h-full object-cover opacity-90"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#151515] to-[#080808]">
                  <FileText className="w-16 h-16 text-[#D4AF37] mb-2" aria-hidden="true" />
                  <p className="text-sm font-bold text-[#F5D76E]">{dtDoc('moduleTitle')}</p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Functional Filter Panel with APPLY FILTERS & RESET FILTERS */}
        <section
          aria-label="Document filters"
          className="bg-[#151515] p-5 sm:p-6 rounded-3xl border border-[#D4AF37]/30 shadow-xl space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#D4AF37]/15 pb-3">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#F5D76E]">
                {st('docFilterHeader')}
              </h2>
            </div>
            {filtersAppliedStatus && (
              <span
                role="status"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/60 text-[#F5D76E] text-xs font-bold w-fit"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                <span>{dtDoc('filtersApplied')}</span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* State Filter */}
            <div>
              <label htmlFor="filter-state" className="block text-[11px] font-bold uppercase text-[#B8B8B8] mb-1.5">
                {dtDoc('selectState')}
              </label>
              <select
                id="filter-state"
                value={draftFilters.state}
                onChange={e =>
                  setDraftFilters(prev => ({
                    ...prev,
                    state: e.target.value,
                    district: 'All Districts',
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4AF37]/30 bg-[#202020] text-sm font-medium text-white focus:outline-none focus:border-[#F5D76E]"
              >
                <option value="All">{st('docAllIndiaCentral')}</option>
                {INDIAN_STATES_AND_UTS.map(s => (
                  <option key={s.state} value={s.state}>
                    {tState(s.state)} {s.type === 'Union Territory' ? st('docUtTag') : st('docStateTag')}
                  </option>
                ))}
              </select>
            </div>

            {/* District Filter */}
            <div>
              <label htmlFor="filter-district" className="block text-[11px] font-bold uppercase text-[#B8B8B8] mb-1.5">
                {dtDoc('selectDistrict')}
              </label>
              <select
                id="filter-district"
                value={draftFilters.district}
                onChange={e => setDraftFilters(prev => ({ ...prev, district: e.target.value }))}
                disabled={draftFilters.state === 'All'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4AF37]/30 bg-[#202020] text-sm font-medium text-white disabled:opacity-45 focus:outline-none focus:border-[#F5D76E]"
              >
                {draftDistricts.map(d => (
                  <option key={d} value={d}>
                    {d === 'All Districts' ? st('officeAllDistrictsOpt') : d}
                  </option>
                ))}
              </select>
            </div>

            {/* Document Category Select */}
            <div>
              <label htmlFor="filter-category" className="block text-[11px] font-bold uppercase text-[#B8B8B8] mb-1.5">
                {st('docCategoryLabel')}
              </label>
              <select
                id="filter-category"
                value={draftFilters.category}
                onChange={e => setDraftFilters(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4AF37]/30 bg-[#202020] text-sm font-medium text-white focus:outline-none focus:border-[#F5D76E]"
              >
                <option value="All">{dtDoc('allCategories')}</option>
                {DOCUMENT_CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>
                    {tDocCategory(cat)}
                  </option>
                ))}
              </select>
            </div>

            {/* Application Type Select */}
            <div>
              <label htmlFor="filter-procedure" className="block text-[11px] font-bold uppercase text-[#B8B8B8] mb-1.5">
                {dtDoc('procedureFilter')}
              </label>
              <select
                id="filter-procedure"
                value={draftFilters.procedureType}
                onChange={e => setDraftFilters(prev => ({ ...prev, procedureType: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4AF37]/30 bg-[#202020] text-sm font-medium text-white focus:outline-none focus:border-[#F5D76E]"
              >
                <option value="All">{dtDoc('procAll')}</option>
                <option value="new">{dtDoc('procNew')}</option>
                <option value="correction">{dtDoc('procCorrection')}</option>
                <option value="renewal">{dtDoc('procRenewal')}</option>
                <option value="duplicate">{dtDoc('procDuplicate')}</option>
              </select>
            </div>

            {/* Preferred Language Select */}
            <div>
              <label htmlFor="filter-language" className="block text-[11px] font-bold uppercase text-[#B8B8B8] mb-1.5">
                {st('docLangLabel')}
              </label>
              <select
                id="filter-language"
                value={draftFilters.language}
                onChange={e => {
                  const newLang = e.target.value;
                  setDraftFilters(prev => ({ ...prev, language: newLang }));
                  setLanguage(newLang);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4AF37]/30 bg-[#202020] text-sm font-medium text-white focus:outline-none focus:border-[#F5D76E]"
              >
                {LANGUAGES.map(l => (
                  <option key={l.code} value={l.code}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Explicit APPLY FILTERS and RESET FILTERS Action Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleApplyFilters()}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] hover:from-[#F5D76E] hover:to-[#D4AF37] text-[#080808] font-extrabold text-xs tracking-wider uppercase shadow-lg shadow-[#D4AF37]/15 inline-flex items-center gap-2 transition-all"
              >
                <Filter className="w-4 h-4" aria-hidden="true" />
                <span>{dtDoc('applyFilters')}</span>
              </button>

              <button
                type="button"
                onClick={handleResetFilters}
                className="px-5 py-3 rounded-xl bg-[#202020] hover:bg-[#2a2a2a] text-white border border-[#D4AF37]/40 font-bold text-xs tracking-wider uppercase inline-flex items-center gap-2 transition-colors"
              >
                <RotateCcw className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                <span>{dtDoc('resetFilters')}</span>
              </button>
            </div>

            <div className="text-xs text-[#B8B8B8] font-semibold">
              {st('docSelectedLocLabel')}{' '}
              <span className="text-[#F5D76E] font-bold">
                {appliedFilters.state === 'All'
                  ? st('docAllIndiaCentral')
                  : `${tState(appliedFilters.state)}${appliedFilters.district !== 'All Districts' ? ` · ${appliedFilters.district}` : ''}`}
              </span>
            </div>
          </div>

          {/* Active Filter Chips Bar */}
          {activeChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#D4AF37]/15">
              <span className="text-[11px] font-bold uppercase text-[#B8B8B8]">{st('docActiveFiltersLabel')}</span>
              {activeChips.map(chip => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => removeActiveChip(chip.key)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#202020] border border-[#D4AF37]/50 text-[#F5D76E] text-xs font-semibold hover:bg-[#D4AF37] hover:text-[#080808] transition-colors"
                >
                  <span>{chip.label}</span>
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}

          {/* Selected State Portal Quick Info */}
          {appliedStateMeta && (
            <div className="p-4 rounded-2xl bg-[#202020] border border-[#D4AF37]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2.5 text-white">
                <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                <span>
                  {st('docDynamicRulesActive')} <strong className="text-[#F5D76E]">{tState(appliedFilters.state)}</strong>
                  {appliedFilters.district !== 'All Districts' ? ` (${appliedFilters.district})` : ''} ·{' '}
                  <strong className="text-[#F5D76E]">{appliedStateMeta.portalName}</strong> ({appliedStateMeta.kendraName})
                </span>
              </div>
              <a
                href={appliedStateMeta.portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#F5D76E] hover:text-white underline whitespace-nowrap shrink-0 inline-flex items-center gap-1"
              >
                <span>{st('docOpenStatePortal')}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {/* 14 Categories Quick Strip (clicking updates & applies immediately) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1" role="tablist" aria-label={st('docCategoryLabel')}>
            <button
              role="tab"
              aria-selected={appliedFilters.category === 'All'}
              onClick={() => handleApplyFilters({ category: 'All' })}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors border ${
                appliedFilters.category === 'All'
                  ? 'bg-[#D4AF37] text-[#080808] border-[#D4AF37]'
                  : 'bg-[#202020] text-[#B8B8B8] border-[#D4AF37]/20 hover:border-[#D4AF37]/60 hover:text-white'
              }`}
            >
              {dtDoc('allCategories')}
            </button>
            {DOCUMENT_CATEGORIES.map(cat => (
              <button
                key={cat}
                role="tab"
                aria-selected={appliedFilters.category === cat}
                onClick={() => handleApplyFilters({ category: cat })}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors border ${
                  appliedFilters.category === cat
                    ? 'bg-[#D4AF37] text-[#080808] border-[#D4AF37]'
                    : 'bg-[#202020] text-[#B8B8B8] border-[#D4AF37]/20 hover:border-[#D4AF37]/60 hover:text-white'
                }`}
              >
                {tDocCategory(cat)}
              </button>
            ))}
          </div>
        </section>

        {/* Popular & Recently Updated Highlights (shown when unfiltered browse view is active) */}
        {!hasNarrowingFilter && !loading && popularDocs.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-[#151515] p-5 rounded-2xl border border-[#D4AF37]/25 shadow-lg space-y-3">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#F5D76E] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                <span>{dtDoc('popularDocs')}</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {popularDocs.map(doc => {
                  const text = getLocalizedCardText(doc);
                  return (
                    <button
                      key={doc.id}
                      onClick={() => {
                        setActiveDocId(doc.id);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="p-3.5 rounded-xl bg-[#202020] border border-[#D4AF37]/20 hover:border-[#F5D76E] text-left transition-all flex items-center justify-between gap-2 group"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate group-hover:text-[#F5D76E]">
                          {text.name}
                        </p>
                        <p className="text-[11px] text-[#B8B8B8] truncate">{tDocCategory(doc.category)}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#D4AF37] group-hover:translate-x-0.5 transition-transform shrink-0" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="bg-[#151515] p-5 rounded-2xl border border-[#D4AF37]/25 shadow-lg space-y-3">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#F5D76E] flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                <span>{dtDoc('recentlyUpdated')}</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {recentDocs.map(doc => {
                  const text = getLocalizedCardText(doc);
                  return (
                    <button
                      key={doc.id}
                      onClick={() => {
                        setActiveDocId(doc.id);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="p-3.5 rounded-xl bg-[#202020] border border-[#D4AF37]/20 hover:border-[#F5D76E] text-left transition-all flex items-center justify-between gap-2 group"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate group-hover:text-[#F5D76E]">
                          {text.name}
                        </p>
                        <p className="text-[11px] text-[#B8B8B8]">{st('docVerifiedCountPrefix')} {doc.last_verified}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#D4AF37] group-hover:translate-x-0.5 transition-transform shrink-0" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* Main Document Directory Grid */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-xl font-extrabold text-white">
              {dtDoc('allDocuments')}
            </h2>
            <div className="flex items-center gap-2 flex-wrap">
              {translatingCards && language !== 'en' && (
                <span className="px-3 py-1.5 rounded-xl bg-[#202020] border border-[#D4AF37]/30 text-[11px] font-bold text-[#F5D76E]">
                  {st('docTranslatingCards')}
                </span>
              )}
              <span className="px-3.5 py-1.5 rounded-xl bg-[#151515] border border-[#D4AF37]/40 text-xs font-bold text-[#F5D76E] w-fit">
                {loading ? st('docLoadingText') : `${documents.length} ${dtDoc('matchingDocs')}`}
              </span>
            </div>
          </div>

          {language !== 'en' && !translatingCards && batchTranslateError && (
            <div className="px-4 py-3 rounded-xl bg-amber-950/40 border border-amber-500/40 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{st('translationUnavailableNotice')}</span>
              </div>
              <button
                type="button"
                onClick={() => runBatchTranslate(true)}
                className="px-3 py-1.5 rounded-lg bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/40 text-[#F5D76E] font-bold inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-3 h-3" />
                <span>{st('retryTranslationBtn')}</span>
              </button>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(n => (
                <div key={n} className="h-72 bg-[#151515] rounded-2xl border border-[#D4AF37]/20 opacity-60 p-5" />
              ))}
            </div>
          ) : documents.length === 0 ? (
            <div className="bg-[#151515] rounded-2xl border border-[#D4AF37]/30 p-12 text-center space-y-3">
              <FileText className="w-10 h-10 text-[#D4AF37] mx-auto" aria-hidden="true" />
              <h3 className="text-base font-bold text-white">{st('docNoMatchTitle')}</h3>
              <p className="text-sm text-[#B8B8B8]">
                {st('docNoMatchSub')}
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-5 py-2.5 bg-[#D4AF37] hover:bg-[#F5D76E] text-[#080808] text-xs font-extrabold rounded-xl"
              >
                {st('docClearFiltersBtn')}
              </button>
            </div>
          ) : (
            <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {documents.slice(0, visibleCount).map(doc => {
                const text = getLocalizedCardText(doc);
                return (
                  <article
                    key={doc.id}
                    onClick={() => {
                      setActiveDocId(doc.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveDocId(doc.id);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`${dtDoc('openGuideLabel')}: ${text.name}`}
                    className="bg-[#151515] rounded-2xl border border-[#D4AF37]/25 hover:border-[#F5D76E] hover:bg-[#1a1a1a] hover:shadow-2xl hover:shadow-[#D4AF37]/10 transition-all cursor-pointer flex flex-col justify-between p-5 group focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  >
                    <div className="space-y-3.5">
                      <DocumentSamplePreview
                        sampleType={doc.sample_type}
                        documentName={text.name}
                        sampleImageUrl={doc.sample_image_url}
                        language={language}
                        compact
                      />

                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                        <span className="text-[#F5D76E] font-bold truncate">
                          {tDocCategory(doc.category)}
                        </span>
                        {doc.verification_status === 'Verified' ? (
                          <span className="inline-flex items-center gap-1 text-emerald-400 shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            {dtDoc('verified')}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-400 shrink-0">
                            <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                            {dtDoc('verificationPending')}
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 className="text-base font-extrabold text-white group-hover:text-[#F5D76E] transition-colors leading-snug">
                          {text.name}
                        </h3>
                        <p className="text-xs text-[#B8B8B8] mt-1 line-clamp-2 leading-relaxed">
                          {text.summary}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-[#D4AF37]/15 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-[#B8B8B8]">
                        <span className="px-2 py-0.5 rounded bg-[#202020] border border-[#D4AF37]/20 text-[#F5D76E] truncate">
                          {doc.is_state_dependent ? dtDoc('stateRuleActiveBadge') : dtDoc('centralRuleBadge')}
                        </span>
                        {doc.min_age_requirement && (
                          <span className="truncate text-[#B8B8B8]">{tDynamic(doc.min_age_requirement)}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#B8B8B8] truncate">
                        <IndianRupee className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" aria-hidden="true" />
                        <span className="truncate">{text.fees}</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-semibold">
                        <span className="flex items-center gap-1 text-[#B8B8B8] truncate max-w-[65%]">
                          <Clock className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" aria-hidden="true" />
                          <span className="truncate">{text.time}</span>
                        </span>
                        <span className="text-[#F5D76E] font-extrabold group-hover:translate-x-0.5 transition-transform whitespace-nowrap">
                          {dtDoc('openGuideLabel')} →
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            {documents.length > visibleCount && (
              <div className="pt-4 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount(prev => prev + 48)}
                  className="px-6 py-3 rounded-2xl bg-[#202020] hover:bg-[#D4AF37] text-[#F5D76E] hover:text-[#080808] border border-[#D4AF37]/50 text-xs font-extrabold uppercase tracking-wider transition-colors"
                >
                  {st('docLoadMoreBtn')} ({visibleCount} / {documents.length})
                </button>
              </div>
            )}
            </>
          )}
        </section>

        {/* Required Developer Branding Footer at Bottom of Document Module */}
        <footer className="pt-8 mt-8 border-t border-[#D4AF37]/30 bg-[#080808] text-center">
          <p className="text-sm font-bold tracking-widest uppercase text-[#F5D76E]">
            {dtDoc('developerCredit')}
          </p>
        </footer>
      </div>
    </div>
  );
};
