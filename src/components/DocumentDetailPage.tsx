import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  CalendarCheck,
  MapPin,
  SearchCheck,
  Download,
  Globe,
  PlayCircle,
  ClipboardList,
  IndianRupee,
  Building2,
  PhoneCall,
  RefreshCw,
  FileWarning,
  Edit3,
  AlertTriangle,
  Languages,
  CheckSquare,
  Square,
  X,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  ShieldCheck,
  Sparkles,
  Check,
  ListChecks,
  Printer,
  UserCheck,
  FileCheck2,
  AlertOctagon,
  Users,
  BadgeCheck
} from 'lucide-react';
import {
  DocumentGuide,
  DocumentTranslationContent,
  DocumentFAQ,
  DocumentChecklistItem,
  DocumentApplicantCategoryDoc,
  SelectedOffice,
  UserLocationContext,
} from '../types';
import { INDIAN_STATES_AND_UTS, getStatePortalInfo } from '../data/indianStatesDistricts';
import { LANGUAGES } from '../i18n';
import { getTranslatedStepperSteps } from '../data/docUiTranslations';
import { useSchemeTranslation } from '../context/SchemeTranslationContext';
import { DocumentSamplePreview } from './DocumentSamplePreview';
import { GovernmentOfficeFinder } from './GovernmentOfficeFinder';

interface DocumentDetailPageProps {
  documentId: string;
  initialState: string;
  initialDistrict: string;
  focusSection?: 'office' | 'top' | null;
  focusToken?: number;
  language: string;
  setLanguage: (lang: string) => void;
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
  onContextLocationChange?: (state: string, district: string) => void;
  onBack: () => void;
}

function safeExternalUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function getEmbeddableVideo(url?: string | null): { kind: 'youtube'; embedUrl: string } | { kind: 'video'; src: string } | null {
  const validUrl = safeExternalUrl(url);
  if (!validUrl) return null;
  try {
    const parsed = new URL(validUrl);
    const host = parsed.hostname.toLowerCase();

    if (host.includes('youtube.com') || host.includes('youtu.be')) {
      let videoId = '';
      if (host.includes('youtu.be')) {
        videoId = parsed.pathname.replace(/^\/+/, '').split('/')[0] || '';
      } else if (parsed.pathname === '/watch') {
        videoId = parsed.searchParams.get('v') || '';
      } else if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/embed/')[1]?.split('/')[0] || '';
      } else if (parsed.pathname.startsWith('/shorts/')) {
        videoId = parsed.pathname.split('/shorts/')[1]?.split('/')[0] || '';
      }
      if (/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
        return {
          kind: 'youtube',
          embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`,
        };
      }
      return null;
    }

    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(parsed.pathname)) {
      return { kind: 'video', src: validUrl };
    }
  } catch {
    return null;
  }
  return null;
}

function getOrCreateSessionKey(): string {
  try {
    const existing = localStorage.getItem('jansamasya_doc_session_key');
    if (existing && existing.length >= 6) return existing;
    const generated = `js_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem('jansamasya_doc_session_key', generated);
    return generated;
  } catch {
    return 'default-citizen-session';
  }
}

export const DocumentDetailPage: React.FC<DocumentDetailPageProps> = ({
  documentId,
  initialState,
  initialDistrict,
  focusSection = null,
  focusToken = 0,
  language,
  setLanguage,
  selectedOffice = null,
  userLocation = null,
  onSelectOffice,
  onBookAppointmentForOffice,
  onLocationResolved,
  onContextLocationChange,
  onBack,
}) => {
  const { dtDoc, st, tDocCategory, tState, tDynamic, translateDynamicTexts } = useSchemeTranslation();
  const [doc, setDoc] = useState<DocumentGuide | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedState, setSelectedState] = useState(initialState || 'All');
  const [selectedDistrict, setSelectedDistrict] = useState(initialDistrict || 'All Districts');
  const [checkedDocs, setCheckedDocs] = useState<Record<number, boolean>>({});
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [progressSaving, setProgressSaving] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [infoModal, setInfoModal] = useState<{ title: string; body: string; link?: string; linkLabel?: string } | null>(null);
  const [translating, setTranslating] = useState(false);
  const [translateNotice, setTranslateNotice] = useState('');
  const [translateError, setTranslateError] = useState(false);

  const docsSectionRef = useRef<HTMLDivElement>(null);
  const officeSectionRef = useRef<HTMLDivElement>(null);
  const videoSectionRef = useRef<HTMLDivElement>(null);
  const trackingSectionRef = useRef<HTMLDivElement>(null);
  const translateCooldownUntilRef = useRef<number>(0);
  const autoTranslatedKeysRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (initialState && initialState !== 'All') {
      setSelectedState(initialState);
    }
  }, [initialState, focusToken]);

  useEffect(() => {
    if (!loading && doc && focusSection === 'office' && officeSectionRef.current) {
      const timer = setTimeout(() => {
        officeSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [loading, doc, focusSection, focusToken]);

  useEffect(() => {
    setCheckedDocs({});
    fetchDocumentDetail();
  }, [documentId, selectedState, selectedDistrict]);

  useEffect(() => {
    onContextLocationChange?.(selectedState, selectedDistrict);
  }, [selectedState, selectedDistrict, onContextLocationChange]);

  useEffect(() => {
    setTranslateNotice('');
    setTranslateError(false);
  }, [language, documentId]);

  useEffect(() => {
    loadSavedStepProgress();
  }, [documentId]);

  const fetchDocumentDetail = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (selectedState && selectedState !== 'All') params.append('state', selectedState);
      if (selectedDistrict && selectedDistrict !== 'All Districts') params.append('district', selectedDistrict);
      const res = await fetch(`/api/documents/${encodeURIComponent(documentId)}?${params.toString()}`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to load document guide');
      }
      const data: DocumentGuide = await res.json();
      setDoc(data);
    } catch (err: any) {
      setError(err.message || 'Unable to load document guide');
    } finally {
      setLoading(false);
    }
  };

  const loadSavedStepProgress = async () => {
    const localKey = `doc_stepper_progress_${documentId}`;
    let fallbackSteps: number[] = [];
    try {
      const savedLocal = localStorage.getItem(localKey);
      if (savedLocal) {
        const parsed = JSON.parse(savedLocal);
        if (Array.isArray(parsed)) {
          fallbackSteps = parsed.filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 8);
          setCompletedSteps(fallbackSteps);
        }
      }
    } catch {
      // ignore localStorage read issues
    }

    try {
      const sessionKey = getOrCreateSessionKey();
      const res = await fetch(`/api/documents/${encodeURIComponent(documentId)}/progress?sessionKey=${encodeURIComponent(sessionKey)}`);
      if (res.ok) {
        const data = await res.json();
        const rawSteps = data.completed_steps ?? data.completedSteps;
        if (Array.isArray(rawSteps)) {
          const valid = rawSteps.filter((n: unknown): n is number => typeof n === 'number' && n >= 1 && n <= 8);
          if (valid.length > 0 || fallbackSteps.length === 0) {
            setCompletedSteps(valid);
            try {
              localStorage.setItem(localKey, JSON.stringify(valid));
            } catch {
              // ignore
            }
          }
        }
      }
    } catch {
      // keep localStorage state offline
    }
  };

  const toggleStepCompletion = async (stepNumber: number) => {
    const updated = completedSteps.includes(stepNumber)
      ? completedSteps.filter(s => s !== stepNumber)
      : [...completedSteps, stepNumber].sort((a, b) => a - b);

    setCompletedSteps(updated);
    const localKey = `doc_stepper_progress_${documentId}`;
    try {
      localStorage.setItem(localKey, JSON.stringify(updated));
    } catch {
      // ignore
    }

    setProgressSaving(true);
    try {
      const sessionKey = getOrCreateSessionKey();
      await fetch(`/api/documents/${encodeURIComponent(documentId)}/progress`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionKey, completedSteps: updated }),
      });
    } catch {
      // Offline mode keeps localStorage copy
    } finally {
      setProgressSaving(false);
    }
  };

  const handleStateChange = (newState: string) => {
    setSelectedState(newState);
    setSelectedDistrict('All Districts');
  };

  const handleTranslateFullGuide = async (isAuto = false) => {
    if (!doc || language === 'en') return;
    if (!isAuto) {
      translateCooldownUntilRef.current = 0;
    } else if (Date.now() < translateCooldownUntilRef.current) {
      return;
    }
    setTranslating(true);
    setTranslateNotice('');
    setTranslateError(false);
    try {
      const langObj = LANGUAGES.find(l => l.code === language);
      const res = await fetch(`/api/documents/${encodeURIComponent(doc.id)}/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetLanguage: language,
          targetLanguageName: langObj?.name || language,
        }),
      });
      if (res.status === 429 || res.status === 503) {
        translateCooldownUntilRef.current = Date.now() + 2 * 60 * 1000;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setTranslateError(true);
        setTranslateNotice(data.error || st('translationUnavailableNotice'));
        return;
      }
      if (data.translation) {
        setDoc(prev =>
          prev
            ? {
                ...prev,
                translations: {
                  ...prev.translations,
                  [language]: data.translation,
                },
              }
            : prev
        );
        setTranslateError(false);
        setTranslateNotice('');
      }
    } catch {
      setTranslateError(true);
      setTranslateNotice(st('translationUnavailableNotice'));
    } finally {
      setTranslating(false);
    }
  };

  // Automatically trigger full translation when user switches language
  useEffect(() => {
    if (!doc || loading || language === 'en') return;
    const trExisting = doc.translations?.[language];
    const alreadyComplete = Boolean(
      trExisting?.what_is_it &&
      trExisting?.online_steps?.length &&
      trExisting?.download_procedure
    );
    if (!alreadyComplete) {
      const key = `${doc.id}:${language}`;
      if (!autoTranslatedKeysRef.current.has(key)) {
        autoTranslatedKeysRef.current.add(key);
        handleTranslateFullGuide(true);
      }
    }

    // Queue state-specific procedure overrides, video metadata & fallback strings for dynamic UI translation
    const extraTexts: string[] = [];
    if (doc.video_title) extraTexts.push(doc.video_title);
    if (doc.video_description) extraTexts.push(doc.video_description);
    if (doc.video_language) extraTexts.push(doc.video_language);
    if (doc.min_age_requirement) extraTexts.push(doc.min_age_requirement);
    if (doc.applicable_jurisdiction) extraTexts.push(doc.applicable_jurisdiction);
    if (doc.active_state_procedure) {
      const sp = doc.active_state_procedure;
      if (sp.portal_name) extraTexts.push(sp.portal_name);
      if (sp.state_fees) extraTexts.push(sp.state_fees);
      if (sp.state_processing_time) extraTexts.push(sp.state_processing_time);
      if (sp.office_finder_info) extraTexts.push(sp.office_finder_info);
      if (sp.state_online_steps?.length) extraTexts.push(...sp.state_online_steps);
      if (sp.state_offline_steps?.length) extraTexts.push(...sp.state_offline_steps);
      if (sp.required_docs_override?.length) extraTexts.push(...sp.required_docs_override);
    }
    if (language !== 'hi' && language !== 'cg') {
      const baseSteps = getTranslatedStepperSteps(
        'en',
        doc.name,
        doc.official_website,
        doc.fees,
        doc.tracking_info
      );
      baseSteps.forEach(s => {
        extraTexts.push(s.title, s.desc);
      });
    }
    if (extraTexts.length > 0) {
      translateDynamicTexts(extraTexts);
    }
  }, [doc, loading, language, translateDynamicTexts]);

  const handleDownloadOfflineChecklist = () => {
    if (!doc) return;
    const missingItems = effectiveChecklistItems
      .filter((_, idx) => !checkedDocs[idx])
      .map(item => `  - [${item.mandatory ? 'MANDATORY' : 'OPTIONAL'}] ${item.label}`);

    const content = [
      `JAN SAMASYA / SCHEMESETU — OFFICIAL 20-POINT DOCUMENT GUIDE`,
      `=============================================================`,
      `Document: ${tDoc.name}`,
      `Category: ${tDocCategory(doc.category)}`,
      `Jurisdiction: ${selectedState === 'All' ? tDoc.applicable_jurisdiction : `${tState(selectedState)}${selectedDistrict !== 'All Districts' ? ` (${selectedDistrict})` : ''}`}`,
      `Official Source: ${tDoc.official_source_name} (${effectiveOfficialUrl})`,
      `Verification Status: ${doc.verification_status} (Last Verified: ${doc.last_verified})`,
      `Official Portal: ${effectiveApplyUrl}`,
      `Fees: ${effectiveFees}`,
      `Processing Time: ${effectiveTime}`,
      `Minimum Age Requirement: ${tDoc.min_age_requirement}`,
      ``,
      `INTERACTIVE DOCUMENT CHECKLIST:`,
      ...effectiveChecklistItems.map((item, i) => {
        const mark = checkedDocs[i] ? 'X' : ' ';
        const reqTag = item.mandatory ? 'Mandatory' : 'Optional';
        const altStr = item.alternatives?.length ? ` (Alternatives: ${item.alternatives.join(', ')})` : '';
        return `  [${mark}] ${i + 1}. [${reqTag}] ${item.label}${altStr}`;
      }),
      ``,
      `MISSING / UNCHECKED DOCUMENTS:`,
      ...(missingItems.length > 0 ? missingItems : ['  All listed documents checked ready!']),
      ``,
      `IDENTITY / ADDRESS / DOB PROOFS:`,
      `  Identity Proof: ${tDoc.identity_proof_reqs.join('; ')}`,
      `  Address Proof: ${tDoc.address_proof_reqs.join('; ')}`,
      `  Date of Birth Proof: ${tDoc.dob_proof_reqs.join('; ')}`,
      ``,
      `ONLINE STEPS:`,
      ...effectiveOnlineSteps.map((s, i) => `  ${i + 1}. ${s}`),
      ``,
      `OFFLINE STEPS:`,
      ...effectiveOfflineSteps.map((s, i) => `  ${i + 1}. ${s}`),
      ``,
      `DOWNLOAD PROCEDURE:`,
      `  ${tDoc.download_procedure}`,
      ``,
      `COMMON MISTAKES TO AVOID:`,
      ...tDoc.common_mistakes.map((m, i) => `  ${i + 1}. ${m}`),
      ``,
      `APPOINTMENT & TRACKING:`,
      `  Appointment: ${tDoc.appointment_info}`,
      `  Tracking: ${tDoc.tracking_info}`,
      ``,
      `DEPARTMENT & HELPLINE:`,
      `  ${tDoc.department}`,
      `  ${doc.helpline}`,
      `  Requirements Source: ${tDoc.requirements_source}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.slug || 'document'}-checklist-and-guide.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="bg-[#080808] text-white min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="animate-pulse space-y-6">
            <div className="h-12 bg-[#151515] border border-[#D4AF37]/20 rounded-2xl w-1/3" />
            <div className="h-64 bg-[#151515] border border-[#D4AF37]/20 rounded-3xl" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="h-44 bg-[#151515] border border-[#D4AF37]/20 rounded-2xl" />
              <div className="h-44 bg-[#151515] border border-[#D4AF37]/20 rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !doc) {
    return (
      <div className="bg-[#080808] text-white min-h-screen flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full bg-[#151515] border border-[#D4AF37]/35 rounded-3xl p-8 text-center space-y-4">
          <AlertTriangle className="w-12 h-12 text-[#D4AF37] mx-auto" />
          <h2 className="text-xl font-bold text-white">{error || st('docNoMatchTitle')}</h2>
          <button
            onClick={onBack}
            className="px-6 py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] rounded-xl font-extrabold text-sm hover:brightness-105"
          >
            {dtDoc('backToDirectory')}
          </button>
        </div>
      </div>
    );
  }

  const tr: DocumentTranslationContent = language !== 'en' && doc.translations?.[language] ? doc.translations[language] : {};
  const tDoc = {
    name: tr.name || doc.name,
    short_summary: tr.short_summary || doc.short_summary,
    what_is_it: tr.what_is_it || doc.what_is_it,
    why_required: tr.why_required || doc.why_required,
    eligibility: tr.eligibility || doc.eligibility,
    min_age_requirement: tr.min_age_requirement || tDynamic(doc.min_age_requirement) || st('docVerifyDeptWarning'),
    required_documents: tr.required_documents && tr.required_documents.length > 0 ? tr.required_documents : doc.required_documents,
    checklist_items: (tr.checklist_items && tr.checklist_items.length > 0 ? tr.checklist_items : doc.checklist_items) || [],
    identity_proof_reqs: (tr.identity_proof_reqs && tr.identity_proof_reqs.length > 0 ? tr.identity_proof_reqs : doc.identity_proof_reqs) || [],
    address_proof_reqs: (tr.address_proof_reqs && tr.address_proof_reqs.length > 0 ? tr.address_proof_reqs : doc.address_proof_reqs) || [],
    dob_proof_reqs: (tr.dob_proof_reqs && tr.dob_proof_reqs.length > 0 ? tr.dob_proof_reqs : doc.dob_proof_reqs) || [],
    additional_category_docs:
      (tr.additional_category_docs && tr.additional_category_docs.length > 0
        ? tr.additional_category_docs
        : doc.additional_category_docs) || [],
    online_steps: tr.online_steps && tr.online_steps.length > 0 ? tr.online_steps : doc.online_steps,
    offline_steps: tr.offline_steps && tr.offline_steps.length > 0 ? tr.offline_steps : doc.offline_steps,
    fees: tr.fees || doc.fees,
    processing_time: tr.processing_time || doc.processing_time,
    appointment_info: tr.appointment_info || doc.appointment_info,
    tracking_info: tr.tracking_info || doc.tracking_info,
    download_procedure:
      tr.download_procedure ||
      doc.download_procedure ||
      st('docFallbackDownloadProc'),
    correction_steps: tr.correction_steps && tr.correction_steps.length > 0 ? tr.correction_steps : doc.correction_steps,
    renewal_steps: tr.renewal_steps && tr.renewal_steps.length > 0 ? tr.renewal_steps : doc.renewal_steps,
    duplicate_steps: tr.duplicate_steps && tr.duplicate_steps.length > 0 ? tr.duplicate_steps : doc.duplicate_steps,
    common_mistakes: (tr.common_mistakes && tr.common_mistakes.length > 0 ? tr.common_mistakes : doc.common_mistakes) || [],
    department: tr.department || doc.department,
    grievance_info: tr.grievance_info || doc.grievance_info,
    official_source_name: tr.official_source_name || doc.official_source_name || doc.department,
    applicable_jurisdiction:
      tr.applicable_jurisdiction ||
      tDynamic(doc.applicable_jurisdiction) ||
      (doc.is_state_dependent ? dtDoc('stateRuleActiveBadge') : dtDoc('centralRuleBadge')),
    requirements_source:
      tr.requirements_source || doc.requirements_source || `${tr.department || doc.department}`,
  };

  const stateProc = doc.active_state_procedure;
  const statePortalMeta = selectedState !== 'All' ? getStatePortalInfo(selectedState) : undefined;
  const districtsForState = statePortalMeta?.districts || ['All Districts'];

  const effectiveApplyUrl = safeExternalUrl(stateProc?.portal_url) || safeExternalUrl(doc.official_website) || 'https://services.india.gov.in/';
  const effectiveAppointmentUrl = safeExternalUrl(stateProc?.appointment_url) || safeExternalUrl(doc.appointment_url);
  const effectiveTrackingUrl = safeExternalUrl(doc.tracking_url) || effectiveApplyUrl;
  const effectiveOfficialUrl = safeExternalUrl(doc.official_website) || 'https://services.india.gov.in/';
  const effectiveDownloadUrl = safeExternalUrl(doc.download_form_url);
  const rawFees = stateProc?.state_fees ? tDynamic(stateProc.state_fees) : tDoc.fees;
  const rawTime = stateProc?.state_processing_time ? tDynamic(stateProc.state_processing_time) : tDoc.processing_time;
  const effectiveFees = rawFees && rawFees.trim() ? rawFees : st('docVerifyDeptWarning');
  const effectiveTime = rawTime && rawTime.trim() ? rawTime : st('docVerifyDeptWarning');
  const effectiveRequiredDocs =
    stateProc?.required_docs_override && stateProc.required_docs_override.length > 0
      ? stateProc.required_docs_override.map(d => tDynamic(d))
      : tDoc.required_documents;

  const effectiveChecklistItems: DocumentChecklistItem[] =
    stateProc?.required_docs_override && stateProc.required_docs_override.length > 0
      ? stateProc.required_docs_override.map((label, idx) => ({
          label: tDynamic(label),
          mandatory: true,
          note: idx === 0 ? `${tState(selectedState)} — ${dtDoc('stateSpecificNote')}` : undefined,
        }))
      : tDoc.checklist_items.length > 0
      ? tDoc.checklist_items
      : effectiveRequiredDocs.map(label => ({
          label,
          mandatory: !/optional|if applicable/i.test(label),
        }));

  const missingMandatoryDocs = effectiveChecklistItems
    .map((item, idx) => ({ item, idx }))
    .filter(({ item, idx }) => item.mandatory && !checkedDocs[idx]);
  const missingOptionalDocs = effectiveChecklistItems
    .map((item, idx) => ({ item, idx }))
    .filter(({ item, idx }) => !item.mandatory && !checkedDocs[idx]);

  const effectiveOnlineSteps =
    stateProc?.state_online_steps && stateProc.state_online_steps.length > 0
      ? stateProc.state_online_steps.map(s => tDynamic(s))
      : tDoc.online_steps;
  const effectiveOfflineSteps =
    stateProc?.state_offline_steps && stateProc.state_offline_steps.length > 0
      ? stateProc.state_offline_steps.map(s => tDynamic(s))
      : tDoc.offline_steps;

  const embeddableVideo = getEmbeddableVideo(doc.video_tutorial_url);
  const effectiveFaqs: DocumentFAQ[] = (tr.faqs && tr.faqs.length > 0 ? tr.faqs : doc.faqs) || [];

  const defaultStepper = getTranslatedStepperSteps(
    language === 'hi' || language === 'cg' ? language : 'en',
    tDoc.name,
    effectiveApplyUrl,
    effectiveFees,
    tDoc.tracking_info
  ).map(s => ({
    ...s,
    title: language === 'hi' || language === 'cg' || language === 'en' ? s.title : tDynamic(s.title),
    desc: language === 'hi' || language === 'cg' || language === 'en' ? s.desc : tDynamic(s.desc),
  }));
  const stepperSteps =
    tr.stepper_steps && tr.stepper_steps.length === 8
      ? tr.stepper_steps.map((s, idx) => ({
          stepNumber: idx + 1,
          title: s.title,
          desc: s.desc,
        }))
      : defaultStepper;

  const completionPct = Math.round((completedSteps.length / 8) * 100);
  const hasFullRegionalTranslation =
    language === 'en' ||
    Boolean(doc.translations?.[language]?.what_is_it && doc.translations?.[language]?.online_steps?.length && doc.translations?.[language]?.download_procedure);

  return (
    <div className="bg-[#080808] text-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Top Bar: Back + State / District / Language Selectors */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#151515] p-4 sm:p-5 rounded-2xl border border-[#D4AF37]/30 shadow-xl">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-bold text-[#F5D76E] hover:text-white whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-[#D4AF37] rounded-lg px-2 py-1.5 w-fit transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
            <span>{dtDoc('backToDirectory')}</span>
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1 lg:max-w-3xl">
            <div>
              <label htmlFor="detail-state-select" className="block text-[10px] font-bold uppercase tracking-wider text-[#F5D76E] mb-1">
                {dtDoc('selectState')}
              </label>
              <select
                id="detail-state-select"
                value={selectedState}
                onChange={e => handleStateChange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#D4AF37]/30 bg-[#202020] text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
              >
                <option value="All">{st('docAllIndiaCentral')}</option>
                {INDIAN_STATES_AND_UTS.map(s => (
                  <option key={s.state} value={s.state}>
                    {tState(s.state)} {s.type === 'Union Territory' ? st('docUtTag') : st('docStateTag')}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="detail-district-select" className="block text-[10px] font-bold uppercase tracking-wider text-[#F5D76E] mb-1">
                {dtDoc('selectDistrict')}
              </label>
              <select
                id="detail-district-select"
                value={selectedDistrict}
                onChange={e => setSelectedDistrict(e.target.value)}
                disabled={selectedState === 'All'}
                className="w-full px-3 py-2 rounded-xl border border-[#D4AF37]/30 bg-[#202020] text-xs font-semibold text-white disabled:opacity-45 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
              >
                {districtsForState.map(d => (
                  <option key={d} value={d}>
                    {d === 'All Districts' ? st('officeAllDistrictsOpt') : d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="detail-lang-select" className="block text-[10px] font-bold uppercase tracking-wider text-[#F5D76E] mb-1">
                {st('docPreferredLang')}
              </label>
              <select
                id="detail-lang-select"
                value={language}
                onChange={e => setLanguage(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#D4AF37]/30 bg-[#202020] text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
              >
                {LANGUAGES.map(l => (
                  <option key={l.code} value={l.code}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Regional Automatic / On-Demand Translation Status */}
        {(!hasFullRegionalTranslation || translating || translateError || translateNotice) && language !== 'en' && (
          <div className={`border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            translateError && !translating ? 'bg-amber-950/35 border-amber-500/40' : 'bg-[#151515] border-[#D4AF37]/40'
          }`}>
            <div className="flex items-start gap-2.5 text-xs text-[#B8B8B8]">
              <Languages className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-bold text-white">
                  {translating
                    ? st('docTranslatingFullGuide')
                    : translateError
                    ? st('translationUnavailableNotice')
                    : st('docTranslatingFullGuide')}
                </p>
                {translateNotice && !translateError && <p className="text-[#F5D76E] mt-1 font-medium">{translateNotice}</p>}
              </div>
            </div>
            {(!hasFullRegionalTranslation || translateError) && (
              <button
                type="button"
                onClick={() => handleTranslateFullGuide(false)}
                disabled={translating}
                className="px-4 py-2 bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] text-xs font-extrabold rounded-xl whitespace-nowrap shrink-0 disabled:opacity-50 inline-flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${translating ? 'animate-spin' : ''}`} />
                <span>
                  {translating
                    ? st('docTranslatingGuideBtn')
                    : translateError
                    ? st('retryTranslationBtn')
                    : st('docTranslateFullBtn')}
                </span>
              </button>
            )}
          </div>
        )}

        {/* Hero Header + Sample Specimen Preview + Primary Actions Bar */}
        <section className="bg-[#151515] rounded-3xl border border-[#D4AF37]/35 shadow-2xl overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-8 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="text-[#F5D76E] uppercase tracking-wider font-extrabold">
                  {tDocCategory(doc.category)}
                </span>
                <span className="text-[#D4AF37]/40">·</span>
                <span className="px-2 py-0.5 rounded bg-[#202020] border border-[#D4AF37]/30 text-[#F5D76E] text-[11px] font-bold">
                  {doc.is_state_dependent ? dtDoc('stateRuleActiveBadge') : dtDoc('centralRuleBadge')}
                </span>
                <span className="text-[#D4AF37]/40">·</span>
                {doc.verification_status === 'Verified' ? (
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    {dtDoc('verified')}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-amber-400 font-bold">
                    <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                    {dtDoc('verificationPending')}
                  </span>
                )}
                <span className="text-[#D4AF37]/40">·</span>
                <span className="text-[#B8B8B8]">
                  {dtDoc('lastVerified')}: {doc.last_verified}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">{tDoc.name}</h1>
              <p className="text-[#B8B8B8] text-sm sm:text-base leading-relaxed">{tDoc.short_summary}</p>

              {/* Quick Facts Row (Fees, Processing Time, Minimum Age Requirement) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="p-4 rounded-2xl bg-[#202020] border border-[#D4AF37]/25">
                  <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F5D76E]">
                    <IndianRupee className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                    {dtDoc('fees')}
                  </span>
                  <p className="text-xs sm:text-sm font-semibold text-white mt-1.5">{effectiveFees}</p>
                </div>
                <div className="p-4 rounded-2xl bg-[#202020] border border-[#D4AF37]/25">
                  <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F5D76E]">
                    <Clock className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                    {dtDoc('processingTime')}
                  </span>
                  <p className="text-xs sm:text-sm font-semibold text-white mt-1.5">{effectiveTime}</p>
                </div>
                <div className="p-4 rounded-2xl bg-[#202020] border border-[#D4AF37]/25">
                  <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F5D76E]">
                    <UserCheck className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                    {dtDoc('minAgeReq')}
                  </span>
                  <p className="text-xs sm:text-sm font-semibold text-white mt-1.5">{tDoc.min_age_requirement}</p>
                </div>
              </div>

              {/* Active State Context Note */}
              <div className="p-3.5 rounded-2xl bg-[#080808] border border-[#D4AF37]/25 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[#B8B8B8]">
                  {st('docActiveJurisdiction')}{' '}
                  <strong className="text-[#F5D76E]">
                    {selectedState === 'All'
                      ? tDoc.applicable_jurisdiction
                      : `${tState(selectedState)}${selectedDistrict !== 'All Districts' ? ` · ${selectedDistrict}` : ''}`}
                  </strong>
                </span>
                <span className="text-[#B8B8B8]">
                  {st('docDeptPrefix')} <strong className="text-white">{tDoc.department}</strong>
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <DocumentSamplePreview
                sampleType={doc.sample_type}
                documentName={tDoc.name}
                sampleImageUrl={doc.sample_image_url}
                language={language}
              />
              <p className="text-[11px] text-[#B8B8B8] text-center mt-2">
                {st('docSpecimenNotice')}
              </p>
            </div>
          </div>

          {/* Working Action Bar (Apply Now, Book Appointment, Find Nearest Office, Track Application, Watch Video, Download, Official Website, Docs) */}
          <div className="px-6 sm:px-8 py-5 bg-[#202020] border-t border-[#D4AF37]/25">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {/* D. APPLY NOW (Prominent Gold CTA) */}
              <a
                href={effectiveApplyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-3 py-3 bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] hover:brightness-105 text-[#080808] text-xs font-extrabold rounded-xl shadow-lg transition-all text-center"
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{dtDoc('applyNowBtn')}</span>
              </a>

              {/* C. BOOK APPOINTMENT */}
              {effectiveAppointmentUrl ? (
                <a
                  href={effectiveAppointmentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 px-3 py-3 bg-[#151515] hover:bg-[#080808] text-[#F5D76E] border border-[#D4AF37]/50 text-xs font-bold rounded-xl transition-colors text-center"
                >
                  <CalendarCheck className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" aria-hidden="true" />
                  <span>{dtDoc('bookAppointmentBtn')}</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    setInfoModal({
                      title: `${dtDoc('bookAppointmentBtn')} — ${tDoc.name}`,
                      body:
                        `${tDoc.appointment_info}\n\n${st('docDeptPrefix')} ${tDoc.department}` +
                        (statePortalMeta
                          ? `\n\n${tState(statePortalMeta.state)}: ${statePortalMeta.kendraName} · ${statePortalMeta.portalName} (${statePortalMeta.portalUrl})`
                          : ''),
                      link: effectiveApplyUrl,
                      linkLabel: dtDoc('officialSiteBtn'),
                    })
                  }
                  className="flex items-center justify-center gap-2 px-3 py-3 bg-[#151515] hover:bg-[#080808] text-[#F5D76E] border border-[#D4AF37]/50 text-xs font-bold rounded-xl transition-colors text-center"
                >
                  <CalendarCheck className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" aria-hidden="true" />
                  <span>{dtDoc('bookAppointmentBtn')}</span>
                </button>
              )}

              {/* A. FIND NEAREST GOVERNMENT OFFICE */}
              <button
                type="button"
                onClick={() => officeSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className="flex items-center justify-center gap-2 px-3 py-3 bg-[#151515] hover:bg-[#080808] text-white border border-[#D4AF37]/40 text-xs font-bold rounded-xl transition-colors text-center"
              >
                <MapPin className="w-3.5 h-3.5 text-[#F5D76E] shrink-0" aria-hidden="true" />
                <span>{dtDoc('findOfficeBtn')}</span>
              </button>

              {/* E. TRACK APPLICATION */}
              <button
                type="button"
                onClick={() => trackingSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className="flex items-center justify-center gap-2 px-3 py-3 bg-[#151515] hover:bg-[#080808] text-white border border-[#D4AF37]/40 text-xs font-bold rounded-xl transition-colors text-center"
              >
                <SearchCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                <span>{dtDoc('trackAppBtn')}</span>
              </button>

              {/* B. WATCH VIDEO GUIDE */}
              <button
                type="button"
                onClick={() => videoSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className="flex items-center justify-center gap-2 px-3 py-3 bg-[#151515] hover:bg-[#080808] text-white border border-[#D4AF37]/30 text-xs font-bold rounded-xl transition-colors text-center"
              >
                <PlayCircle className="w-3.5 h-3.5 text-[#F5D76E] shrink-0" aria-hidden="true" />
                <span>{dtDoc('watchVideoBtn')}</span>
              </button>

              {/* DOWNLOAD CHECKLIST / FORM */}
              {effectiveDownloadUrl ? (
                <a
                  href={effectiveDownloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 px-3 py-3 bg-[#151515] hover:bg-[#080808] text-white border border-[#D4AF37]/30 text-xs font-bold rounded-xl transition-colors text-center"
                >
                  <Download className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" aria-hidden="true" />
                  <span>{dtDoc('downloadFormBtn')}</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={handleDownloadOfflineChecklist}
                  className="flex items-center justify-center gap-2 px-3 py-3 bg-[#151515] hover:bg-[#080808] text-white border border-[#D4AF37]/30 text-xs font-bold rounded-xl transition-colors text-center"
                >
                  <Download className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" aria-hidden="true" />
                  <span>{dtDoc('downloadFormBtn')}</span>
                </button>
              )}

              {/* VIEW OFFICIAL WEBSITE */}
              <a
                href={effectiveOfficialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-3 py-3 bg-[#151515] hover:bg-[#080808] text-white border border-[#D4AF37]/30 text-xs font-bold rounded-xl transition-colors text-center"
              >
                <Globe className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" aria-hidden="true" />
                <span>{dtDoc('officialSiteBtn')}</span>
              </a>

              {/* VIEW REQUIRED DOCUMENTS */}
              <button
                type="button"
                onClick={() => docsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className="flex items-center justify-center gap-2 px-3 py-3 bg-[#151515] hover:bg-[#080808] text-[#F5D76E] border border-[#D4AF37]/40 text-xs font-bold rounded-xl transition-colors text-center"
              >
                <ClipboardList className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" aria-hidden="true" />
                <span>{dtDoc('viewDocsBtn')}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Dynamic State & District Specific Procedure Banner */}
        {selectedState !== 'All' && (stateProc || statePortalMeta) && (
          <section
            aria-label={dtDoc('stateSpecificNote')}
            className="bg-gradient-to-r from-[#151515] via-[#202020] to-[#151515] rounded-3xl p-6 sm:p-7 border border-[#D4AF37]/45 shadow-xl"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#F5D76E]">
                  {dtDoc('stateSpecificNote')} · {tState(selectedState)}
                  {selectedDistrict !== 'All Districts' ? ` (${selectedDistrict})` : ''}
                </p>
                <h2 className="text-xl font-extrabold text-white">
                  {stateProc?.portal_name ? tDynamic(stateProc.portal_name) : statePortalMeta?.portalName}
                </h2>
                <p className="text-xs sm:text-sm text-[#B8B8B8] max-w-3xl">
                  {st('docDynamicRulesActive')} {tState(selectedState)} · {dtDoc('fees')}: {effectiveFees} · {dtDoc('processingTime')}: {effectiveTime}
                </p>
                {(stateProc?.office_finder_info || statePortalMeta?.kendraName) && (
                  <p className="text-xs text-[#F5D76E] font-medium">
                    {st('docLocalServiceKendra')} {stateProc?.office_finder_info ? tDynamic(stateProc.office_finder_info) : statePortalMeta?.kendraName}
                  </p>
                )}
              </div>
              <a
                href={safeExternalUrl(stateProc?.portal_url) || safeExternalUrl(statePortalMeta?.portalUrl) || effectiveApplyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] font-extrabold text-xs rounded-xl whitespace-nowrap shrink-0 hover:brightness-105"
              >
                <span>{st('docOpenStatePortal')} ({tState(selectedState)})</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </section>
        )}

        {/* Interactive 8-Step Application Progress Guide */}
        <section
          id="step-guide-section"
          aria-labelledby="step-guide-heading"
          className="bg-[#151515] rounded-3xl border border-[#D4AF37]/35 p-6 sm:p-8 space-y-6 shadow-xl"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F5D76E]">
                <ListChecks className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                {st('docChecklist8StepTitle')}
              </span>
              <h2 id="step-guide-heading" className="text-xl sm:text-2xl font-extrabold text-white mt-1">
                {dtDoc('stepGuideTitle')}
              </h2>
            </div>

            <div className="flex items-center gap-3 bg-[#202020] px-4 py-2.5 rounded-2xl border border-[#D4AF37]/30 shrink-0">
              <div className="text-right">
                <p className="text-xs font-extrabold text-[#F5D76E]">
                  {completedSteps.length} / 8 {dtDoc('stepsCompleted')}
                </p>
                <p className="text-[11px] text-[#B8B8B8]">
                  {progressSaving ? st('docSavingProgress') : `${completionPct}${st('docProgressPct')}`}
                </p>
              </div>
              <div className="w-11 h-11 rounded-full bg-[#080808] border-2 border-[#D4AF37] flex items-center justify-center text-xs font-extrabold text-[#F5D76E]">
                {completionPct}%
              </div>
            </div>
          </div>

          {/* Visual Gold Progress Bar */}
          <div className="w-full h-3 rounded-full bg-[#202020] border border-[#D4AF37]/20 overflow-hidden" role="progressbar" aria-valuenow={completionPct} aria-valuemin={0} aria-valuemax={100}>
            <div
              className="h-full bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] transition-all duration-300 rounded-full"
              style={{ width: `${completionPct}%` }}
            />
          </div>

          {/* 8 Interactive Steps */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stepperSteps.map(step => {
              const isDone = completedSteps.includes(step.stepNumber);
              return (
                <div
                  key={step.stepNumber}
                  className={`rounded-2xl border p-4 transition-all ${
                    isDone
                      ? 'bg-[#202020] border-[#D4AF37] shadow-lg'
                      : 'bg-[#080808] border-[#D4AF37]/20 hover:border-[#D4AF37]/45'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleStepCompletion(step.stepNumber)}
                      aria-pressed={isDone}
                      aria-label={`${step.title}`}
                      className={`mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                        isDone
                          ? 'bg-[#D4AF37] border-[#F5D76E] text-[#080808]'
                          : 'bg-[#151515] border-[#D4AF37]/50 text-transparent hover:border-[#F5D76E]'
                      }`}
                    >
                      <Check className="w-4 h-4 stroke-[3]" aria-hidden="true" />
                    </button>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className={`text-sm font-extrabold ${isDone ? 'text-[#F5D76E]' : 'text-white'}`}>
                          {step.title}
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                            isDone
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : 'bg-[#202020] text-[#B8B8B8] border border-white/10'
                          }`}
                        >
                          {isDone ? dtDoc('stepCompletedLabel') : dtDoc('stepPendingLabel')}
                        </span>
                      </div>
                      <p className="text-xs text-[#B8B8B8] leading-relaxed break-words">{step.desc}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Core Explanations: What, Why, Eligibility */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <section className="bg-[#151515] p-6 rounded-2xl border border-[#D4AF37]/25 space-y-2.5">
            <h2 className="text-base font-extrabold text-[#F5D76E]">{dtDoc('whatIsIt')}</h2>
            <p className="text-sm text-[#B8B8B8] leading-relaxed">{tDoc.what_is_it}</p>
          </section>
          <section className="bg-[#151515] p-6 rounded-2xl border border-[#D4AF37]/25 space-y-2.5">
            <h2 className="text-base font-extrabold text-[#F5D76E]">{dtDoc('whyRequired')}</h2>
            <p className="text-sm text-[#B8B8B8] leading-relaxed">{tDoc.why_required}</p>
          </section>
          <section className="bg-[#151515] p-6 rounded-2xl border border-[#D4AF37]/25 space-y-2.5">
            <h2 className="text-base font-extrabold text-[#F5D76E]">{dtDoc('whoEligible')}</h2>
            <p className="text-sm text-[#B8B8B8] leading-relaxed">{tDoc.eligibility}</p>
          </section>
        </div>

        {/* Interactive Document Checklist (Mandatory vs Optional, Alternatives, Missing Docs, Print & Download) */}
        <section
          ref={docsSectionRef}
          id="required-documents-section"
          className="bg-[#151515] p-6 sm:p-8 rounded-3xl border border-[#D4AF37]/30 space-y-5 shadow-xl"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />
                <span>{dtDoc('requiredDocs')}</span>
              </h2>
              <p className="text-xs text-[#B8B8B8] mt-1">
                {st('docTickDocsHint')}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 print:hidden">
              <span className="text-xs font-bold text-[#F5D76E] bg-[#202020] px-3 py-2 rounded-xl border border-[#D4AF37]/30">
                {Object.values(checkedDocs).filter(Boolean).length} / {effectiveChecklistItems.length} {st('docReadyBadge')}
              </span>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#202020] hover:bg-[#080808] text-white border border-[#D4AF37]/40 text-xs font-bold transition-colors"
              >
                <Printer className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                <span>{dtDoc('printChecklistBtn')}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadOfflineChecklist}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] text-xs font-extrabold transition-all hover:brightness-105"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{dtDoc('downloadChecklistBtn')}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {effectiveChecklistItems.map((item, idx) => {
              const checked = Boolean(checkedDocs[idx]);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCheckedDocs(prev => ({ ...prev, [idx]: !prev[idx] }))}
                  className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-colors ${
                    checked
                      ? 'bg-[#202020] border-[#D4AF37] text-[#F5D76E]'
                      : 'bg-[#080808] border-[#D4AF37]/20 text-white hover:border-[#D4AF37]/45'
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="w-4 h-4 text-[#F5D76E] shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <Square className="w-4 h-4 text-[#B8B8B8] shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold leading-snug">{item.label}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wide shrink-0 ${
                          item.mandatory
                            ? 'bg-amber-500/20 text-[#F5D76E] border border-[#D4AF37]/50'
                            : 'bg-white/10 text-[#B8B8B8] border border-white/15'
                        }`}
                      >
                        {item.mandatory ? dtDoc('mandatoryLabel') : dtDoc('optionalLabel')}
                      </span>
                    </div>
                    {item.alternatives && item.alternatives.length > 0 && (
                      <p className="text-[11px] text-[#B8B8B8]">
                        <strong className="text-[#F5D76E]">{dtDoc('alternativesLabel')}:</strong>{' '}
                        {item.alternatives.join(' · ')}
                      </p>
                    )}
                    {item.note && <p className="text-[11px] text-[#8A8A8A]">{item.note}</p>}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Missing Documents Summary Panel */}
          <div
            className={`p-4 rounded-2xl border ${
              missingMandatoryDocs.length === 0 && missingOptionalDocs.length === 0
                ? 'bg-emerald-950/30 border-emerald-500/40'
                : 'bg-[#080808] border-amber-500/40'
            }`}
          >
            {missingMandatoryDocs.length === 0 && missingOptionalDocs.length === 0 ? (
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-300">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{dtDoc('allDocsReady')}</span>
              </div>
            ) : (
              <div className="space-y-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
                  <span>
                    {dtDoc('missingDocsTitle')} ({missingMandatoryDocs.length} {dtDoc('mandatoryLabel')}
                    {missingOptionalDocs.length > 0 ? `, ${missingOptionalDocs.length} ${dtDoc('optionalLabel')}` : ''})
                  </span>
                </h3>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-1.5 text-xs text-[#B8B8B8] list-disc pl-5">
                  {missingMandatoryDocs.map(({ item, idx }) => (
                    <li key={`m-${idx}`} className="text-white">
                      <span className="text-[#F5D76E] font-bold">[{dtDoc('mandatoryLabel')}]</span> {item.label}
                    </li>
                  ))}
                  {missingOptionalDocs.map(({ item, idx }) => (
                    <li key={`o-${idx}`}>
                      <span className="text-[#8A8A8A] font-semibold">[{dtDoc('optionalLabel')}]</span> {item.label}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* Points 7, 8, 9: Proof Breakdown (Identity, Address, Date of Birth) */}
        {(tDoc.identity_proof_reqs.length > 0 || tDoc.address_proof_reqs.length > 0 || tDoc.dob_proof_reqs.length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <section className="bg-[#151515] p-6 rounded-2xl border border-[#D4AF37]/25 space-y-3">
              <h2 className="text-base font-extrabold text-[#F5D76E]">{dtDoc('identityProofs')}</h2>
              <ul className="space-y-1.5 text-xs sm:text-sm text-[#B8B8B8] list-disc pl-5">
                {tDoc.identity_proof_reqs.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </section>
            <section className="bg-[#151515] p-6 rounded-2xl border border-[#D4AF37]/25 space-y-3">
              <h2 className="text-base font-extrabold text-[#F5D76E]">{dtDoc('addressProofs')}</h2>
              <ul className="space-y-1.5 text-xs sm:text-sm text-[#B8B8B8] list-disc pl-5">
                {tDoc.address_proof_reqs.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </section>
            <section className="bg-[#151515] p-6 rounded-2xl border border-[#D4AF37]/25 space-y-3">
              <h2 className="text-base font-extrabold text-[#F5D76E]">{dtDoc('dobProofs')}</h2>
              <ul className="space-y-1.5 text-xs sm:text-sm text-[#B8B8B8] list-disc pl-5">
                {tDoc.dob_proof_reqs.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </section>
          </div>
        )}

        {/* Point 10: Additional Documents Required by Applicant Category */}
        {tDoc.additional_category_docs.length > 0 && (
          <section className="bg-[#151515] p-6 sm:p-8 rounded-3xl border border-[#D4AF37]/30 space-y-4 shadow-xl">
            <h2 className="text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />
              <span>{dtDoc('applicantCategoryDocs')}</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {tDoc.additional_category_docs.map((catDoc: DocumentApplicantCategoryDoc, i: number) => (
                <div key={i} className="p-4 rounded-2xl bg-[#080808] border border-[#D4AF37]/25 space-y-1.5">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#F5D76E]">
                    {catDoc.applicant_category}
                  </p>
                  <p className="text-xs sm:text-sm text-[#B8B8B8] leading-relaxed">{catDoc.documents}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Online & Offline Step-by-Step Guides */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-[#151515] p-6 sm:p-7 rounded-3xl border border-[#D4AF37]/30 space-y-4">
            <h2 className="text-lg font-extrabold text-[#F5D76E]">{dtDoc('onlineSteps')}</h2>
            <ol className="space-y-3">
              {effectiveOnlineSteps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-[#B8B8B8] leading-relaxed">
                  <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#F5D76E] text-[#080808] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="bg-[#151515] p-6 sm:p-7 rounded-3xl border border-[#D4AF37]/30 space-y-4">
            <h2 className="text-lg font-extrabold text-white">{dtDoc('offlineSteps')}</h2>
            <ol className="space-y-3">
              {effectiveOfflineSteps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-[#B8B8B8] leading-relaxed">
                  <span className="w-6 h-6 rounded-full bg-[#202020] border border-[#D4AF37]/60 text-[#F5D76E] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Dedicated Action Explanation Cards: Apply Now Walkthrough, Appointment Booking & Track Application */}
        <div ref={trackingSectionRef} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 1: Apply Now Portal Guide */}
          <section className="bg-[#151515] p-6 rounded-2xl border border-[#D4AF37]/30 flex flex-col justify-between space-y-4">
            <div className="space-y-2.5">
              <h2 className="text-base font-extrabold text-[#F5D76E] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                <span>{st('docOnlineWorkflowTitle')}</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#B8B8B8] leading-relaxed">
                {effectiveOnlineSteps.slice(0, 3).join(' → ')} ({dtDoc('fees')}: {effectiveFees})
              </p>
            </div>
            <a
              href={effectiveApplyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] text-xs font-extrabold rounded-xl hover:brightness-105"
            >
              <span>{dtDoc('applyNowBtn')}</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </section>

          {/* Card 2: Appointment Booking */}
          <section className="bg-[#151515] p-6 rounded-2xl border border-[#D4AF37]/30 flex flex-col justify-between space-y-4">
            <div className="space-y-2.5">
              <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                <span>{dtDoc('appointmentInfo')}</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#B8B8B8] leading-relaxed">{tDoc.appointment_info}</p>
            </div>
            <div className="space-y-2">
              {effectiveAppointmentUrl ? (
                <a
                  href={effectiveAppointmentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#202020] hover:bg-[#080808] text-[#F5D76E] border border-[#D4AF37]/50 text-xs font-bold rounded-xl"
                >
                  <span>{st('docOpenApptPortal')}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              ) : (
                <div className="text-[11px] text-[#F5D76E] bg-[#202020] px-3 py-2 rounded-xl border border-[#D4AF37]/25">
                  {st('docWalkInOfflineHint')} ({tDoc.department})
                </div>
              )}
              {onBookAppointmentForOffice && (
                <button
                  type="button"
                  onClick={() => {
                    if (selectedOffice) {
                      onBookAppointmentForOffice(selectedOffice, {
                        documentId: doc.id,
                        documentName: tDoc.name,
                        department: tDoc.department,
                        officialAppointmentUrl: effectiveAppointmentUrl,
                      });
                    } else {
                      officeSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#D4AF37] hover:bg-[#F5D76E] text-[#080808] text-xs font-extrabold rounded-xl transition-colors cursor-pointer"
                >
                  <CalendarCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{selectedOffice ? `Book Visit at ${selectedOffice.name}` : 'Select Nearby Office & Book Visit'}</span>
                </button>
              )}
            </div>
          </section>

          {/* Card 3: Track Application */}
          <section className="bg-[#151515] p-6 rounded-2xl border border-[#D4AF37]/30 flex flex-col justify-between space-y-4">
            <div className="space-y-2.5">
              <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                <SearchCheck className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                <span>{dtDoc('trackingInfo')}</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#B8B8B8] leading-relaxed">{tDoc.tracking_info}</p>
            </div>
            <a
              href={effectiveTrackingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#202020] hover:bg-[#080808] text-emerald-300 border border-emerald-500/40 text-xs font-bold rounded-xl"
            >
              <span>{st('docOpenTrackPortal')}</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </section>
        </div>

        {/* A. FIND NEAREST GOVERNMENT OFFICE (Google Maps Platform Real Places Finder) */}
        <div ref={officeSectionRef} id="nearest-office-section">
          <GovernmentOfficeFinder
            contextTitle={tDoc.name}
            documentId={doc.id}
            documentName={tDoc.name}
            departmentName={tDoc.department}
            officeSearchQuery={doc.office_search_query}
            officeServices={doc.office_services}
            officialOfficeFinderUrl={safeExternalUrl(doc.office_finder_url)}
            selectedState={selectedState}
            selectedDistrict={selectedDistrict}
            initialCity={userLocation?.city}
            initialPin={userLocation?.pinCode}
            initialCoords={
              userLocation?.lat !== undefined && userLocation?.lng !== undefined
                ? { lat: userLocation.lat, lng: userLocation.lng }
                : null
            }
            selectedOfficeId={selectedOffice?.id || null}
            onSelectOffice={onSelectOffice}
            onBookAppointment={
              onBookAppointmentForOffice
                ? office =>
                    onBookAppointmentForOffice(office, {
                      documentId: doc.id,
                      documentName: tDoc.name,
                      department: tDoc.department,
                      officialAppointmentUrl: effectiveAppointmentUrl,
                    })
                : undefined
            }
            onLocationResolved={onLocationResolved}
            language={language}
          />
        </div>

        {/* B. OFFICIAL VIDEO GUIDE OR CLEAN "COMING SOON" STATE */}
        <section
          ref={videoSectionRef}
          id="video-guide-section"
          className="bg-[#151515] rounded-3xl border border-[#D4AF37]/35 p-6 sm:p-8 space-y-5 shadow-xl"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F5D76E]">
                <PlayCircle className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                {st('docTutorialWalkthrough')}
              </span>
              <h2 className="text-xl font-extrabold text-white mt-1">{dtDoc('videoGuideTitle')}</h2>
            </div>
            {doc.video_language && (
              <span className="text-xs font-bold text-[#F5D76E] bg-[#202020] px-3 py-1 rounded-full border border-[#D4AF37]/30 w-fit">
                {st('docVideoLangPrefix')} {tDynamic(doc.video_language)}
              </span>
            )}
          </div>

          {embeddableVideo ? (
            <div className="space-y-4">
              <div className="aspect-video w-full rounded-2xl overflow-hidden border border-[#D4AF37]/40 bg-black">
                {embeddableVideo.kind === 'youtube' ? (
                  <iframe
                    src={embeddableVideo.embedUrl}
                    title={tr.video_title || (doc.video_title ? tDynamic(doc.video_title) : tDoc.name)}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video src={embeddableVideo.src} controls className="w-full h-full" />
                )}
              </div>
              <div className="bg-[#202020] p-4 rounded-2xl border border-[#D4AF37]/20 space-y-1">
                <h3 className="text-sm font-bold text-white">
                  {tr.video_title || (doc.video_title ? tDynamic(doc.video_title) : tDoc.name)}
                </h3>
                {(tr.video_description || doc.video_description) && (
                  <p className="text-xs text-[#B8B8B8]">{tr.video_description || tDynamic(doc.video_description)}</p>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-[#080808] rounded-2xl border border-[#D4AF37]/30 p-8 text-center space-y-3">
              <PlayCircle className="w-11 h-11 text-[#D4AF37] mx-auto" aria-hidden="true" />
              <h3 className="text-lg font-extrabold text-[#F5D76E]">{dtDoc('videoComingSoon')}</h3>
              {(tr.video_title || doc.video_title) && (
                <p className="text-sm font-semibold text-white">{tr.video_title || tDynamic(doc.video_title)}</p>
              )}
              {(tr.video_description || doc.video_description) && (
                <p className="text-xs sm:text-sm text-[#B8B8B8] max-w-2xl mx-auto leading-relaxed">
                  {tr.video_description || tDynamic(doc.video_description)}
                </p>
              )}
              <div className="pt-2">
                <a
                  href={effectiveApplyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] text-xs font-extrabold rounded-xl"
                >
                  <span>{st('docVisitOfficialPortal')}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          )}
        </section>

        {/* Point 17 (Download Procedure) & Point 19 (Common Mistakes & Rejection Reasons) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-[#151515] p-6 sm:p-7 rounded-3xl border border-[#D4AF37]/30 space-y-3">
            <h2 className="text-base sm:text-lg font-extrabold text-[#F5D76E] flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />
              <span>{dtDoc('downloadProcedure')}</span>
            </h2>
            <p className="text-sm text-[#B8B8B8] leading-relaxed">{tDoc.download_procedure}</p>
          </section>

          <section className="bg-[#151515] p-6 sm:p-7 rounded-3xl border border-amber-500/35 space-y-3">
            <h2 className="text-base sm:text-lg font-extrabold text-amber-300 flex items-center gap-2">
              <AlertOctagon className="w-5 h-5 text-amber-400" aria-hidden="true" />
              <span>{dtDoc('commonMistakes')}</span>
            </h2>
            <ul className="space-y-2 text-sm text-[#B8B8B8] list-disc pl-5">
              {(tDoc.common_mistakes.length > 0
                ? tDoc.common_mistakes
                : [
                    st('docFallbackMistake1'),
                    st('docFallbackMistake2'),
                    st('docFallbackMistake3'),
                  ]
              ).map((mistake, i) => (
                <li key={i}>{mistake}</li>
              ))}
            </ul>
          </section>
        </div>

        {/* Correction, Renewal & Duplicate Guides */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="bg-[#151515] p-6 rounded-2xl border border-[#D4AF37]/25 space-y-3">
            <h2 className="text-base font-extrabold text-[#F5D76E] flex items-center gap-2">
              <Edit3 className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              <span>{dtDoc('correctionSteps')}</span>
            </h2>
            <ul className="space-y-2 text-sm text-[#B8B8B8] list-disc pl-5">
              {tDoc.correction_steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </section>

          <section className="bg-[#151515] p-6 rounded-2xl border border-[#D4AF37]/25 space-y-3">
            <h2 className="text-base font-extrabold text-[#F5D76E] flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              <span>{dtDoc('renewalSteps')}</span>
            </h2>
            <ul className="space-y-2 text-sm text-[#B8B8B8] list-disc pl-5">
              {tDoc.renewal_steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </section>

          <section className="bg-[#151515] p-6 rounded-2xl border border-[#D4AF37]/25 space-y-3">
            <h2 className="text-base font-extrabold text-[#F5D76E] flex items-center gap-2">
              <FileWarning className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              <span>{dtDoc('duplicateSteps')}</span>
            </h2>
            <ul className="space-y-2 text-sm text-[#B8B8B8] list-disc pl-5">
              {tDoc.duplicate_steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </section>
        </div>

        {/* Frequently Asked Questions (FAQs Accordion) */}
        {effectiveFaqs.length > 0 && (
          <section className="bg-[#151515] rounded-3xl border border-[#D4AF37]/30 p-6 sm:p-8 space-y-4 shadow-xl">
            <h2 className="text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />
              <span>{dtDoc('faqsTitle')}</span>
            </h2>
            <div className="space-y-3">
              {effectiveFaqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={idx} className="rounded-2xl border border-[#D4AF37]/25 bg-[#080808] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#202020] transition-colors"
                    >
                      <span className="text-sm font-bold text-white">{faq.q}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#F5D76E] shrink-0" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 pt-1 text-xs sm:text-sm text-[#B8B8B8] border-t border-[#D4AF37]/15 leading-relaxed">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Official Sources, Department, Helpline & Source Verification */}
        <section className="bg-[#151515] border border-[#D4AF37]/35 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2.5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#F5D76E] flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                <span>{dtDoc('department')}</span>
              </h2>
              <p className="text-sm text-white leading-relaxed">{tDoc.department}</p>
              <p className="text-xs text-[#B8B8B8] pt-2">
                {dtDoc('officialSourcesTitle')}:{' '}
                <a
                  href={effectiveOfficialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#F5D76E] underline hover:text-white break-all"
                >
                  {effectiveOfficialUrl}
                </a>
              </p>
            </div>

            <div className="space-y-2.5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#F5D76E] flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                <span>{dtDoc('helpline')}</span>
              </h2>
              <p className="text-sm text-white leading-relaxed">{doc.helpline}</p>
              <p className="text-xs text-[#B8B8B8] leading-relaxed">{tDoc.grievance_info}</p>
            </div>
          </div>

          {/* Official Source Verification Box */}
          <div className="pt-5 border-t border-[#D4AF37]/20 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#F5D76E] flex items-center gap-2">
              <BadgeCheck className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <span>{dtDoc('officialSourceVerification')}</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#080808] border border-[#D4AF37]/20">
                <span className="text-[10px] font-bold uppercase text-[#8A8A8A] block">
                  {dtDoc('officialSourceNameLabel')}
                </span>
                <span className="text-white font-semibold mt-0.5 block">{tDoc.official_source_name}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#080808] border border-[#D4AF37]/20">
                <span className="text-[10px] font-bold uppercase text-[#8A8A8A] block">
                  {dtDoc('applicableJurisdictionLabel')}
                </span>
                <span className="text-[#F5D76E] font-semibold mt-0.5 block">
                  {selectedState !== 'All'
                    ? `${tState(selectedState)}${selectedDistrict !== 'All Districts' ? ` (${selectedDistrict})` : ''} — ${tDoc.applicable_jurisdiction}`
                    : tDoc.applicable_jurisdiction}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#080808] border border-[#D4AF37]/20">
                <span className="text-[10px] font-bold uppercase text-[#8A8A8A] block">
                  {dtDoc('lastVerified')}
                </span>
                <span className="text-emerald-400 font-semibold mt-0.5 block">{doc.last_verified}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#080808] border border-[#D4AF37]/20">
                <span className="text-[10px] font-bold uppercase text-[#8A8A8A] block">
                  {dtDoc('requirementsSourceLabel')}
                </span>
                <span className="text-[#B8B8B8] font-medium mt-0.5 block">{tDoc.requirements_source}</span>
              </div>
            </div>
            <div className="flex items-start gap-2 text-[11px] text-[#B8B8B8] bg-[#080808] border border-[#D4AF37]/20 rounded-xl px-3.5 py-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{dtDoc('securityNotice')}</span>
            </div>
          </div>
        </section>

        {/* Bottom Developer Credit Footer (Strictly outside sample previews) */}
        <footer className="pt-6 pb-4 border-t border-[#D4AF37]/30 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <span className="text-[#B8B8B8]">
            {st('docModalCreditFooter')}
          </span>
          <span className="font-extrabold tracking-wide text-[#F5D76E]">{dtDoc('developerCredit')}</span>
        </footer>

        {/* Contextual Info Modal for Offline Appointment Guidance */}
        {infoModal && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="bg-[#151515] rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#D4AF37]/45 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-extrabold text-[#F5D76E]">{infoModal.title}</h3>
                <button
                  type="button"
                  onClick={() => setInfoModal(null)}
                  aria-label={st('docCloseBtn')}
                  className="p-1.5 rounded-lg hover:bg-[#202020] text-[#B8B8B8]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-sm text-[#B8B8B8] whitespace-pre-line leading-relaxed">{infoModal.body}</p>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setInfoModal(null)}
                  className="px-4 py-2 text-xs font-bold text-white bg-[#202020] hover:bg-[#080808] border border-[#D4AF37]/25 rounded-xl"
                >
                  {st('docCloseBtn')}
                </button>
                {infoModal.link && (
                  <a
                    href={infoModal.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 text-xs font-extrabold text-[#080808] bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] rounded-xl inline-flex items-center gap-1.5"
                  >
                    <span>{infoModal.linkLabel || st('docOpenStatePortal')}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
