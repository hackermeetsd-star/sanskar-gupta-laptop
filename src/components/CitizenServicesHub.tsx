import React from 'react';
import {
  Compass,
  Bookmark,
  MapPin,
  Sparkles,
  Scale,
  Languages,
  ArrowRight,
  FileText,
  UserCheck,
  Download,
  Calendar,
} from 'lucide-react';
import { SavedScheme, SchemeStats, CitizenUser, EligibilityResults } from '../types';
import { LANGUAGES } from '../i18n';

interface CitizenServicesHubProps {
  stats: SchemeStats;
  savedSchemes: SavedScheme[];
  appointmentsCount?: number;
  citizenUser: CitizenUser | null;
  hasRecentResults: boolean;
  eligibilityResults: EligibilityResults | null;
  language: string;
  setLanguage: (lang: string) => void;
  onStartEligibility: () => void;
  onViewResults: () => void;
  onOpenDirectory: () => void;
  onOpenDocuments: (documentId?: string, focusSection?: 'office' | 'top') => void;
  onOpenTracker: () => void;
  onOpenAppointments?: () => void;
  onOpenSchemeOfficeFinder?: () => void;
  onOpenAi: () => void;
  onOpenAuth: () => void;
}

export const CitizenServicesHub: React.FC<CitizenServicesHubProps> = ({
  stats,
  savedSchemes,
  appointmentsCount = 0,
  citizenUser,
  hasRecentResults,
  eligibilityResults,
  language,
  setLanguage,
  onStartEligibility,
  onViewResults,
  onOpenDirectory,
  onOpenDocuments,
  onOpenTracker,
  onOpenAppointments,
  onOpenSchemeOfficeFinder,
  onOpenAi,
  onOpenAuth,
}) => {
  const matchedTotal = eligibilityResults
    ? eligibilityResults.eligible.length + eligibilityResults.likely_eligible.length
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Page Header */}
      <div className="border-b border-[#D4AF37]/20 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D4AF37]">
            CITIZEN SERVICES PORTAL · UNIFIED UTILITIES
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white mt-2">
            Citizen Services & Application Utilities
          </h1>
          <p className="text-sm text-[#B8B8B8] mt-2 max-w-2xl leading-relaxed">
            Access deterministic eligibility checks, nearby Seva Kendra & PIN code lookup, saved scheme tracking, scheme comparison, voice AI assistance, and 32+ Indian languages from one desk.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onStartEligibility}
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] hover:brightness-110 text-[#080808] font-extrabold text-xs inline-flex items-center gap-2"
          >
            <Compass className="w-4 h-4" />
            <span>Launch Eligibility Checker</span>
          </button>

          <button
            type="button"
            onClick={onOpenAi}
            className="px-4 py-3 rounded-xl bg-[#141414] hover:bg-[#1E1E1E] border border-[#D4AF37]/40 text-xs font-bold text-[#F5D76E] inline-flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-[#D4AF37]" />
            <span>Ask Scheme Setu AI</span>
          </button>
        </div>
      </div>

      {/* Primary Interactive Services Grid (2 Columns Editorial) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 01 Eligibility Checker */}
        <div className="bg-[#111111] border border-[#D4AF37]/30 rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-mono text-[#D4AF37]">
              <span>SERVICE 01</span>
              {hasRecentResults && (
                <span className="text-[#F5D76E] font-bold">
                  {matchedTotal} schemes matched
                </span>
              )}
            </div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
              <Compass className="w-5 h-5 text-[#D4AF37]" />
              <span>Scheme Eligibility Evaluation</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#B8B8B8] leading-relaxed">
              Match your age, state, household income, category, and occupation against {stats.total > 0 ? stats.total.toLocaleString('en-IN') : '4,790+'} Central and State schemes.
            </p>
          </div>

          <div className="pt-4 border-t border-[#D4AF37]/15 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartEligibility}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] font-extrabold text-xs inline-flex items-center gap-1.5"
            >
              <span>{hasRecentResults ? 'Re-run Evaluation' : 'Check My Eligibility'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            {hasRecentResults && (
              <button
                type="button"
                onClick={onViewResults}
                className="px-4 py-2.5 rounded-xl bg-[#171717] border border-[#D4AF37]/35 text-xs font-bold text-[#F5D76E]"
              >
                View Last Results
              </button>
            )}
          </div>
        </div>

        {/* 02 Saved Schemes & Application Tracker */}
        <div className="bg-[#111111] border border-[#D4AF37]/30 rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-mono text-[#D4AF37]">
              <span>SERVICE 02</span>
              <span className="text-[#F5D76E] font-bold tabular-nums">
                {savedSchemes.length} saved
              </span>
            </div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
              <Bookmark className="w-5 h-5 text-[#D4AF37]" />
              <span>Saved Schemes & Application Tracker</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#B8B8B8] leading-relaxed">
              Track progress stages (Interested, Documents Pending, Applied, Under Review, Approved) and record your official portal Application Reference Numbers.
            </p>
            {savedSchemes.length > 0 && (
              <div className="pt-1 text-xs text-[#CCCCCC] space-y-1">
                {savedSchemes.slice(0, 2).map(s => (
                  <div key={s.scheme_id} className="truncate text-[#B8B8B8]">
                    <span className="text-[#F5D76E] font-mono mr-2">·</span>
                    {s.title} <span className="text-[#888888]">({s.status})</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[#D4AF37]/15 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenTracker}
              className="px-4 py-2.5 rounded-xl bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/40 text-xs font-bold text-[#F5D76E] inline-flex items-center gap-1.5"
            >
              <span>Open Application Tracker</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            {onOpenAppointments && (
              <button
                type="button"
                onClick={onOpenAppointments}
                className="px-4 py-2.5 rounded-xl bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/30 text-xs font-bold text-white inline-flex items-center gap-1.5"
              >
                <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>My Appointments ({appointmentsCount})</span>
              </button>
            )}
          </div>
        </div>

        {/* 03 Nearby Office & India Post PIN Finder */}
        <div className="bg-[#111111] border border-[#D4AF37]/30 rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-mono text-[#D4AF37]">
              <span>SERVICE 03</span>
              <span>GPS · PIN · DISTRICT</span>
            </div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
              <MapPin className="w-5 h-5 text-[#D4AF37]" />
              <span>Nearby Government Office & PIN Finder</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#B8B8B8] leading-relaxed">
              Locate verified Aadhaar Seva Kendras, Common Service Centres (CSCs), Social Welfare/Tehsil offices, RTOs, and Passport Kendras using GPS, city, or 6-digit PIN code.
            </p>
          </div>

          <div className="pt-4 border-t border-[#D4AF37]/15 flex flex-wrap items-center gap-3">
            {onOpenSchemeOfficeFinder && (
              <button
                type="button"
                onClick={onOpenSchemeOfficeFinder}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Open Office & Map Finder</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenDocuments('doc-aadhaar-card', 'office')}
              className="px-4 py-2.5 rounded-xl bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/40 text-xs font-bold text-[#F5D76E] inline-flex items-center gap-1.5"
            >
              <span>Aadhaar / Document Offices</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onOpenDocuments(undefined, 'top')}
              className="px-3.5 py-2.5 rounded-xl bg-transparent border border-[#D4AF37]/25 text-xs font-semibold text-white hover:border-[#F5D76E]"
            >
              Browse All Document Guides
            </button>
          </div>
        </div>

        {/* 04 Scheme Setu AI, Live Voice AI & Translation */}
        <div className="bg-[#111111] border border-[#D4AF37]/30 rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-mono text-[#D4AF37]">
              <span>SERVICE 04</span>
              <span>CHAT · VOICE AI · TRANSLATE</span>
            </div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-[#D4AF37]" />
              <span>Scheme Setu AI & Live Voice Assistant</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#B8B8B8] leading-relaxed">
              Converse by text or two-way spoken voice in Hindi, English, Chhattisgarhi, Marathi, Tamil, Bengali, and 25+ other languages with direct navigation inside Scheme Setu.
            </p>
          </div>

          <div className="pt-4 border-t border-[#D4AF37]/15 flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenAi}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] font-extrabold text-xs inline-flex items-center gap-1.5"
            >
              <span>Open AI & Live Voice Panel</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Secondary Utility Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
        {/* Side-by-Side Comparison */}
        <div className="bg-[#0F0F0F] border border-[#D4AF37]/20 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Scale className="w-4 h-4 text-[#D4AF37]" />
            <span>Compare Up to 3 Schemes</span>
          </div>
          <p className="text-xs text-[#B8B8B8] leading-relaxed">
            Compare eligibility limits, financial benefits, and document lists side by side in the Scheme Directory.
          </p>
          <button
            type="button"
            onClick={onOpenDirectory}
            className="text-xs font-bold text-[#F5D76E] hover:text-white inline-flex items-center gap-1"
          >
            <span>Open Scheme Directory</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Citizen Profile & Prefill */}
        <div className="bg-[#0F0F0F] border border-[#D4AF37]/20 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <UserCheck className="w-4 h-4 text-[#D4AF37]" />
            <span>Citizen Profile & Auto-Fill</span>
          </div>
          <p className="text-xs text-[#B8B8B8] leading-relaxed">
            {citizenUser
              ? `Signed in as ${citizenUser.full_name} (${citizenUser.state || 'India'}). Edit demographic details or pre-fill eligibility.`
              : 'Create a free optional Citizen Profile to store your state, age, category, occupation, and income.'}
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="text-xs font-bold text-[#F5D76E] hover:text-white inline-flex items-center gap-1"
          >
            <span>{citizenUser ? 'Manage My Profile' : 'Sign In / Create Profile'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Language & Offline PWA */}
        <div className="bg-[#0F0F0F] border border-[#D4AF37]/20 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Languages className="w-4 h-4 text-[#D4AF37]" />
            <span>32+ Languages & Offline PWA</span>
          </div>
          <p className="text-xs text-[#B8B8B8] leading-relaxed">
            Switch interface, scheme cards, and document guides instantly, or install via browser Add to Home Screen.
          </p>
          <div className="flex items-center gap-2 pt-1">
            <select
              value={language}
              onChange={e => setLanguage(e.target.value)}
              aria-label="Select portal language"
              className="px-2.5 py-1.5 text-xs font-semibold text-white bg-[#171717] border border-[#D4AF37]/30 rounded-lg focus:outline-none focus:border-[#F5D76E]"
            >
              {LANGUAGES.map(l => (
                <option key={l.code} value={l.code} className="bg-[#111111]">
                  {l.name}
                </option>
              ))}
            </select>
            <span className="text-[11px] text-[#B8B8B8] inline-flex items-center gap-1">
              <Download className="w-3 h-3 text-[#D4AF37]" />
              <span>PWA Ready</span>
            </span>
          </div>
        </div>
      </div>

      {/* Document Checklists Quick Strip */}
      <div className="bg-[#111111] border border-[#D4AF37]/25 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <FileText className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-white">
              Need help preparing documents before applying?
            </h3>
            <p className="text-xs text-[#B8B8B8] mt-0.5">
              Every Document Guide includes an 8-step checklist, sample preview, fee schedule, and state e-District link.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onOpenDocuments(undefined, 'top')}
          className="px-4 py-2.5 rounded-xl bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/40 text-xs font-bold text-[#F5D76E] whitespace-nowrap shrink-0"
        >
          Open Document Centre
        </button>
      </div>
    </div>
  );
};
