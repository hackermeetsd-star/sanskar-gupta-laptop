import React, { useEffect, useState } from 'react';
import { Scheme } from '../types';
import { useSchemeTranslation } from '../context/SchemeTranslationContext';
import {
  X,
  ExternalLink,
  Bookmark,
  Check,
  ShieldCheck,
  FileCheck,
  CheckCircle2,
  Share2,
  Printer,
  Calendar,
  HelpCircle,
  BellRing,
  ChevronDown,
  ChevronUp,
  Globe,
  RefreshCw,
  AlertTriangle,
  Languages,
  MapPin,
  Sparkles,
} from 'lucide-react';

interface SchemeDetailModalProps {
  scheme: Scheme | null;
  onClose: () => void;
  onSaveScheme: (schemeId: string) => void;
  onFindNearestOffice?: (scheme: Scheme) => void;
  onAskAiAboutScheme?: (scheme: Scheme) => void;
  isSaved: boolean;
  language: string;
}

function safeUrl(url?: string): string {
  if (!url) return 'https://www.myscheme.gov.in/';
  try {
    const u = new URL(url);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : 'https://www.myscheme.gov.in/';
  } catch {
    return 'https://www.myscheme.gov.in/';
  }
}

export const SchemeDetailModal: React.FC<SchemeDetailModalProps> = ({
  scheme,
  onClose,
  onSaveScheme,
  onFindNearestOffice,
  onAskAiAboutScheme,
  isSaved,
  language,
}) => {
  const [shareMsg, setShareMsg] = useState('');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const {
    st,
    getTranslatedScheme,
    ensureSchemeFullTranslation,
    translatingSchemeIds,
    schemeUnavailableErrors,
  } = useSchemeTranslation();

  useEffect(() => {
    setOpenFaqIdx(0);
    setShareMsg('');
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, scheme?.id]);

  useEffect(() => {
    if (scheme && language !== 'en') {
      ensureSchemeFullTranslation(scheme);
    }
  }, [scheme, language, ensureSchemeFullTranslation]);

  if (!scheme) return null;

  const displayScheme = getTranslatedScheme(scheme);
  const isTranslating = Boolean(translatingSchemeIds[scheme.id]);
  const unavailableError = language !== 'en' ? schemeUnavailableErrors[`${scheme.id}::${language}`] : undefined;

  const handleShare = async () => {
    const shareText = `${displayScheme.title} (${displayScheme.department}) — ${scheme.official_link}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: displayScheme.title,
          text: shareText,
          url: safeUrl(scheme.official_link),
        });
        setShareMsg(st('sharedStatus'));
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        setShareMsg(st('linkCopiedStatus'));
      }
    } catch {
      setShareMsg(st('portalLinkReadyStatus'));
    }
    setTimeout(() => setShareMsg(''), 2500);
  };

  const handleDownloadPdf = () => {
    window.print();
  };

  const sections = [
    { id: 'sec-overview', label: st('secOverview') },
    { id: 'sec-benefits', label: st('secBenefits') },
    { id: 'sec-eligibility', label: st('secEligibility') },
    { id: 'sec-documents', label: st('secDocuments') },
    { id: 'sec-apply', label: st('secApply') },
    { id: 'sec-dates', label: st('secDates') },
    { id: 'sec-official', label: st('secOfficial') },
    { id: 'sec-faqs', label: st('secFaqs') },
  ];

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="scheme-modal-title"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
    >
      <div
        className="print-only-sheet bg-[#111111] text-white rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-[#D4AF37]/40 focus:outline-none"
        tabIndex={-1}
      >
        {/* Modal Header */}
        <div className="sticky top-0 bg-[#171717] border-b border-[#D4AF37]/30 p-5 sm:p-6 flex flex-col gap-4 z-10">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#F5D76E] mb-1.5">
                <span>{displayScheme.type} {st('schemeWord')}</span>
                <span aria-hidden="true" className="text-[#D4AF37]/60">·</span>
                <span>{displayScheme.state_applicability}</span>
                <span aria-hidden="true" className="text-[#D4AF37]/60">·</span>
                <span>{displayScheme.category}</span>
                {displayScheme.subcategory && displayScheme.subcategory !== displayScheme.category && (
                  <>
                    <span aria-hidden="true" className="text-[#D4AF37]/60">·</span>
                    <span className="text-[#B8B8B8]">{displayScheme.subcategory}</span>
                  </>
                )}
                <span aria-hidden="true" className="text-[#D4AF37]/60">·</span>
                <span className={scheme.application_status === 'Closed' ? 'text-rose-400' : 'text-[#F5D76E]'}>
                  {displayScheme.application_status || st('statusOpenOption')}
                </span>
              </div>
              <h2 id="scheme-modal-title" className="text-xl sm:text-2xl font-extrabold text-white leading-tight">
                {displayScheme.title}
              </h2>
              <p className="text-xs text-[#B8B8B8] mt-1">{displayScheme.department}</p>
            </div>

            <div className="no-print flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleShare}
                title={st('shareSchemeTitle')}
                className="p-2 rounded-xl bg-[#111111] border border-[#D4AF37]/30 hover:border-[#F5D76E] text-[#F5D76E] transition-colors"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                title={st('downloadPdfTitle')}
                className="p-2 rounded-xl bg-[#111111] border border-[#D4AF37]/30 hover:border-[#F5D76E] text-[#F5D76E] transition-colors"
              >
                <Printer className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label={st('closeModalAria')}
                className="p-2 bg-[#111111] border border-[#D4AF37]/30 hover:border-[#F5D76E] text-white rounded-xl transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {shareMsg && (
            <div className="no-print text-xs font-semibold text-[#F5D76E] bg-[#111111] border border-[#D4AF37]/40 px-3 py-1.5 rounded-lg w-fit">
              {shareMsg}
            </div>
          )}

          {/* Section Jump Navigation */}
          <div className="no-print flex items-center gap-2 overflow-x-auto pb-1 text-[11px] font-semibold">
            {sections.map(sec => (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToSection(sec.id)}
                className="px-2.5 py-1 rounded-lg bg-[#111111] hover:bg-[#222222] text-[#B8B8B8] hover:text-[#F5D76E] border border-[#D4AF37]/20 whitespace-nowrap shrink-0 transition-colors"
              >
                {sec.label}
              </button>
            ))}
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 space-y-8">
          {/* Dynamic Translation Status / Fallback Notice */}
          {language !== 'en' && isTranslating && (
            <div className="no-print p-3.5 rounded-xl bg-[#171717] border border-[#D4AF37]/40 text-xs text-[#F5D76E] flex items-center gap-2.5">
              <Languages className="w-4 h-4 text-[#D4AF37] shrink-0" />
              <span>{st('translatingFullScheme')}</span>
            </div>
          )}

          {language !== 'en' && !isTranslating && unavailableError && (
            <div className="no-print p-3.5 rounded-xl bg-amber-950/40 border border-amber-500/40 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{st('translationUnavailableNotice')}</span>
              </div>
              <button
                type="button"
                onClick={() => ensureSchemeFullTranslation(scheme, true)}
                className="px-3 py-1.5 rounded-lg bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/40 text-[#F5D76E] font-bold inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-3 h-3" />
                <span>{st('retryTranslationBtn')}</span>
              </button>
            </div>
          )}

          {/* Benefit Highlight */}
          {displayScheme.financial_amount && (
            <div className="p-5 bg-[#171717] border border-[#D4AF37]/40 rounded-2xl flex items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
                  {st('financialAssistanceLabel')}
                </span>
                <p className="text-xl sm:text-2xl font-extrabold text-[#F5D76E] mt-0.5">{displayScheme.financial_amount}</p>
              </div>
              <ShieldCheck className="w-10 h-10 text-[#D4AF37] shrink-0" aria-hidden="true" />
            </div>
          )}

          {/* Deadline / Application Alert */}
          {displayScheme.deadline_alert && (
            <div className="p-4 bg-[#171717] border border-[#F5D76E]/40 rounded-2xl flex items-start gap-3">
              <BellRing className="w-5 h-5 text-[#F5D76E] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs sm:text-sm text-[#B8B8B8]">
                <span className="font-bold text-[#F5D76E] uppercase text-[11px] block mb-0.5">{st('importantNoticeLabel')}</span>
                <span>{displayScheme.deadline_alert}</span>
              </div>
            </div>
          )}

          {/* 1. Overview */}
          <section id="sec-overview" className="space-y-2">
            <h3 className="text-base font-bold text-[#F5D76E]">
              {st('overviewHeading')}
            </h3>
            <p className="text-[#B8B8B8] text-sm leading-relaxed">{displayScheme.description}</p>
          </section>

          {/* 2. Benefits */}
          <section id="sec-benefits" className="space-y-2">
            <h3 className="text-base font-bold text-[#F5D76E]">
              {st('benefitsHeading')}
            </h3>
            <p className="text-[#B8B8B8] text-sm leading-relaxed">{displayScheme.benefits}</p>
          </section>

          {/* 3. Eligibility Criteria */}
          <section id="sec-eligibility" className="bg-[#171717] p-6 rounded-2xl border border-[#D4AF37]/25 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />
              <span>{st('eligibilityHeading')}</span>
            </h3>
            {displayScheme.eligibility_summary && (
              <p className="text-sm text-[#B8B8B8] leading-relaxed">{displayScheme.eligibility_summary}</p>
            )}
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#B8B8B8]" role="list">
              <li className="flex items-center gap-2 bg-[#111111] px-3.5 py-2.5 rounded-xl border border-[#D4AF37]/15">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" aria-hidden="true" />
                <span>
                  {st('ageLimitLabel')}{' '}
                  <strong className="text-white">
                    {scheme.min_age} {st('toWord')} {scheme.max_age} {st('yearsWord')}
                  </strong>
                </span>
              </li>
              <li className="flex items-center gap-2 bg-[#111111] px-3.5 py-2.5 rounded-xl border border-[#D4AF37]/15">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" aria-hidden="true" />
                <span>
                  {st('maxIncomeLabel')}{' '}
                  <strong className="text-white">
                    {displayScheme.income_limit_text
                      ? displayScheme.income_limit_text
                      : scheme.max_income >= 10000000
                        ? st('noUpperLimit')
                        : `₹${scheme.max_income.toLocaleString('en-IN')}`}
                  </strong>
                </span>
              </li>
              <li className="flex items-center gap-2 bg-[#111111] px-3.5 py-2.5 rounded-xl border border-[#D4AF37]/15">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" aria-hidden="true" />
                <span>{st('genderLabel')} <strong className="text-white">{displayScheme.gender_req}</strong></span>
              </li>
              <li className="flex items-center gap-2 bg-[#111111] px-3.5 py-2.5 rounded-xl border border-[#D4AF37]/15">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" aria-hidden="true" />
                <span>{st('targetOccupationLabel')} <strong className="text-white">{displayScheme.occupation_req}</strong></span>
              </li>
              {displayScheme.category_req && displayScheme.category_req !== 'All' && (
                <li className="flex items-center gap-2 bg-[#111111] px-3.5 py-2.5 rounded-xl border border-[#D4AF37]/15">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" aria-hidden="true" />
                  <span>{st('targetSocialCatLabel')} <strong className="text-white">{displayScheme.category_req}</strong></span>
                </li>
              )}
              {displayScheme.education_req && displayScheme.education_req !== 'All' && (
                <li className="flex items-center gap-2 bg-[#111111] px-3.5 py-2.5 rounded-xl border border-[#D4AF37]/15">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" aria-hidden="true" />
                  <span>{st('targetEducationLabel')} <strong className="text-white">{displayScheme.education_req}</strong></span>
                </li>
              )}
            </ul>
            {displayScheme.beneficiary_groups && displayScheme.beneficiary_groups.length > 0 && (
              <div className="pt-2 border-t border-[#D4AF37]/15">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#D4AF37] block mb-2">
                  {st('targetBeneficiaryGroups')}
                </span>
                <div className="flex flex-wrap gap-2">
                  {displayScheme.beneficiary_groups.map((grp, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-[#111111] border border-[#D4AF37]/25 text-xs text-[#F5D76E] font-medium"
                    >
                      {grp}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* 4. Required Documents */}
          <section id="sec-documents" className="space-y-3">
            <h3 className="text-base font-bold text-[#F5D76E] flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />
              <span>{st('documentsHeading')}</span>
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="list">
              {displayScheme.documents.map((doc, idx) => (
                <li
                  key={idx}
                  className="flex items-center gap-2.5 text-sm text-white bg-[#171717] px-3.5 py-2.5 rounded-xl border border-[#D4AF37]/20"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 5. How to Apply */}
          <section id="sec-apply" className="space-y-2">
            <h3 className="text-base font-bold text-[#F5D76E]">
              {st('applyHeading')}
            </h3>
            <div className="bg-[#171717] p-5 rounded-2xl border border-[#D4AF37]/25 text-sm text-[#B8B8B8] leading-relaxed whitespace-pre-line">
              {displayScheme.application_process || displayScheme.offline_process || st('defaultApplyProcess')}
            </div>
          </section>

          {/* 6. Important Dates */}
          <section id="sec-dates" className="space-y-3">
            <h3 className="text-base font-bold text-[#F5D76E] flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />
              <span>{st('datesHeading')}</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-4 rounded-xl bg-[#171717] border border-[#D4AF37]/20">
                <div className="text-[#B8B8B8] uppercase font-semibold">{st('appStartLabel')}</div>
                <div className="text-sm font-bold text-white mt-1">
                  {displayScheme.application_start_date || st('infoNotVerified')}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#171717] border border-[#D4AF37]/20">
                <div className="text-[#B8B8B8] uppercase font-semibold">{st('appEndLabel')}</div>
                <div className="text-sm font-bold text-white mt-1">
                  {displayScheme.application_end_date || st('infoNotVerified')}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#171717] border border-[#D4AF37]/20">
                <div className="text-[#B8B8B8] uppercase font-semibold">{st('lastVerifiedLabel')}</div>
                <div className="text-sm font-bold text-[#F5D76E] font-mono mt-1">{scheme.last_verified}</div>
              </div>
            </div>
          </section>

          {/* 7. Official Website & Source */}
          <section id="sec-official" className="space-y-3">
            <h3 className="text-base font-bold text-[#F5D76E] flex items-center gap-2">
              <Globe className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />
              <span>{st('officialHeading')}</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={safeUrl(scheme.official_link)}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-xl bg-[#171717] border border-[#D4AF37]/30 hover:border-[#F5D76E] flex items-center justify-between gap-2 transition-colors group"
              >
                <div className="min-w-0">
                  <div className="text-[11px] uppercase font-bold text-[#D4AF37]">{st('officialAppPortal')}</div>
                  <div className="text-xs text-white truncate mt-0.5">{scheme.official_link}</div>
                </div>
                <ExternalLink className="w-4 h-4 text-[#F5D76E] shrink-0" />
              </a>

              <a
                href={safeUrl(scheme.official_source || scheme.official_link)}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-xl bg-[#171717] border border-[#D4AF37]/20 hover:border-[#D4AF37]/60 flex items-center justify-between gap-2 transition-colors group"
              >
                <div className="min-w-0">
                  <div className="text-[11px] uppercase font-bold text-[#B8B8B8]">{st('officialNotificationSource')}</div>
                  <div className="text-xs text-white truncate mt-0.5">{scheme.official_source || scheme.official_link}</div>
                </div>
                <ExternalLink className="w-4 h-4 text-[#D4AF37] shrink-0" />
              </a>
            </div>
          </section>

          {/* 8. FAQs Accordion */}
          <section id="sec-faqs" className="space-y-3">
            <h3 className="text-base font-bold text-[#F5D76E] flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />
              <span>{st('faqsHeading')}</span>
            </h3>
            {displayScheme.faqs && displayScheme.faqs.length > 0 ? (
              <div className="space-y-2">
                {displayScheme.faqs.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={idx} className="bg-[#171717] rounded-xl border border-[#D4AF37]/20 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 text-sm font-bold text-white hover:text-[#F5D76E]"
                      >
                        <span>{faq.q}</span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-[#D4AF37] shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[#D4AF37] shrink-0" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-3.5 text-xs sm:text-sm text-[#B8B8B8] leading-relaxed border-t border-[#D4AF37]/10 pt-2.5">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-[#B8B8B8] bg-[#171717] p-4 rounded-xl border border-[#D4AF37]/20">
                {st('noFaqsFallback')}
              </p>
            )}
          </section>
        </div>

        {/* Sticky Footer Actions */}
        <div className="no-print sticky bottom-0 bg-[#171717] p-5 sm:p-6 border-t border-[#D4AF37]/30 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onSaveScheme(scheme.id)}
              aria-label={isSaved ? st('bookmarkedInTracker') : st('bookmarkSchemeBtn')}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all border ${
                isSaved
                  ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#F5D76E]'
                  : 'bg-[#111111] border-[#D4AF37]/30 text-white hover:border-[#F5D76E]'
              }`}
            >
              {isSaved ? <Check className="w-4 h-4" /> : <Bookmark className="w-4 h-4 text-[#D4AF37]" />}
              <span>{isSaved ? st('bookmarkedInTracker') : st('bookmarkSchemeBtn')}</span>
            </button>

            {onFindNearestOffice && (
              <button
                type="button"
                onClick={() => onFindNearestOffice(scheme)}
                className="px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 bg-[#111111] border border-[#D4AF37]/45 text-[#F5D76E] hover:bg-[#1E1E1E] hover:border-[#F5D76E] transition-all cursor-pointer"
              >
                <MapPin className="w-4 h-4 text-[#D4AF37]" />
                <span>Find Nearest Office</span>
              </button>
            )}

            {onAskAiAboutScheme && (
              <button
                type="button"
                onClick={() => onAskAiAboutScheme(scheme)}
                className="px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 bg-[#111111] border border-[#D4AF37]/35 text-white hover:border-[#F5D76E] hover:text-[#F5D76E] transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                <span>Ask AI</span>
              </button>
            )}
          </div>

          <a
            href={safeUrl(scheme.official_link)}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] hover:brightness-110 text-[#080808] font-extrabold rounded-xl shadow-md transition-all flex items-center gap-2 text-xs sm:text-sm"
          >
            <span>{st('applyOfficialWebsiteBtn')}</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
};
