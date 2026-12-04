import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  Bookmark,
  Check,
  FileText,
  GraduationCap,
  HeartPulse,
  Sprout,
  Users,
  Briefcase,
  Home as HomeIcon,
  Shield,
  Coins,
  MapPin,
  Sparkles,
  ExternalLink,
  Clock,
  IndianRupee,
  Compass,
  FolderOpen,
} from 'lucide-react';
import { Scheme, SchemeStats, DocumentGuide } from '../types';
import { SCHEME_CATEGORIES } from '../data/schemeCategories';
import { INDIAN_STATES_AND_UTS } from '../data/indianStatesDistricts';
import { useSchemeTranslation } from '../context/SchemeTranslationContext';

interface HomeShowcaseSectionsProps {
  stats: SchemeStats;
  savedSchemeIds: string[];
  onOpenDirectory: (preset?: { category?: string; state?: string; search?: string }) => void;
  onSelectScheme: (scheme: Scheme) => void;
  onSaveScheme: (schemeId: string) => void;
  onOpenDocuments: (documentId?: string, focusSection?: 'office' | 'top') => void;
  onStartEligibility: () => void;
  onOpenServices: () => void;
  onOpenTracker: () => void;
  onOpenAi: () => void;
}

interface PopularCategoryItem {
  num: string;
  title: string;
  dbCategory: string;
  summary: string;
  typicalBenefits: string;
  commonDocs: string;
  icon: React.ComponentType<{ className?: string }>;
}

const POPULAR_CATEGORIES: PopularCategoryItem[] = [
  {
    num: '01',
    title: 'Education',
    dbCategory: 'Education and Scholarships',
    summary: 'Pre-matric, post-matric, merit-cum-means scholarships, hostel grants, and higher education fee waivers across Central and State boards.',
    typicalBenefits: 'Tuition reimbursement, annual stipends, device grants & hostel allowances',
    commonDocs: 'Aadhaar Card, Bonafide Certificate, Income & Caste Certificates, Bank Passbook',
    icon: GraduationCap,
  },
  {
    num: '02',
    title: 'Healthcare',
    dbCategory: 'Health and Medical Assistance',
    summary: 'Cashless secondary and tertiary hospitalization cover, maternal care incentives, free diagnostics, and critical illness financial protection.',
    typicalBenefits: 'Up to ₹5 Lakh annual cashless hospital coverage & free maternity care',
    commonDocs: 'Aadhaar Card, Ration Card / SECC Record, Ayushman Card, Medical Prescription',
    icon: HeartPulse,
  },
  {
    num: '03',
    title: 'Agriculture',
    dbCategory: 'Farmers and Agriculture',
    summary: 'Direct income support for landholding cultivators, subsidized crop insurance, zero-collateral Kisan credit, and irrigation equipment subsidies.',
    typicalBenefits: '₹6,000+ annual direct transfer, subsidized loans & crop loss indemnity',
    commonDocs: 'Aadhaar Card, Land Record (Khatauni/B1), Bank Account, Mobile Number',
    icon: Sprout,
  },
  {
    num: '04',
    title: 'Women & Child Welfare',
    dbCategory: 'Girls and Women Empowerment',
    summary: 'Monthly direct financial assistance, LPG cooking gas connections, Sukanya & girl-child education bonds, nutrition, and maternity support.',
    typicalBenefits: 'Monthly cash support, LPG subsidy, birth & education maturity grants',
    commonDocs: 'Aadhaar Card, Birth Certificate (for child), Bank Account, Residence Proof',
    icon: Users,
  },
  {
    num: '05',
    title: 'Employment',
    dbCategory: 'Employment and Unemployment Assistance',
    summary: 'Youth skill stipends, guaranteed rural wage days, unemployment allowance, and certified vocational placement drives across India.',
    typicalBenefits: '100+ wage days, certified training & monthly youth unemployment support',
    commonDocs: 'Aadhaar Card, Employment Exchange / e-Shram ID, Academic Marks Card',
    icon: Briefcase,
  },
  {
    num: '06',
    title: 'Housing',
    dbCategory: 'Housing and Home Construction',
    summary: 'Subsidized pucca home construction assistance, home-loan interest subvention, and urban/rural sanitation infrastructure.',
    typicalBenefits: '₹1.20 Lakh – ₹2.67 Lakh construction grant & interest subsidy',
    commonDocs: 'Aadhaar Card, Income Proof, Land Patta / Property Deed, Bank Passbook',
    icon: HomeIcon,
  },
  {
    num: '07',
    title: 'Pension',
    dbCategory: 'Pension and Retirement',
    summary: 'Guaranteed monthly social security for senior citizens, unorganized workers, widows, and persons with benchmark disabilities.',
    typicalBenefits: '₹1,000 – ₹5,000 monthly direct pension transfer & survivor protection',
    commonDocs: 'Aadhaar Card, Age Proof, Bank Passbook, Income / BPL Certificate',
    icon: Shield,
  },
  {
    num: '08',
    title: 'Business & Self Employment',
    dbCategory: 'MSME and Entrepreneurship',
    summary: 'Collateral-free Mudra micro-credit, PMEGP capital subsidy, artisan toolkits, street-vendor working capital, and startup seed funding.',
    typicalBenefits: '₹10,000 – ₹20 Lakh credit access & 15%–35% margin money subsidy',
    commonDocs: 'Aadhaar Card, PAN Card, Udyam Registration, Project Report, Bank Statement',
    icon: Coins,
  },
];

const CORE_DOCUMENTS_SPOTLIGHT = [
  { key: 'aadhaar', label: 'Aadhaar Card', search: 'Aadhaar' },
  { key: 'pan', label: 'PAN Card', search: 'PAN Card' },
  { key: 'voter', label: 'Voter ID', search: 'Voter ID' },
  { key: 'ration', label: 'Ration Card', search: 'Ration Card' },
  { key: 'caste', label: 'Caste Certificate', search: 'Caste Certificate' },
  { key: 'income', label: 'Income Certificate', search: 'Income Certificate' },
  { key: 'domicile', label: 'Domicile Certificate', search: 'Domicile' },
  { key: 'birth', label: 'Birth Certificate', search: 'Birth Certificate' },
  { key: 'other', label: 'Other Documents', search: 'Passport' },
];

function safeExternalUrl(url?: string): string {
  if (!url) return 'https://www.myscheme.gov.in/';
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
      ? parsed.toString()
      : 'https://www.myscheme.gov.in/';
  } catch {
    return 'https://www.myscheme.gov.in/';
  }
}

export const HomeShowcaseSections: React.FC<HomeShowcaseSectionsProps> = ({
  stats,
  savedSchemeIds,
  onOpenDirectory,
  onSelectScheme,
  onSaveScheme,
  onOpenDocuments,
  onStartEligibility,
  onOpenServices,
  onOpenTracker,
  onOpenAi,
}) => {
  const { tCategory } = useSchemeTranslation();

  // Section 1: Popular Categories interactive index
  const [selectedCatIdx, setSelectedCatIdx] = useState(0);
  const [showAll35Sectors, setShowAll35Sectors] = useState(false);

  // Section 2: Live Scheme Explorer Preview
  const [previewStateFilter, setPreviewStateFilter] = useState('All');
  const [previewSchemes, setPreviewSchemes] = useState<Scheme[]>([]);
  const [loadingPreviewSchemes, setLoadingPreviewSchemes] = useState(true);

  // Section 3: Live Document Centre Spotlight
  const [allDocs, setAllDocs] = useState<DocumentGuide[]>([]);
  const [selectedDocKey, setSelectedDocKey] = useState('aadhaar');
  const [docImgFailed, setDocImgFailed] = useState(false);
  const [svcImgFailed, setSvcImgFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setLoadingPreviewSchemes(true);
    const params = new URLSearchParams({
      paginated: 'true',
      limit: '4',
    });
    if (previewStateFilter !== 'All') {
      params.set('state', previewStateFilter);
    }

    fetch(`/api/schemes?${params.toString()}`)
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (!active) return;
        const list = Array.isArray(data?.items) ? data.items : Array.isArray(data?.schemes) ? data.schemes : [];
        setPreviewSchemes(list.slice(0, 4));
      })
      .catch(() => {
        if (active) setPreviewSchemes([]);
      })
      .finally(() => {
        if (active) setLoadingPreviewSchemes(false);
      });

    return () => {
      active = false;
    };
  }, [previewStateFilter]);

  useEffect(() => {
    let active = true;
    fetch('/api/documents')
      .then(res => (res.ok ? res.json() : []))
      .then(data => {
        if (active && Array.isArray(data)) {
          setAllDocs(data);
        }
      })
      .catch(() => {
        // Keep empty fallback gracefully
      });
    return () => {
      active = false;
    };
  }, []);

  const activeCategory = POPULAR_CATEGORIES[selectedCatIdx];
  const activeCatCount = stats.byCategory?.[activeCategory.dbCategory] || 0;
  const ActiveCategoryIcon = activeCategory.icon;

  const activeSpotlightMeta =
    CORE_DOCUMENTS_SPOTLIGHT.find(d => d.key === selectedDocKey) || CORE_DOCUMENTS_SPOTLIGHT[0];

  const resolvedDoc: DocumentGuide | undefined =
    selectedDocKey === 'other'
      ? allDocs.find(
          d =>
            d.name.toLowerCase().includes('passport') ||
            d.name.toLowerCase().includes('ews') ||
            d.name.toLowerCase().includes('driving')
        )
      : allDocs.find(d =>
          d.name.toLowerCase().includes(activeSpotlightMeta.search.toLowerCase())
        ) || allDocs[0];

  return (
    <div className="bg-[#080808] text-white">
      {/* SECTION 1: POPULAR CATEGORIES (ASYMMETRIC EDITORIAL INDEX) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-[#D4AF37]/15">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D4AF37]">
              POPULAR CATEGORIES · {stats.categories_count || 35} VERIFIED SECTORS
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1.5">
              Welfare Programs Organized by Life Stage & Need
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowAll35Sectors(prev => !prev)}
            className="text-xs font-bold text-[#F5D76E] hover:text-white inline-flex items-center gap-1.5 self-start sm:self-auto"
          >
            <span>
              {showAll35Sectors
                ? 'Hide All 35 Sectors'
                : `View All ${SCHEME_CATEGORIES.length} Sectors`}
            </span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 5 Cols: 8 Core Category Rows */}
          <div className="lg:col-span-5 divide-y divide-[#D4AF37]/15 border-y border-[#D4AF37]/20">
            {POPULAR_CATEGORIES.map((cat, idx) => {
              const isSelected = idx === selectedCatIdx;
              const liveCount = stats.byCategory?.[cat.dbCategory];
              return (
                <button
                  key={cat.num}
                  type="button"
                  onClick={() => setSelectedCatIdx(idx)}
                  className={`w-full py-3.5 px-3 text-left flex items-center justify-between gap-3 transition-colors ${
                    isSelected
                      ? 'bg-[#141414] text-white'
                      : 'hover:bg-[#0F0F0F] text-[#B8B8B8] hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`font-mono text-xs font-bold tabular-nums ${
                        isSelected ? 'text-[#F5D76E]' : 'text-[#D4AF37]/70'
                      }`}
                    >
                      {cat.num}
                    </span>
                    <span
                      className={`text-sm font-bold truncate ${
                        isSelected ? 'text-[#F5D76E]' : 'text-white'
                      }`}
                    >
                      {cat.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {liveCount !== undefined && liveCount > 0 && (
                      <span className="font-mono text-xs text-[#B8B8B8] tabular-nums">
                        {liveCount.toLocaleString('en-IN')}
                      </span>
                    )}
                    <ArrowRight
                      className={`w-3.5 h-3.5 transition-transform ${
                        isSelected ? 'text-[#F5D76E] translate-x-0.5' : 'text-[#D4AF37]/40'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right 7 Cols: Active Sector Architectural Spotlight */}
          <div className="lg:col-span-7 bg-[#111111] border border-[#D4AF37]/30 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D4AF37]/15 pb-5">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#171717] border border-[#D4AF37]/45 flex items-center justify-center shrink-0">
                  <ActiveCategoryIcon className="w-5 h-5 text-[#F5D76E]" />
                </div>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#D4AF37]">
                    SECTOR {activeCategory.num} · {activeCategory.dbCategory}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
                    {activeCategory.title}
                  </h3>
                </div>
              </div>

              {activeCatCount > 0 && (
                <div className="text-right">
                  <div className="text-2xl font-extrabold font-mono text-[#F5D76E] tabular-nums">
                    {activeCatCount.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-[#B8B8B8]">Verified Schemes</div>
                </div>
              )}
            </div>

            <p className="text-sm text-[#CCCCCC] leading-relaxed">{activeCategory.summary}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-1">
              <div className="border-t border-[#D4AF37]/20 pt-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#D4AF37]">
                  Typical Citizen Benefits
                </div>
                <p className="text-xs text-[#B8B8B8] mt-1 leading-relaxed">
                  {activeCategory.typicalBenefits}
                </p>
              </div>
              <div className="border-t border-[#D4AF37]/20 pt-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#D4AF37]">
                  Commonly Requested Documents
                </div>
                <p className="text-xs text-[#B8B8B8] mt-1 leading-relaxed">
                  {activeCategory.commonDocs}
                </p>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenDirectory({ category: activeCategory.dbCategory })}
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] hover:brightness-110 text-[#080808] font-extrabold text-xs inline-flex items-center gap-2 transition-all"
              >
                <span>Browse {activeCategory.title} Schemes</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onStartEligibility}
                className="px-4 py-3 rounded-xl bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/35 text-xs font-bold text-white transition-colors"
              >
                Check Eligibility
              </button>
            </div>
          </div>
        </div>

        {/* Optional Expandable 35-Sector Links */}
        {showAll35Sectors && (
          <div className="mt-8 pt-6 border-t border-[#D4AF37]/20">
            <div className="text-xs font-bold uppercase tracking-wider text-[#B8B8B8] mb-3">
              All {SCHEME_CATEGORIES.length} Official Welfare Categories
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 text-xs">
              {SCHEME_CATEGORIES.map(cat => {
                const cnt = stats.byCategory?.[cat];
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => onOpenDirectory({ category: cat })}
                    className="py-2 px-3 rounded-lg bg-[#111111] hover:bg-[#191919] border border-[#D4AF37]/15 hover:border-[#D4AF37]/50 text-left flex items-center justify-between gap-2 text-[#CCCCCC] hover:text-[#F5D76E] transition-colors"
                  >
                    <span className="truncate">{tCategory(cat)}</span>
                    {cnt !== undefined && (
                      <span className="font-mono text-[11px] text-[#D4AF37] tabular-nums shrink-0">
                        {cnt}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* SECTION 2: LIVE SCHEME EXPLORER PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-[#D4AF37]/15">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D4AF37]">
              SCHEME EXPLORER · CENTRAL & STATE DIRECTORY
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1.5">
              Verified Schemes With Clear Eligibility & Benefits
            </h2>
            <p className="text-sm text-[#B8B8B8] mt-1">
              Filter by state or jurisdiction, inspect required documents, and bookmark schemes to your personal tracker.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={previewStateFilter}
              onChange={e => setPreviewStateFilter(e.target.value)}
              aria-label="Filter scheme preview by State or UT"
              className="px-3.5 py-2.5 text-xs font-semibold text-white bg-[#111111] border border-[#D4AF37]/35 rounded-xl focus:outline-none focus:border-[#F5D76E]"
            >
              <option value="All" className="bg-[#111111]">All India (Central + States)</option>
              <option value="Central" className="bg-[#111111]">Central Government Only</option>
              {INDIAN_STATES_AND_UTS.map(s => (
                <option key={s.state} value={s.state} className="bg-[#111111]">
                  {s.state}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => onOpenDirectory({ state: previewStateFilter })}
              className="px-4 py-2.5 rounded-xl bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/40 text-xs font-bold text-[#F5D76E] inline-flex items-center gap-1.5"
            >
              <span>Open Full Explorer</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {loadingPreviewSchemes ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[1, 2, 3, 4].map(n => (
              <div
                key={n}
                className="h-48 rounded-2xl bg-[#111111] border border-[#D4AF37]/15 opacity-60"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {previewSchemes.map(scheme => {
              const isSaved = savedSchemeIds.includes(scheme.id);
              const docCount = Array.isArray(scheme.documents) ? scheme.documents.length : 0;
              return (
                <article
                  key={scheme.id}
                  className="bg-[#111111] border border-[#D4AF37]/25 hover:border-[#D4AF37]/60 rounded-2xl p-6 flex flex-col justify-between transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#D4AF37] mb-2">
                      <span>
                        {scheme.type} · {scheme.state_applicability} · {scheme.category}
                      </span>
                    </div>

                    <h3
                      onClick={() => onSelectScheme(scheme)}
                      className="text-lg font-bold text-white hover:text-[#F5D76E] cursor-pointer transition-colors leading-snug"
                    >
                      {scheme.title}
                    </h3>

                    <p className="text-xs text-[#8E8E8E] mt-1">{scheme.department}</p>

                    <p className="text-sm text-[#CCCCCC] mt-3 line-clamp-2 leading-relaxed">
                      {scheme.benefits || scheme.description}
                    </p>

                    <div className="mt-4 pt-3 border-t border-[#D4AF37]/15 text-xs text-[#B8B8B8] space-y-1">
                      <p className="line-clamp-1">
                        <span className="text-[#F5D76E] font-semibold">Eligibility: </span>
                        {scheme.eligibility_summary || 'See full eligibility rules'}
                      </p>
                      <p>
                        <span className="text-[#F5D76E] font-semibold">Documents: </span>
                        {docCount > 0 ? `${docCount} required documents listed` : 'Standard ID & proof'}
                      </p>
                    </div>
                  </div>

                  <div className="pt-5 mt-5 border-t border-[#D4AF37]/15 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectScheme(scheme)}
                        className="px-3.5 py-2 rounded-lg bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/35 text-xs font-bold text-white transition-colors"
                      >
                        View Details
                      </button>

                      <button
                        type="button"
                        onClick={() => onSaveScheme(scheme.id)}
                        className={`px-3 py-2 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                          isSaved
                            ? 'bg-[#D4AF37]/20 border-[#F5D76E] text-[#F5D76E]'
                            : 'bg-transparent border-[#D4AF37]/25 text-[#B8B8B8] hover:text-white'
                        }`}
                      >
                        {isSaved ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                        <span>{isSaved ? 'Saved' : 'Save'}</span>
                      </button>
                    </div>

                    <a
                      href={safeExternalUrl(scheme.official_link)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold text-[#F5D76E] hover:text-white inline-flex items-center gap-1"
                    >
                      <span>Official Portal</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION 3: DOCUMENT CENTRE SPOTLIGHT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-[#D4AF37]/15">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left 5 Cols: Document Vault Artwork & Core Selector */}
          <div className="lg:col-span-5 space-y-5">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D4AF37]">
                DOCUMENT CENTRE · 1,000+ PROCEDURES
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1.5">
                Official Government Documents, Step by Step
              </h2>
              <p className="text-sm text-[#B8B8B8] mt-2 leading-relaxed">
                Select any essential Indian identity or state certificate to inspect eligibility, required proof, processing fees, and official application steps.
              </p>
            </div>

            <div className="rounded-2xl overflow-hidden border border-[#D4AF37]/30 bg-[#111111]">
              <div className="aspect-video w-full overflow-hidden">
                {!docImgFailed ? (
                  <img
                    src="/src/assets/images/document_vault_emblem_1796390068795.jpg"
                    alt="Official Indian Government Document Vault Architecture"
                    referrerPolicy="no-referrer"
                    onError={() => setDocImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-[#171717] flex flex-col items-center justify-center p-6 text-center">
                    <FileText className="w-10 h-10 text-[#D4AF37] mb-2" />
                    <span className="text-xs font-bold text-[#F5D76E]">Document Information Centre</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right 7 Cols: Interactive 8+1 Document Tabs & Live Detail Preview */}
          <div className="lg:col-span-7 bg-[#111111] border border-[#D4AF37]/30 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CORE_DOCUMENTS_SPOTLIGHT.map(docTab => {
                const isSelected = docTab.key === selectedDocKey;
                return (
                  <button
                    key={docTab.key}
                    type="button"
                    onClick={() => setSelectedDocKey(docTab.key)}
                    className={`px-3 py-2 rounded-lg text-xs font-bold text-left border transition-colors truncate ${
                      isSelected
                        ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] border-[#F5D76E]'
                        : 'bg-[#171717] text-[#B8B8B8] border-[#D4AF37]/20 hover:text-white hover:border-[#D4AF37]/50'
                    }`}
                  >
                    {docTab.label}
                  </button>
                );
              })}
            </div>

            {resolvedDoc ? (
              <div className="space-y-5 pt-2 border-t border-[#D4AF37]/15">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#D4AF37]">
                      {resolvedDoc.category} · {resolvedDoc.department}
                    </div>
                    <h3 className="text-xl font-extrabold text-white mt-0.5">
                      {selectedDocKey === 'other'
                        ? 'Other Important Government Documents (EWS, Passport, DL, Ayushman, UDID)'
                        : resolvedDoc.name}
                    </h3>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-[#B8B8B8]">
                    <span className="inline-flex items-center gap-1">
                      <IndianRupee className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span className="font-mono text-white">{resolvedDoc.fees || 'Nominal / Free'}</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span className="font-mono text-white">{resolvedDoc.processing_time || '7–15 days'}</span>
                    </span>
                  </div>
                </div>

                <p className="text-sm text-[#CCCCCC] leading-relaxed">
                  {resolvedDoc.what_is_it || resolvedDoc.short_summary}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="border-t border-[#D4AF37]/15 pt-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#D4AF37] mb-2">
                      Required Proofs & Documents
                    </div>
                    <ul className="space-y-1.5 text-xs text-[#B8B8B8]">
                      {(resolvedDoc.required_documents || []).slice(0, 4).map((reqDoc, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-[#D4AF37] font-mono">0{i + 1}</span>
                          <span>{reqDoc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="border-t border-[#D4AF37]/15 pt-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#D4AF37] mb-2">
                      Application Process & Eligibility
                    </div>
                    <p className="text-xs text-[#B8B8B8] leading-relaxed mb-2">
                      {resolvedDoc.eligibility}
                    </p>
                    {resolvedDoc.online_steps && resolvedDoc.online_steps[0] && (
                      <p className="text-xs text-[#CCCCCC] leading-relaxed">
                        <span className="text-[#F5D76E] font-semibold">First Step: </span>
                        {resolvedDoc.online_steps[0]}
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenDocuments(selectedDocKey === 'other' ? undefined : resolvedDoc.id, 'top')
                    }
                    className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] hover:brightness-110 text-[#080808] font-extrabold text-xs inline-flex items-center gap-2"
                  >
                    <FolderOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {selectedDocKey === 'other'
                        ? 'Explore All 1,000+ Document Guides'
                        : `Open ${resolvedDoc.name} 20-Point Guide`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenDocuments(resolvedDoc.id, 'office')}
                    className="px-4 py-3 rounded-xl bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/35 text-xs font-bold text-white inline-flex items-center gap-1.5"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                    <span>Find Nearby Office</span>
                  </button>

                  {resolvedDoc.official_website && (
                    <a
                      href={safeExternalUrl(resolvedDoc.official_website)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-[#F5D76E] hover:text-white inline-flex items-center gap-1 ml-auto"
                    >
                      <span>Official Portal</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[#D4AF37]" />
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-[#B8B8B8]">
                Loading document guide repository...
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 4: CITIZEN SERVICES & AI HUB */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-[#D4AF37]/30 bg-[#111111]">
              <div className="aspect-video w-full overflow-hidden">
                {!svcImgFailed ? (
                  <img
                    src="/src/assets/images/citizen_services_beacon_1796390068714.jpg"
                    alt="SchemeSetu Citizen Services Digital Bridge"
                    referrerPolicy="no-referrer"
                    onError={() => setSvcImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-[#171717] flex flex-col items-center justify-center p-6 text-center">
                    <Compass className="w-10 h-10 text-[#D4AF37] mb-2" />
                    <span className="text-xs font-bold text-[#F5D76E]">Citizen Services Hub</span>
                  </div>
                )}
              </div>
              <div className="p-6 bg-[#0E0E0E] border-t border-[#D4AF37]/20">
                <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D4AF37]">
                  CITIZEN SERVICES DESK
                </div>
                <h2 className="font-display text-2xl font-extrabold text-white mt-1">
                  Every Utility Built Around Citizen Completion
                </h2>
                <p className="text-xs text-[#B8B8B8] mt-2 leading-relaxed">
                  Move directly from discovering a scheme to checking eligibility, gathering verified proofs, finding your nearest Seva Kendra, and tracking your application reference.
                </p>
                <button
                  type="button"
                  onClick={onOpenServices}
                  className="mt-4 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] hover:brightness-110 text-[#080808] font-extrabold text-xs inline-flex items-center gap-1.5"
                >
                  <span>Open Citizen Services Hub</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-[#D4AF37]/20 border-y border-[#D4AF37]/20">
            {[
              {
                num: '01',
                title: 'Eligibility Verification Engine',
                desc: 'Answer a quick 4-step profile to separate schemes into Eligible, Likely Eligible, and Missing Criteria.',
                cta: 'Check Eligibility',
                action: onStartEligibility,
              },
              {
                num: '02',
                title: 'Nearby Government Office & PIN Finder',
                desc: 'Verify any 6-digit Indian PIN code or use GPS to find Aadhaar Seva Kendras, CSCs, and Tehsil offices on the map.',
                cta: 'Locate Offices',
                action: () => onOpenDocuments('doc-aadhaar-card', 'office'),
              },
              {
                num: '03',
                title: 'Saved Schemes & Application Tracker',
                desc: 'Bookmark welfare programs, update submission status stages, and save official Application Reference Numbers.',
                cta: 'Open Tracker',
                action: onOpenTracker,
              },
              {
                num: '04',
                title: 'Scheme Setu AI & Live Voice Assistant',
                desc: 'Ask questions by text or voice across 32+ Indian languages, get real database answers, and jump straight to tools.',
                cta: 'Launch AI Assistant',
                action: onOpenAi,
              },
            ].map(row => (
              <div
                key={row.num}
                className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <span className="font-mono text-xs font-bold text-[#F5D76E] pt-0.5 tabular-nums">
                    {row.num}
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      {row.num === '04' && <Sparkles className="w-4 h-4 text-[#D4AF37]" />}
                      <span>{row.title}</span>
                    </h3>
                    <p className="text-xs text-[#B8B8B8] mt-1 leading-relaxed max-w-xl">
                      {row.desc}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={row.action}
                  className="px-4 py-2 rounded-lg bg-[#141414] hover:bg-[#1E1E1E] border border-[#D4AF37]/35 hover:border-[#F5D76E] text-xs font-bold text-[#F5D76E] whitespace-nowrap shrink-0 transition-colors self-start sm:self-center inline-flex items-center gap-1.5"
                >
                  <span>{row.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
