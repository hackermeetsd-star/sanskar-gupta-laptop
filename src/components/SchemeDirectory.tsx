import React, { useState, useEffect, useRef } from 'react';
import { Scheme, SchemeStats, PaginatedSchemesResponse } from '../types';
import { SCHEME_CATEGORIES } from '../data/schemeCategories';
import { INDIAN_STATES_AND_UTS } from '../data/indianStatesDistricts';
import { useSchemeTranslation } from '../context/SchemeTranslationContext';
import {
  Search,
  ExternalLink,
  Bookmark,
  Check,
  FileText,
  Scale,
  RotateCcw,
  SlidersHorizontal,
  MapPin,
  Clock,
  X,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Database as DbIcon,
  Languages,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';

interface SchemeDirectoryProps {
  onSelectScheme: (scheme: Scheme) => void;
  onSaveScheme: (schemeId: string) => void;
  savedSchemeIds: string[];
  language: string;
  initialCategory?: string;
  initialState?: string;
  initialSearch?: string;
  navigationToken?: number;
  recentlyViewed?: Scheme[];
  stats?: SchemeStats;
}

interface FilterState {
  search: string;
  state: string;
  stateOnly: boolean;
  category: string;
  ageGroup: string;
  gender: string;
  targetRole: string;
  maxIncome: string;
  type: string;
  applicationStatus: string;
}

const DEFAULT_FILTERS: FilterState = {
  search: '',
  state: 'All',
  stateOnly: false,
  category: 'All',
  ageGroup: 'All',
  gender: 'All',
  targetRole: 'All',
  maxIncome: '0',
  type: 'All',
  applicationStatus: 'All',
};

function safeUrl(url?: string): string {
  if (!url) return 'https://www.myscheme.gov.in/';
  try {
    const u = new URL(url);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : 'https://www.myscheme.gov.in/';
  } catch {
    return 'https://www.myscheme.gov.in/';
  }
}

export const SchemeDirectory: React.FC<SchemeDirectoryProps> = ({
  onSelectScheme,
  onSaveScheme,
  savedSchemeIds,
  language,
  initialCategory = 'All',
  initialState = 'All',
  initialSearch = '',
  navigationToken = 0,
  recentlyViewed = [],
  stats: propStats,
}) => {
  const {
    st,
    tCategory,
    tState,
    getTranslatedScheme,
    ensureSchemesCardTranslations,
    batchTranslating,
    batchError,
  } = useSchemeTranslation();

  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [localStats, setLocalStats] = useState<SchemeStats>(
    propStats || {
      total: 0,
      central: 0,
      states: 0,
      states_count: 36,
      categories_count: 35,
      documents_total: 37,
    }
  );
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(24);
  const [totalResults, setTotalResults] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [showAllStates, setShowAllStates] = useState(false);

  const resultsTopRef = useRef<HTMLDivElement>(null);

  const [draftFilters, setDraftFilters] = useState<FilterState>({
    ...DEFAULT_FILTERS,
    category: initialCategory || 'All',
    state: initialState || 'All',
    search: initialSearch || '',
  });
  const [appliedFilters, setAppliedFilters] = useState<FilterState>({
    ...DEFAULT_FILTERS,
    category: initialCategory || 'All',
    state: initialState || 'All',
    search: initialSearch || '',
  });

  const [compareList, setCompareList] = useState<Scheme[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  useEffect(() => {
    if (propStats && propStats.total > 0) {
      setLocalStats(propStats);
    } else {
      fetch('/api/stats')
        .then(r => r.json())
        .then(data => {
          if (data && typeof data.total === 'number') setLocalStats(data);
        })
        .catch(() => {});
    }
  }, [propStats]);

  useEffect(() => {
    if (navigationToken > 0) {
      const next: FilterState = {
        ...DEFAULT_FILTERS,
        category: initialCategory || 'All',
        state: initialState || 'All',
        search: initialSearch || '',
      };
      setDraftFilters(next);
      setAppliedFilters(next);
      setPage(1);
      return;
    }
    if (initialCategory) {
      setDraftFilters(prev => ({ ...prev, category: initialCategory }));
      setAppliedFilters(prev => ({ ...prev, category: initialCategory }));
      setPage(1);
    }
  }, [initialCategory, initialState, initialSearch, navigationToken]);

  useEffect(() => {
    fetchSchemes(appliedFilters, page, pageSize);
  }, [appliedFilters, page, pageSize]);

  useEffect(() => {
    if (language === 'en') return;
    const combined = [...schemes, ...recentlyViewed, ...compareList];
    if (combined.length > 0) {
      ensureSchemesCardTranslations(combined);
    }
  }, [schemes, recentlyViewed, compareList, language, ensureSchemesCardTranslations]);

  const fetchSchemes = async (filters: FilterState, currentPage: number, currentLimit: number) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('paginated', 'true');
      params.append('page', String(currentPage));
      params.append('limit', String(currentLimit));
      if (filters.category !== 'All') params.append('category', filters.category);
      if (filters.state !== 'All') params.append('state', filters.state);
      if (filters.stateOnly && filters.state !== 'All' && filters.state !== 'Central') {
        params.append('stateOnly', 'true');
      }
      if (filters.type !== 'All') params.append('type', filters.type);
      if (filters.ageGroup !== 'All') params.append('ageGroup', filters.ageGroup);
      if (filters.gender !== 'All') params.append('gender', filters.gender);
      if (filters.targetRole !== 'All') params.append('targetRole', filters.targetRole);
      if (filters.maxIncome !== '0') params.append('maxIncome', filters.maxIncome);
      if (filters.applicationStatus !== 'All') params.append('applicationStatus', filters.applicationStatus);
      if (filters.search.trim()) params.append('search', filters.search.trim());

      const res = await fetch(`/api/schemes?${params.toString()}`);
      const data: PaginatedSchemesResponse | Scheme[] = await res.json();
      if (Array.isArray(data)) {
        setSchemes(data);
        setTotalResults(data.length);
        setTotalPages(1);
      } else {
        setSchemes(Array.isArray(data.items) ? data.items : []);
        setTotalResults(data.total || 0);
        setTotalPages(data.totalPages || 1);
      }
    } catch (err) {
      console.error('Failed to fetch schemes', err);
      setSchemes([]);
      setTotalResults(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyFilters = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setPage(1);
    setAppliedFilters({ ...draftFilters });
  };

  const handleResetFilters = () => {
    setPage(1);
    setDraftFilters({ ...DEFAULT_FILTERS });
    setAppliedFilters({ ...DEFAULT_FILTERS });
  };

  const handleStateExplorerSelect = (stateName: string) => {
    const isSpecificState = stateName !== 'All' && stateName !== 'Central';
    const next = {
      ...draftFilters,
      state: stateName,
      stateOnly: isSpecificState,
      type: stateName === 'Central' ? 'Central' : 'All',
    };
    setPage(1);
    setDraftFilters(next);
    setAppliedFilters(next);
  };

  const goToPage = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    setPage(clamped);
    resultsTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const toggleCompare = (scheme: Scheme) => {
    setCompareList(prev => {
      const exists = prev.some(item => item.id === scheme.id);
      if (exists) return prev.filter(item => item.id !== scheme.id);
      if (prev.length >= 3) {
        return [...prev.slice(1), scheme];
      }
      return [...prev, scheme];
    });
  };

  const allRegionNames = ['All', 'Central', ...INDIAN_STATES_AND_UTS.map(s => s.state)];
  const visibleRegions = showAllStates ? allRegionNames : allRegionNames.slice(0, 14);
  const selectedStateInfo = INDIAN_STATES_AND_UTS.find(s => s.state === appliedFilters.state);
  const activeFilterCount = [
    appliedFilters.search.trim() !== '',
    appliedFilters.state !== 'All',
    appliedFilters.category !== 'All',
    appliedFilters.ageGroup !== 'All',
    appliedFilters.gender !== 'All',
    appliedFilters.targetRole !== 'All',
    appliedFilters.maxIncome !== '0',
    appliedFilters.type !== 'All',
    appliedFilters.applicationStatus !== 'All',
  ].filter(Boolean).length;

  const startItem = totalResults === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(totalResults, page * pageSize);

  const pageNumbers: (number | 'ellipsis')[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pageNumbers.push(i);
  } else {
    pageNumbers.push(1);
    if (page > 3) pageNumbers.push('ellipsis');
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) {
      pageNumbers.push(i);
    }
    if (page < totalPages - 2) pageNumbers.push('ellipsis');
    pageNumbers.push(totalPages);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
            {st('dirBadge')}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white mt-1">
            {st('dirTitle')}
          </h1>
          <p className="text-[#B8B8B8] text-sm mt-1.5">
            {st('dirSubtitle')}
          </p>
        </div>

        <div className="bg-[#171717] border border-[#D4AF37]/30 rounded-2xl px-5 py-3 flex items-center gap-4 shrink-0">
          <div>
            <div className="text-xs text-[#B8B8B8] uppercase font-semibold">{st('matchedRecords')}</div>
            <div className="text-xl font-extrabold text-[#F5D76E] font-mono tabular-nums">
              {totalResults.toLocaleString('en-IN')} <span className="text-xs font-normal text-[#B8B8B8]">{st('schemesWord')}</span>
            </div>
          </div>
          {compareList.length > 0 && (
            <button
              onClick={() => setIsCompareOpen(true)}
              className="px-4 py-2 bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] text-xs font-extrabold rounded-xl flex items-center gap-1.5"
            >
              <Scale className="w-3.5 h-3.5" />
              <span>{st('compareBtn')} ({compareList.length}/3)</span>
            </button>
          )}
        </div>
      </div>

      {/* Visible Database Statistics Bar */}
      <section aria-label="Database Statistics" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="bg-[#111111] border border-[#D4AF37]/35 rounded-2xl p-4 flex items-center gap-3">
          <DbIcon className="w-5 h-5 text-[#F5D76E] shrink-0" aria-hidden="true" />
          <div>
            <div className="text-[11px] uppercase tracking-wider text-[#B8B8B8] font-semibold">{st('totalSchemes')}</div>
            <div className="text-xl font-extrabold text-[#F5D76E] font-mono tabular-nums">
              {localStats.total.toLocaleString('en-IN')}
            </div>
          </div>
        </div>
        <div className="bg-[#111111] border border-[#D4AF37]/25 rounded-2xl p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#B8B8B8] font-semibold">{st('centralGovt')}</div>
          <div className="text-xl font-extrabold text-white font-mono tabular-nums mt-0.5">
            {localStats.central.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="bg-[#111111] border border-[#D4AF37]/25 rounded-2xl p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#B8B8B8] font-semibold">{st('stateUtSchemes')}</div>
          <div className="text-xl font-extrabold text-[#D4AF37] font-mono tabular-nums mt-0.5">
            {localStats.states.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="bg-[#111111] border border-[#D4AF37]/25 rounded-2xl p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#B8B8B8] font-semibold">{st('statesUtsCovered')}</div>
          <div className="text-xl font-extrabold text-white font-mono tabular-nums mt-0.5">
            {localStats.states_count}
          </div>
        </div>
        <div className="col-span-2 sm:col-span-1 bg-[#111111] border border-[#D4AF37]/25 rounded-2xl p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#B8B8B8] font-semibold">{st('categoriesCovered')}</div>
          <div className="text-xl font-extrabold text-[#F5D76E] font-mono tabular-nums mt-0.5">
            {localStats.categories_count || SCHEME_CATEGORIES.length}
          </div>
        </div>
      </section>

      {/* State-Wise Government Scheme Explorer */}
      <section aria-label="State-Wise Government Scheme Explorer" className="bg-[#111111] rounded-2xl border border-[#D4AF37]/25 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              {st('stateExplorerTitle')}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {selectedStateInfo && (
              <>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#B8B8B8] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!appliedFilters.stateOnly}
                    onChange={e => {
                      const stateOnlyVal = !e.target.checked;
                      setPage(1);
                      setDraftFilters(prev => ({ ...prev, stateOnly: stateOnlyVal }));
                      setAppliedFilters(prev => ({ ...prev, stateOnly: stateOnlyVal }));
                    }}
                    className="accent-[#D4AF37]"
                  />
                  <span>{st('includeCentralCheckbox')}</span>
                </label>

                <a
                  href={safeUrl(selectedStateInfo.portalUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-[#F5D76E] hover:underline inline-flex items-center gap-1"
                >
                  <span>{selectedStateInfo.portalName}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </>
            )}

            <button
              type="button"
              onClick={() => setShowAllStates(s => !s)}
              className="text-xs font-bold text-[#D4AF37] hover:text-[#F5D76E] underline"
            >
              {showAllStates ? st('showFewerRegions') : st('viewAll36Regions')}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {visibleRegions.map(regionKey => {
            const active = appliedFilters.state === regionKey;
            const stCount =
              regionKey === 'All'
                ? localStats.total
                : regionKey === 'Central'
                  ? localStats.central
                  : localStats.byState?.[regionKey];
            const label =
              regionKey === 'All'
                ? st('allIndiaShort')
                : regionKey === 'Central'
                  ? st('centralGovtShort')
                  : tState(regionKey);
            return (
              <button
                key={regionKey}
                type="button"
                onClick={() => handleStateExplorerSelect(regionKey)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] border-[#F5D76E] font-bold'
                    : 'bg-[#171717] text-[#B8B8B8] border-[#D4AF37]/20 hover:text-white hover:border-[#D4AF37]/50'
                }`}
              >
                <span>{label}</span>
                {stCount !== undefined && stCount > 0 && (
                  <span className={`font-mono text-[10px] tabular-nums ${active ? 'text-[#080808]/80' : 'text-[#D4AF37]'}`}>
                    ({stCount.toLocaleString('en-IN')})
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Advanced Search & Filters Panel */}
      <form
        onSubmit={handleApplyFilters}
        className="bg-[#111111] rounded-2xl border border-[#D4AF37]/25 p-6 shadow-xl space-y-5"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F5D76E]">
            <SlidersHorizontal className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
            <span>{st('searchFiltersTitle')}</span>
          </div>
          {activeFilterCount > 0 && (
            <span className="text-xs text-[#B8B8B8]">
              {activeFilterCount} {activeFilterCount > 1 ? st('activeFilterPlural') : st('activeFilterSingular')}
            </span>
          )}
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-[#D4AF37]" aria-hidden="true" />
          <input
            type="text"
            placeholder={st('searchPlaceholder')}
            value={draftFilters.search}
            onChange={e => setDraftFilters(prev => ({ ...prev, search: e.target.value }))}
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-[#171717] border border-[#D4AF37]/30 focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] text-white placeholder-[#B8B8B8]/70 text-sm font-medium outline-none"
          />
        </div>

        {/* Multi-Filter Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#B8B8B8] mb-1.5">
              {st('filterStateLabel')}
            </label>
            <select
              value={draftFilters.state}
              onChange={e => setDraftFilters(prev => ({ ...prev, state: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-xl bg-[#171717] border border-[#D4AF37]/25 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
            >
              <option value="All">{st('allIndiaOption')}</option>
              <option value="Central">{st('centralOnlyOption')}</option>
              {INDIAN_STATES_AND_UTS.map(s => (
                <option key={s.state} value={s.state}>
                  {tState(s.state)} ({s.type === 'Union Territory' ? st('utShort') : st('stateWordShort')})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#B8B8B8] mb-1.5">
              {st('filterCategoryLabel')} ({SCHEME_CATEGORIES.length})
            </label>
            <select
              value={draftFilters.category}
              onChange={e => setDraftFilters(prev => ({ ...prev, category: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-xl bg-[#171717] border border-[#D4AF37]/25 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
            >
              <option value="All">{st('allCategoriesOption')} ({SCHEME_CATEGORIES.length})</option>
              {SCHEME_CATEGORIES.map(c => {
                const cnt = localStats.byCategory?.[c];
                return (
                  <option key={c} value={c}>
                    {tCategory(c)}{cnt !== undefined ? ` (${cnt})` : ''}
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#B8B8B8] mb-1.5">
              {st('filterRoleLabel')}
            </label>
            <select
              value={draftFilters.targetRole}
              onChange={e => setDraftFilters(prev => ({ ...prev, targetRole: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-xl bg-[#171717] border border-[#D4AF37]/25 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
            >
              <option value="All">{st('allCitizensOption')}</option>
              <option value="Student">{st('roleStudent')}</option>
              <option value="Farmer">{st('roleFarmer')}</option>
              <option value="Woman">{st('roleWoman')}</option>
              <option value="Senior Citizen">{st('roleSenior')}</option>
              <option value="Worker">{st('roleWorker')}</option>
              <option value="Entrepreneur">{st('roleEntrepreneur')}</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#B8B8B8] mb-1.5">
              {st('filterAgeLabel')}
            </label>
            <select
              value={draftFilters.ageGroup}
              onChange={e => setDraftFilters(prev => ({ ...prev, ageGroup: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-xl bg-[#171717] border border-[#D4AF37]/25 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
            >
              <option value="All">{st('allAgesOption')}</option>
              <option value="child">{st('ageChild')}</option>
              <option value="youth">{st('ageYouth')}</option>
              <option value="adult">{st('ageAdult')}</option>
              <option value="senior">{st('ageSenior')}</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#B8B8B8] mb-1.5">
              {st('filterGenderLabel')}
            </label>
            <select
              value={draftFilters.gender}
              onChange={e => setDraftFilters(prev => ({ ...prev, gender: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-xl bg-[#171717] border border-[#D4AF37]/25 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
            >
              <option value="All">{st('allGendersOption')}</option>
              <option value="Female">{st('genderFemale')}</option>
              <option value="Male">{st('genderMale')}</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#B8B8B8] mb-1.5">
              {st('filterIncomeLabel')}
            </label>
            <select
              value={draftFilters.maxIncome}
              onChange={e => setDraftFilters(prev => ({ ...prev, maxIncome: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-xl bg-[#171717] border border-[#D4AF37]/25 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
            >
              <option value="0">{st('anyIncomeOption')}</option>
              <option value="100000">{st('incomeUpTo1L')}</option>
              <option value="250000">{st('incomeUpTo25L')}</option>
              <option value="500000">{st('incomeUpTo5L')}</option>
              <option value="800000">{st('incomeUpTo8L')}</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#B8B8B8] mb-1.5">
              {st('filterGovLevelLabel')}
            </label>
            <select
              value={draftFilters.type}
              onChange={e => setDraftFilters(prev => ({ ...prev, type: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-xl bg-[#171717] border border-[#D4AF37]/25 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
            >
              <option value="All">{st('govBothOption')}</option>
              <option value="Central">{st('govCentralOption')}</option>
              <option value="State">{st('govStateOption')}</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#B8B8B8] mb-1.5">
              {st('filterStatusLabel')}
            </label>
            <select
              value={draftFilters.applicationStatus}
              onChange={e => setDraftFilters(prev => ({ ...prev, applicationStatus: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-xl bg-[#171717] border border-[#D4AF37]/25 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
            >
              <option value="All">{st('allStatusesOption')}</option>
              <option value="Open">{st('statusOpenOption')}</option>
              <option value="Closed">{st('statusClosedOption')}</option>
            </select>
          </div>
        </div>

        {/* Apply & Reset Buttons */}
        <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t border-[#D4AF37]/15">
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-5 py-2.5 rounded-xl bg-[#171717] hover:bg-[#242424] border border-[#D4AF37]/30 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>{st('resetFilters')}</span>
          </button>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] hover:brightness-110 text-[#080808] text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 shadow-md transition-all"
          >
            <Search className="w-3.5 h-3.5 text-[#080808]" />
            <span>{st('applyFilters')}</span>
          </button>
        </div>
      </form>

      {/* Recently Viewed Strip */}
      {recentlyViewed.length > 0 && (
        <section aria-label="Recently Viewed Schemes" className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F5D76E]">
            <Clock className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
            <span>{st('recentlyViewedTitle')}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {recentlyViewed.slice(0, 4).map(item => {
              const trItem = getTranslatedScheme(item);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectScheme(item)}
                  className="text-left p-3.5 rounded-xl bg-[#111111] border border-[#D4AF37]/25 hover:border-[#F5D76E] transition-all group"
                >
                  <div className="text-[11px] text-[#D4AF37] font-semibold">
                    {trItem.type} · {trItem.state_applicability}
                  </div>
                  <div className="text-sm font-bold text-white group-hover:text-[#F5D76E] line-clamp-1 mt-0.5">
                    {trItem.title}
                  </div>
                  <div className="text-[11px] text-[#B8B8B8] mt-1 line-clamp-1">
                    {trItem.financial_amount || trItem.category}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Results Bar + Page Size */}
      <div ref={resultsTopRef} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#111111] border border-[#D4AF37]/20 rounded-2xl px-5 py-3">
        <div className="text-xs sm:text-sm text-[#B8B8B8]">
          {st('showingLabel')} <span className="font-mono font-bold text-white">{startItem.toLocaleString('en-IN')}–{endItem.toLocaleString('en-IN')}</span> {st('ofLabel')}{' '}
          <span className="font-mono font-bold text-[#F5D76E]">{totalResults.toLocaleString('en-IN')}</span> {st('verifiedSchemesLower')}
          {appliedFilters.state !== 'All' && (
            <span className="text-[#D4AF37] font-semibold">
              {' '}· {tState(appliedFilters.state)}{appliedFilters.stateOnly ? ` ${st('stateOnlyTag')}` : ''}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-[#B8B8B8]">{st('perPageLabel')}</span>
          {[12, 24, 48].map(sz => (
            <button
              key={sz}
              type="button"
              onClick={() => {
                setPage(1);
                setPageSize(sz);
              }}
              className={`px-2.5 py-1 rounded-lg font-mono font-bold border transition-colors ${
                pageSize === sz
                  ? 'bg-[#D4AF37] text-[#080808] border-[#F5D76E]'
                  : 'bg-[#171717] text-[#B8B8B8] border-[#D4AF37]/20 hover:text-white'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Translation Status / Error Notice */}
      {language !== 'en' && batchTranslating && (
        <div className="px-4 py-3 rounded-xl bg-[#111111] border border-[#D4AF37]/35 text-xs text-[#F5D76E] flex items-center gap-2.5">
          <Languages className="w-4 h-4 text-[#D4AF37] shrink-0" />
          <span>{st('translatingSchemesNote')}</span>
        </div>
      )}

      {language !== 'en' && !batchTranslating && batchError && (
        <div className="px-4 py-3 rounded-xl bg-amber-950/40 border border-amber-500/40 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{st('translationUnavailableNotice')}</span>
          </div>
          <button
            type="button"
            onClick={() => ensureSchemesCardTranslations(schemes, true)}
            className="px-3 py-1.5 rounded-lg bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/40 text-[#F5D76E] font-bold inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-3 h-3" />
            <span>{st('retryTranslationBtn')}</span>
          </button>
        </div>
      )}

      {/* Schemes Grid */}
      {loading ? (
        <div className="py-20 text-center text-[#B8B8B8] font-medium bg-[#111111] rounded-3xl border border-[#D4AF37]/20">
          {st('loadingSchemes')}
        </div>
      ) : schemes.length === 0 ? (
        <div className="py-20 text-center bg-[#111111] rounded-3xl border border-[#D4AF37]/25 px-6">
          <FileText className="w-12 h-12 text-[#D4AF37]/60 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">
            {st('noSchemesFound')}
          </h3>
          <p className="text-sm text-[#B8B8B8] mt-1 max-w-md mx-auto">
            {st('noSchemesFoundSub')}
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] text-xs font-extrabold uppercase"
          >
            {st('resetAllFilters')}
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {schemes.map(scheme => {
              const displayScheme = getTranslatedScheme(scheme);
              const isSaved = savedSchemeIds.includes(scheme.id);
              const isCompared = compareList.some(c => c.id === scheme.id);
              return (
                <article
                  key={scheme.id}
                  className="bg-[#171717] rounded-2xl border border-[#D4AF37]/25 hover:border-[#D4AF37]/70 shadow-lg transition-all p-6 flex flex-col justify-between group"
                >
                  <div>
                    {/* Zero-pill clean metadata row */}
                    <div className="flex items-center justify-between gap-2 text-xs text-[#B8B8B8] mb-3">
                      <div className="truncate">
                        <span className="font-bold text-[#F5D76E]">{displayScheme.type}</span>
                        <span className="mx-1.5 text-[#D4AF37]/60">·</span>
                        <span>{displayScheme.state_applicability}</span>
                      </div>
                      <span className={`shrink-0 text-[11px] font-bold ${scheme.application_status === 'Closed' ? 'text-rose-400' : 'text-[#F5D76E]'}`}>
                        {displayScheme.application_status || st('statusOpenOption')}
                      </span>
                    </div>

                    <div className="text-[11px] font-semibold text-[#D4AF37] mb-1 truncate">
                      {displayScheme.category}
                      {displayScheme.subcategory && displayScheme.subcategory !== displayScheme.category ? ` · ${displayScheme.subcategory}` : ''}
                    </div>

                    <h3
                      onClick={() => onSelectScheme(scheme)}
                      className="text-lg font-bold text-white group-hover:text-[#F5D76E] cursor-pointer transition-colors line-clamp-2 leading-snug"
                    >
                      {displayScheme.title}
                    </h3>

                    <p className="text-xs text-[#B8B8B8] mt-1 font-medium line-clamp-1">{displayScheme.department}</p>

                    <p className="text-sm text-[#B8B8B8] mt-3 line-clamp-2 leading-relaxed">
                      {displayScheme.description}
                    </p>

                    {/* Eligibility Preview */}
                    <div className="mt-3 pt-3 border-t border-[#D4AF37]/15 text-xs text-[#B8B8B8]">
                      <span className="font-semibold text-white">{st('eligibilityLabel')} </span>
                      <span className="line-clamp-2">
                        {displayScheme.eligibility_summary || `${scheme.min_age}–${scheme.max_age} ${st('yearsWord')} · ${displayScheme.gender_req} · ${displayScheme.occupation_req}`}
                      </span>
                    </div>

                    {/* Benefits Highlight */}
                    <div className="mt-3 p-3.5 bg-[#111111] border border-[#D4AF37]/25 rounded-xl">
                      <span className="text-[10px] font-bold text-[#D4AF37] uppercase tracking-wider">{st('keyBenefitLabel')}</span>
                      <p className="text-sm font-extrabold text-[#F5D76E] mt-0.5 line-clamp-1">
                        {displayScheme.financial_amount || st('govWelfareSupport')}
                      </p>
                      <p className="text-xs text-[#B8B8B8] mt-1 line-clamp-2">{displayScheme.benefits}</p>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="pt-5 mt-5 border-t border-[#D4AF37]/15 space-y-2.5">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectScheme(scheme)}
                        className="flex-1 px-3.5 py-2.5 text-xs font-bold text-white bg-[#111111] hover:bg-[#222222] border border-[#D4AF37]/30 rounded-xl transition-colors"
                      >
                        {st('viewDetailsBtn')}
                      </button>

                      <a
                        href={safeUrl(scheme.official_link)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 px-3.5 py-2.5 text-xs font-extrabold text-[#080808] bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] hover:brightness-110 rounded-xl transition-all inline-flex items-center justify-center gap-1.5"
                      >
                        <span>{st('applyNowBtn')}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSaveScheme(scheme.id)}
                        className={`flex-1 py-2 px-3 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                          isSaved
                            ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#F5D76E]'
                            : 'bg-[#111111] border-[#D4AF37]/20 text-[#B8B8B8] hover:text-white'
                        }`}
                      >
                        {isSaved ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                        <span>{isSaved ? st('bookmarkedBtn') : st('bookmarkBtn')}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleCompare(scheme)}
                        className={`flex-1 py-2 px-3 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                          isCompared
                            ? 'bg-[#D4AF37]/20 border-[#F5D76E] text-[#F5D76E]'
                            : 'bg-[#111111] border-[#D4AF37]/20 text-[#B8B8B8] hover:text-white'
                        }`}
                      >
                        <Scale className="w-3.5 h-3.5" />
                        <span>{isCompared ? st('selectedCompareBtn') : st('selectCompareBtn')}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <nav aria-label="Scheme directory pagination" className="flex flex-wrap items-center justify-between gap-4 bg-[#111111] border border-[#D4AF37]/25 rounded-2xl p-4">
              <div className="text-xs text-[#B8B8B8] font-mono">
                {st('pageWord')} <span className="text-[#F5D76E] font-bold">{page}</span> {st('ofLabel')}{' '}
                <span className="text-white font-bold">{totalPages}</span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => goToPage(page - 1)}
                  className="px-3 py-2 rounded-xl bg-[#171717] border border-[#D4AF37]/25 text-xs font-bold text-white hover:border-[#F5D76E] disabled:opacity-40 inline-flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{st('prevBtn')}</span>
                </button>

                {pageNumbers.map((pn, idx) =>
                  pn === 'ellipsis' ? (
                    <span key={`el-${idx}`} className="px-2 text-[#B8B8B8] text-xs">…</span>
                  ) : (
                    <button
                      key={pn}
                      type="button"
                      onClick={() => goToPage(pn)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold border transition-colors ${
                        pn === page
                          ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] border-[#F5D76E]'
                          : 'bg-[#171717] text-[#B8B8B8] border-[#D4AF37]/20 hover:text-white hover:border-[#D4AF37]/50'
                      }`}
                    >
                      {pn}
                    </button>
                  )
                )}

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => goToPage(page + 1)}
                  className="px-3 py-2 rounded-xl bg-[#171717] border border-[#D4AF37]/25 text-xs font-bold text-white hover:border-[#F5D76E] disabled:opacity-40 inline-flex items-center gap-1"
                >
                  <span>{st('nextBtn')}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </nav>
          )}
        </>
      )}

      {/* Sticky Compare Floating Bar */}
      {compareList.length > 0 && (
        <div className="fixed bottom-4 right-4 z-40 bg-[#111111] border border-[#D4AF37] rounded-2xl p-3.5 shadow-2xl flex flex-wrap items-center gap-3 max-w-xl">
          <div className="flex items-center gap-2 text-xs font-bold text-[#F5D76E]">
            <Scale className="w-4 h-4 text-[#D4AF37]" />
            <span>{st('compareBtn')} ({compareList.length}/3):</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {compareList.map(item => {
              const trItem = getTranslatedScheme(item);
              return (
                <span
                  key={item.id}
                  className="text-[11px] bg-[#171717] text-white border border-[#D4AF37]/30 px-2 py-1 rounded-lg inline-flex items-center gap-1.5"
                >
                  <span className="max-w-[110px] truncate">{trItem.title}</span>
                  <button
                    type="button"
                    onClick={() => toggleCompare(item)}
                    aria-label={`Remove ${trItem.title} from comparison`}
                    className="text-[#B8B8B8] hover:text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setIsCompareOpen(true)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] text-xs font-extrabold inline-flex items-center gap-1.5"
          >
            <span>{st('compareSideBySide')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Side-by-Side Comparison Modal */}
      {isCompareOpen && compareList.length > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Compare Government Schemes"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-[#111111] border border-[#D4AF37]/40 rounded-3xl max-w-6xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-[#171717] border-b border-[#D4AF37]/30 px-6 py-4 flex items-center justify-between z-10">
              <div className="flex items-center gap-2.5">
                <Scale className="w-5 h-5 text-[#D4AF37]" />
                <h2 className="text-lg font-extrabold text-white">
                  {st('compareModalTitle')} ({compareList.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsCompareOpen(false)}
                aria-label="Close comparison"
                className="p-2 rounded-full bg-[#111111] border border-[#D4AF37]/30 text-white hover:border-[#F5D76E]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="border-b border-[#D4AF37]/25">
                    <th className="py-3 px-4 text-xs font-bold uppercase text-[#D4AF37] w-44">{st('paramCol')}</th>
                    {compareList.map(raw => {
                      const s = getTranslatedScheme(raw);
                      return (
                        <th key={s.id} className="py-3 px-4 text-sm font-extrabold text-white align-top">
                          <div>{s.title}</div>
                          <div className="text-[11px] font-medium text-[#B8B8B8] mt-0.5">{s.department}</div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D4AF37]/15 text-xs text-[#B8B8B8]">
                  <tr>
                    <td className="py-3.5 px-4 font-bold text-white">{st('levelRegionCol')}</td>
                    {compareList.map(raw => {
                      const s = getTranslatedScheme(raw);
                      return (
                        <td key={s.id} className="py-3.5 px-4">
                          {s.type} · {s.state_applicability}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-bold text-white">{st('categoryCol')}</td>
                    {compareList.map(raw => {
                      const s = getTranslatedScheme(raw);
                      return (
                        <td key={s.id} className="py-3.5 px-4 text-[#F5D76E] font-semibold">{s.category}</td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-bold text-white">{st('financialBenefitCol')}</td>
                    {compareList.map(raw => {
                      const s = getTranslatedScheme(raw);
                      return (
                        <td key={s.id} className="py-3.5 px-4">
                          <div className="font-bold text-[#F5D76E]">{s.financial_amount || st('govWelfareSupport')}</div>
                          <div className="mt-1">{s.benefits}</div>
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-bold text-white">{st('eligibilityCol')}</td>
                    {compareList.map(raw => {
                      const s = getTranslatedScheme(raw);
                      return (
                        <td key={s.id} className="py-3.5 px-4">
                          <div>{s.eligibility_summary || st('eligibilityLabel')}</div>
                          <div className="mt-1 text-[11px] text-white/80">
                            {st('ageLimitLabel')} {s.min_age}–{s.max_age} {st('yearsWord')} · {st('maxIncomeLabel')} ₹{s.max_income.toLocaleString('en-IN')} · {st('genderLabel')} {s.gender_req}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-bold text-white">{st('requiredDocsCol')}</td>
                    {compareList.map(raw => {
                      const s = getTranslatedScheme(raw);
                      return (
                        <td key={s.id} className="py-3.5 px-4">
                          <ul className="space-y-1">
                            {s.documents.map((doc, idx) => (
                              <li key={idx} className="flex items-start gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
                                <span>{doc}</span>
                              </li>
                            ))}
                          </ul>
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-bold text-white">{st('appWindowCol')}</td>
                    {compareList.map(raw => {
                      const s = getTranslatedScheme(raw);
                      return (
                        <td key={s.id} className="py-3.5 px-4">
                          <div className="font-semibold text-white">{s.application_status || st('statusOpenOption')}</div>
                          <div className="mt-0.5">{st('appStartLabel')}: {s.application_start_date || st('infoNotVerified')}</div>
                          <div>{st('appEndLabel')}: {s.application_end_date || st('infoNotVerified')}</div>
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-bold text-white">{st('applyOnlineCol')}</td>
                    {compareList.map(raw => (
                      <td key={raw.id} className="py-3.5 px-4">
                        <a
                          href={safeUrl(raw.official_link)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] font-extrabold"
                        >
                          <span>{st('officialPortalBtn')}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
