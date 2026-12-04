import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Sparkles,
  ArrowRight,
  Compass,
  FileText,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { SchemeStats, Scheme, DocumentGuide } from '../types';
import { INDIAN_STATES_AND_UTS } from '../data/indianStatesDistricts';
import { useSchemeTranslation } from '../context/SchemeTranslationContext';

export interface SmartSearchPayload {
  query: string;
  scope: 'all' | 'schemes' | 'state' | 'document' | 'eligibility';
}

interface HeroProps {
  onStartEligibility: () => void;
  onExploreSchemes: () => void;
  onOpenAi: () => void;
  onSmartSearch: (payload: SmartSearchPayload) => void;
  onSelectSchemeDirect: (scheme: Scheme) => void;
  onOpenDocumentDirect: (docId: string) => void;
  onOpenStateDirect: (stateName: string) => void;
  stats: SchemeStats;
  language: string;
}

export const Hero: React.FC<HeroProps> = ({
  onStartEligibility,
  onExploreSchemes,
  onOpenAi,
  onSmartSearch,
  onSelectSchemeDirect,
  onOpenDocumentDirect,
  onOpenStateDirect,
  stats,
}) => {
  const { st } = useSchemeTranslation();
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'all' | 'schemes' | 'state' | 'document' | 'eligibility'>('all');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [schemeSuggestions, setSchemeSuggestions] = useState<Scheme[]>([]);
  const [docSuggestions, setDocSuggestions] = useState<DocumentGuide[]>([]);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSchemeSuggestions([]);
      setDocSuggestions([]);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const [schemesRes, docsRes] = await Promise.all([
          fetch(`/api/schemes?search=${encodeURIComponent(trimmed)}&limit=4&paginated=true`, {
            signal: controller.signal,
          }),
          fetch(`/api/documents?search=${encodeURIComponent(trimmed)}`, {
            signal: controller.signal,
          }),
        ]);

        if (schemesRes.ok) {
          const sData = await schemesRes.json();
          const list = Array.isArray(sData?.items) ? sData.items : Array.isArray(sData?.schemes) ? sData.schemes : [];
          setSchemeSuggestions(list.slice(0, 4));
        }
        if (docsRes.ok) {
          const dData = await docsRes.json();
          setDocSuggestions(Array.isArray(dData) ? dData.slice(0, 3) : []);
        }
      } catch {
        // Ignore aborted search fetches
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const matchedStates =
    query.trim().length >= 2
      ? INDIAN_STATES_AND_UTS.filter(s =>
          s.state.toLowerCase().includes(query.trim().toLowerCase())
        ).slice(0, 3)
      : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    onSmartSearch({ query: query.trim(), scope });
  };

  const quickHints = [
    { label: 'PM-KISAN', scope: 'schemes' as const },
    { label: 'Chhattisgarh', scope: 'state' as const },
    { label: 'Aadhaar Card', scope: 'document' as const },
    { label: 'Scholarship', scope: 'schemes' as const },
    { label: 'Income Certificate', scope: 'document' as const },
  ];

  const hasDropdownItems =
    query.trim().length >= 2 &&
    (schemeSuggestions.length > 0 || docSuggestions.length > 0 || matchedStates.length > 0);

  return (
    <section className="relative overflow-hidden bg-[#080808] text-white border-b border-[#D4AF37]/20">
      {/* Subtle Architectural Gold Atmosphere */}
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_15%,rgba(212,175,55,0.13),transparent_55%),radial-gradient(ellipse_at_85%_80%,rgba(212,175,55,0.06),transparent_50%)] pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left 7 Columns: Headline, Smart Search, AI & Eligibility Entry */}
          <div className="lg:col-span-7 space-y-6">
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D4AF37]">
              INDIA CIVIC GATEWAY · CENTRAL & 36 STATES / UTS
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-white leading-[1.06] text-balance">
              Government Benefits,{' '}
              <span className="text-[#F5D76E]">Made Simple.</span>
            </h1>

            <p className="text-base sm:text-lg text-[#B8B8B8] max-w-2xl leading-relaxed">
              Scheme Setu unifies verified Central and State welfare schemes, deterministic eligibility matching, official government document procedures, and nearby office locators in 32+ Indian languages.
            </p>

            {/* Prominent Smart Search Bar */}
            <div ref={searchContainerRef} className="relative z-20">
              <form
                onSubmit={handleSubmit}
                className="bg-[#111111] border border-[#D4AF37]/45 focus-within:border-[#F5D76E] rounded-2xl p-2 shadow-2xl transition-colors"
              >
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <div className="flex items-center gap-2.5 flex-1 px-2.5">
                    <Search className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                    <input
                      type="text"
                      value={query}
                      onFocus={() => setShowSuggestions(true)}
                      onChange={e => {
                        setQuery(e.target.value);
                        setShowSuggestions(true);
                      }}
                      placeholder="Search by scheme name, state, eligibility or document..."
                      aria-label="Search by scheme name, state, eligibility or document"
                      className="w-full py-2.5 bg-transparent text-sm text-white placeholder-[#7B7B7B] focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-2 border-t sm:border-t-0 sm:border-l border-[#D4AF37]/20 pt-2 sm:pt-0 sm:pl-2">
                    <select
                      value={scope}
                      onChange={e => setScope(e.target.value as SmartSearchPayload['scope'])}
                      aria-label="Search scope"
                      className="px-2.5 py-2 text-xs font-semibold text-[#F5D76E] bg-[#171717] border border-[#D4AF37]/25 rounded-xl focus:outline-none"
                    >
                      <option value="all" className="bg-[#111111]">All</option>
                      <option value="schemes" className="bg-[#111111]">Schemes</option>
                      <option value="state" className="bg-[#111111]">State / UT</option>
                      <option value="document" className="bg-[#111111]">Document</option>
                      <option value="eligibility" className="bg-[#111111]">Eligibility</option>
                    </select>

                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] hover:brightness-110 text-[#080808] font-extrabold text-xs whitespace-nowrap shrink-0 transition-all inline-flex items-center gap-1.5"
                    >
                      <span>Search</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </form>

              {/* Live Smart Search Suggestions */}
              {showSuggestions && hasDropdownItems && (
                <div className="absolute left-0 right-0 mt-2 bg-[#111111] border border-[#D4AF37]/45 rounded-2xl shadow-2xl overflow-hidden divide-y divide-[#D4AF37]/15">
                  {matchedStates.length > 0 && (
                    <div className="p-3">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#D4AF37] px-2 mb-1.5">
                        State & UT Directories
                      </div>
                      {matchedStates.map(s => (
                        <button
                          key={s.state}
                          type="button"
                          onClick={() => {
                            setShowSuggestions(false);
                            onOpenStateDirect(s.state);
                          }}
                          className="w-full px-2.5 py-2 rounded-lg hover:bg-[#191919] text-left flex items-center justify-between text-xs text-white transition-colors"
                        >
                          <span className="flex items-center gap-2 font-medium">
                            <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
                            <span>{s.state}</span>
                          </span>
                          <span className="text-[#B8B8B8]">{s.portalName}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {schemeSuggestions.length > 0 && (
                    <div className="p-3">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#D4AF37] px-2 mb-1.5">
                        Matching Government Schemes
                      </div>
                      {schemeSuggestions.map(s => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setShowSuggestions(false);
                            onSelectSchemeDirect(s);
                          }}
                          className="w-full px-2.5 py-2 rounded-lg hover:bg-[#191919] text-left flex items-center justify-between gap-3 text-xs transition-colors"
                        >
                          <span className="text-white font-semibold truncate">{s.title}</span>
                          <span className="text-[#B8B8B8] shrink-0">
                            {s.type} · {s.state_applicability}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {docSuggestions.length > 0 && (
                    <div className="p-3">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#D4AF37] px-2 mb-1.5">
                        Official Document Guides
                      </div>
                      {docSuggestions.map(d => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => {
                            setShowSuggestions(false);
                            onOpenDocumentDirect(d.id);
                          }}
                          className="w-full px-2.5 py-2 rounded-lg hover:bg-[#191919] text-left flex items-center justify-between gap-3 text-xs transition-colors"
                        >
                          <span className="flex items-center gap-2 text-white font-semibold truncate">
                            <FileText className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                            <span className="truncate">{d.name}</span>
                          </span>
                          <span className="text-[#B8B8B8] shrink-0">{d.category}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Subtle Quick Links */}
              <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#B8B8B8]">
                <span className="text-[#888888]">Try:</span>
                {quickHints.map((hint, idx) => (
                  <React.Fragment key={hint.label}>
                    {idx > 0 && <span className="text-[#D4AF37]/40">·</span>}
                    <button
                      type="button"
                      onClick={() => {
                        setQuery(hint.label);
                        setScope(hint.scope);
                        onSmartSearch({ query: hint.label, scope: hint.scope });
                      }}
                      className="text-[#B8B8B8] hover:text-[#F5D76E] underline decoration-[#D4AF37]/30 underline-offset-4 transition-colors"
                    >
                      {hint.label}
                    </button>
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Primary Hero Action Cluster */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={onOpenAi}
                className="px-6 py-3.5 bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] hover:brightness-110 text-[#080808] font-extrabold rounded-xl shadow-lg shadow-[#D4AF37]/15 transition-all inline-flex items-center gap-2 text-sm"
              >
                <Sparkles className="w-4 h-4 text-[#080808]" aria-hidden="true" />
                <span>Ask Scheme Setu AI</span>
              </button>

              <button
                type="button"
                onClick={onStartEligibility}
                className="px-6 py-3.5 bg-[#141414] hover:bg-[#1E1E1E] text-white font-bold rounded-xl border border-[#D4AF37]/40 hover:border-[#F5D76E] transition-all inline-flex items-center gap-2 text-sm"
              >
                <Compass className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                <span>Check Eligibility</span>
              </button>

              <button
                type="button"
                onClick={onExploreSchemes}
                className="px-4 py-3 text-sm font-semibold text-[#F5D76E] hover:text-white transition-colors inline-flex items-center gap-1.5"
              >
                <span>Browse Directory</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right 5 Columns: Architectural Civic Artwork Frame */}
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl overflow-hidden border border-[#D4AF37]/35 bg-[#111111] shadow-2xl">
              <div className="aspect-[4/3] w-full relative overflow-hidden">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_civic_architecture_1796390068640.jpg"
                    alt="SchemeSetu Indian Civic Architecture in Obsidian and Gold"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#171717] to-[#080808] flex flex-col items-center justify-center p-8 text-center">
                    <ShieldCheck className="w-12 h-12 text-[#D4AF37] mb-3" />
                    <p className="text-sm font-bold text-[#F5D76E]">SchemeSetu Civic Infrastructure</p>
                  </div>
                )}
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/30 to-transparent"
                  aria-hidden="true"
                />
              </div>

              <div className="p-5 bg-[#0E0E0E] border-t border-[#D4AF37]/20 flex items-center justify-between gap-4">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#D4AF37]">
                    Official Portal Verification
                  </div>
                  <p className="text-xs text-[#B8B8B8] mt-0.5">
                    Indexed from myScheme.gov.in, e-District & Central Ministries
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenAi}
                  className="px-3.5 py-2 rounded-lg bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/35 text-xs font-bold text-[#F5D76E] whitespace-nowrap shrink-0 transition-colors"
                >
                  24x7 Guide
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Architectural KPI Hairline Strip */}
        <div className="mt-12 pt-8 border-t border-[#D4AF37]/20 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#F5D76E] font-mono tabular-nums">
              {stats.total > 0 ? stats.total.toLocaleString('en-IN') : '4,793+'}
            </div>
            <div className="text-xs text-[#B8B8B8] mt-1 font-medium">
              {st('verifiedSchemesLabel') || 'Verified Schemes'}
            </div>
          </div>

          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono tabular-nums">
              {stats.central > 0 ? stats.central.toLocaleString('en-IN') : '560+'}
            </div>
            <div className="text-xs text-[#B8B8B8] mt-1 font-medium">
              {st('centralGovt') || 'Central Ministries'}
            </div>
          </div>

          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#D4AF37] font-mono tabular-nums">
              {stats.states > 0 ? stats.states.toLocaleString('en-IN') : '4,230+'}
            </div>
            <div className="text-xs text-[#B8B8B8] mt-1 font-medium">
              {st('stateUtSchemes') || 'State & UT Schemes'}
            </div>
          </div>

          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono tabular-nums">
              {stats.states_count || 36}
            </div>
            <div className="text-xs text-[#B8B8B8] mt-1 font-medium">
              {st('statesUtsCovered') || 'States & UTs Covered'}
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-[#F5D76E] font-mono tabular-nums">
              {stats.documents_total ? stats.documents_total.toLocaleString('en-IN') : '1,022+'}
            </div>
            <div className="text-xs text-[#B8B8B8] mt-1 font-medium">
              Document Guides
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
