import React, { useEffect, useMemo, useState } from 'react';
import { EligibilityResults, Scheme, UserProfile } from '../types';
import { useSchemeTranslation } from '../context/SchemeTranslationContext';
import {
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  XCircle,
  FileText,
  ExternalLink,
  Bookmark,
  Check,
  Loader2,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';

interface ResultsDashboardProps {
  results: EligibilityResults;
  profile: UserProfile;
  onSelectScheme: (scheme: Scheme) => void;
  onSaveScheme: (schemeId: string) => void;
  savedSchemeIds: string[];
  language: string;
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({
  results,
  profile,
  onSelectScheme,
  onSaveScheme,
  savedSchemeIds,
  language,
}) => {
  const {
    st,
    tState,
    tEnum,
    getTranslatedScheme,
    ensureSchemesCardTranslations,
    translateDynamicTexts,
    batchTranslating,
    batchError,
  } = useSchemeTranslation();

  const [activeTab, setActiveTab] = useState<'eligible' | 'likely' | 'missing' | 'not_eligible'>('eligible');

  const totalEligible = results.eligible.length + results.likely_eligible.length;

  const activeSchemes = useMemo(() => {
    if (activeTab === 'eligible') return results.eligible;
    if (activeTab === 'likely') return results.likely_eligible;
    if (activeTab === 'missing') return results.more_info_required;
    return results.not_eligible;
  }, [activeTab, results]);

  useEffect(() => {
    if (language === 'en' || activeSchemes.length === 0) return;
    ensureSchemesCardTranslations(activeSchemes.slice(0, 36));
    const reasons = Array.from(
      new Set(
        activeSchemes
          .flatMap(s => s.evaluation_reasons || [])
          .filter(Boolean)
      )
    );
    if (reasons.length > 0) {
      translateDynamicTexts(reasons);
    }
  }, [language, activeSchemes, ensureSchemesCardTranslations, translateDynamicTexts]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Summary Header Banner */}
      <div className="bg-[#111111] rounded-3xl p-8 text-white border border-[#D4AF37]/35 shadow-xl mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#171717] border border-[#D4AF37]/30 text-[#F5D76E] text-xs font-semibold mb-3">
              <span>{tState(profile.state)}</span>
              <span>·</span>
              <span>{tEnum(profile.occupation)}</span>
              <span>·</span>
              <span className="font-mono">₹{profile.annual_income.toLocaleString('en-IN')} / yr</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">
              {st('resultsTitle')}
            </h1>
            <p className="text-[#B8B8B8] text-sm mt-1">
              {st('resultsSubPrefix')}{' '}
              <span className="font-bold text-[#F5D76E]">{totalEligible}</span>{' '}
              {st('resultsSubSuffix')}
            </p>
          </div>

          <div className="flex items-center gap-4 bg-[#171717] p-4 rounded-2xl border border-[#D4AF37]/30">
            <div className="text-center px-4 border-r border-[#D4AF37]/25">
              <div className="text-3xl font-extrabold text-[#F5D76E] font-mono tabular-nums">{results.eligible.length}</div>
              <div className="text-xs text-[#B8B8B8] mt-0.5">{st('eligibleStat')}</div>
            </div>
            <div className="text-center px-4">
              <div className="text-3xl font-extrabold text-emerald-400 font-mono tabular-nums">{results.likely_eligible.length}</div>
              <div className="text-xs text-[#B8B8B8] mt-0.5">{st('likelyStat')}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 border-b border-[#D4AF37]/20">
        <button
          onClick={() => setActiveTab('eligible')}
          className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all whitespace-nowrap flex items-center gap-2 border ${
            activeTab === 'eligible'
              ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] border-[#F5D76E]'
              : 'bg-[#171717] text-[#B8B8B8] border-[#D4AF37]/20 hover:text-white'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{`${st('tabEligible')} (${results.eligible.length})`}</span>
        </button>

        <button
          onClick={() => setActiveTab('likely')}
          className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all whitespace-nowrap flex items-center gap-2 border ${
            activeTab === 'likely'
              ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] border-[#F5D76E]'
              : 'bg-[#171717] text-[#B8B8B8] border-[#D4AF37]/20 hover:text-white'
          }`}
        >
          <AlertCircle className="w-4 h-4" />
          <span>{`${st('tabLikely')} (${results.likely_eligible.length})`}</span>
        </button>

        <button
          onClick={() => setActiveTab('missing')}
          className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all whitespace-nowrap flex items-center gap-2 border ${
            activeTab === 'missing'
              ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] border-[#F5D76E]'
              : 'bg-[#171717] text-[#B8B8B8] border-[#D4AF37]/20 hover:text-white'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>{`${st('tabNeedsInfo')} (${results.more_info_required.length})`}</span>
        </button>

        <button
          onClick={() => setActiveTab('not_eligible')}
          className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all whitespace-nowrap flex items-center gap-2 border ${
            activeTab === 'not_eligible'
              ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] border-[#F5D76E]'
              : 'bg-[#171717] text-[#B8B8B8] border-[#D4AF37]/20 hover:text-white'
          }`}
        >
          <XCircle className="w-4 h-4" />
          <span>{`${st('tabNotEligible')} (${results.not_eligible.length})`}</span>
        </button>
      </div>

      {/* Translation status notices */}
      {language !== 'en' && batchTranslating && (
        <div className="mb-4 px-4 py-2.5 rounded-xl bg-[#111111] border border-[#D4AF37]/30 flex items-center gap-2 text-xs text-[#F5D76E]">
          <Loader2 className="w-4 h-4 animate-spin text-[#D4AF37] shrink-0" />
          <span>{st('translatingSchemesNote')}</span>
        </div>
      )}
      {language !== 'en' && batchError && !batchTranslating && (
        <div className="mb-4 px-4 py-2.5 rounded-xl bg-amber-950/30 border border-amber-500/40 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{st('translationUnavailableNotice')}</span>
          </div>
          <button
            onClick={() => ensureSchemesCardTranslations(activeSchemes.slice(0, 36), true)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#171717] border border-[#D4AF37]/40 text-[#F5D76E] font-bold hover:border-[#F5D76E]"
          >
            <RefreshCw className="w-3 h-3" />
            <span>{st('retryTranslationBtn')}</span>
          </button>
        </div>
      )}

      {/* Schemes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {renderSchemeList(activeSchemes)}
      </div>
    </div>
  );

  function renderSchemeList(schemes: Scheme[]) {
    if (schemes.length === 0) {
      return (
        <div className="col-span-full py-16 text-center bg-[#111111] rounded-3xl border border-[#D4AF37]/25 shadow-sm">
          <FileText className="w-12 h-12 text-[#D4AF37]/60 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-white">
            {st('noResultsInCat')}
          </h3>
          <p className="text-sm text-[#B8B8B8] mt-1">
            {st('noResultsInCatSub')}
          </p>
        </div>
      );
    }

    return schemes.map(rawScheme => {
      const scheme = getTranslatedScheme(rawScheme);
      const isSaved = savedSchemeIds.includes(rawScheme.id);
      return (
        <div
          key={rawScheme.id}
          className="bg-[#171717] rounded-2xl border border-[#D4AF37]/25 hover:border-[#D4AF37]/70 shadow-lg transition-all p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between text-xs text-[#B8B8B8] mb-2 gap-1.5">
              <span className="font-bold text-[#F5D76E]">{scheme.type}</span>
              <span>·</span>
              <span className="truncate">{scheme.state_applicability}</span>
              <span>·</span>
              <span className="text-[#D4AF37] font-medium truncate">{scheme.category}</span>
            </div>

            <h3
              onClick={() => onSelectScheme(rawScheme)}
              className="text-lg font-bold text-white hover:text-[#F5D76E] cursor-pointer transition-colors line-clamp-2"
            >
              {scheme.title}
            </h3>

            <p className="text-xs text-[#B8B8B8] mt-1 font-medium">{scheme.department}</p>

            <p className="text-sm text-[#B8B8B8] mt-3 line-clamp-3 leading-relaxed">
              {scheme.benefits}
            </p>

            {scheme.financial_amount && (
              <div className="mt-4 p-3 bg-[#111111] border border-[#D4AF37]/25 rounded-xl">
                <span className="text-[10px] font-bold text-[#D4AF37] uppercase">{st('benefitAmountLabel')}</span>
                <p className="text-sm font-extrabold text-[#F5D76E] mt-0.5">{scheme.financial_amount}</p>
              </div>
            )}

            {scheme.evaluation_reasons && scheme.evaluation_reasons.length > 0 && (
              <div className="mt-4 pt-3 border-t border-[#D4AF37]/15">
                <span className="text-[10px] font-bold text-[#D4AF37] uppercase">{st('evaluationNoteLabel')}</span>
                <p className="text-xs text-[#B8B8B8] mt-0.5">{scheme.evaluation_reasons[0]}</p>
              </div>
            )}
          </div>

          <div className="pt-6 mt-6 border-t border-[#D4AF37]/15 flex items-center justify-between gap-2">
            <button
              onClick={() => onSelectScheme(rawScheme)}
              className="px-4 py-2.5 text-xs font-bold text-white bg-[#111111] hover:bg-[#222222] border border-[#D4AF37]/30 rounded-xl transition-colors"
            >
              {st('viewDetailsBtn')}
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onSaveScheme(rawScheme.id)}
                className={`p-2.5 rounded-xl border transition-colors ${
                  isSaved
                    ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#F5D76E]'
                    : 'bg-[#111111] border-[#D4AF37]/25 text-[#B8B8B8] hover:text-white'
                }`}
                title={isSaved ? st('bookmarkedBtn') : st('bookmarkSchemeBtn')}
              >
                {isSaved ? <Check className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
              </button>

              <a
                href={rawScheme.official_link}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] font-extrabold text-xs rounded-xl transition-all inline-flex items-center gap-1"
              >
                <span>{st('applyShortBtn')}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      );
    });
  }
};
