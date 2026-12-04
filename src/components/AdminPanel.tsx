import React, { useState, useEffect } from 'react';
import {
  PlusCircle,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  FileText,
  Edit3,
  Trash2,
  MapPin,
  Languages,
  Upload,
  Database,
  RefreshCw,
  Sparkles,
  Play,
  HelpCircle
} from 'lucide-react';
import { DocumentGuide } from '../types';
import { DOCUMENT_CATEGORIES } from '../data/documentsSeed';
import { INDIAN_STATES_AND_UTS } from '../data/indianStatesDistricts';
import { SCHEME_CATEGORIES } from '../data/schemeCategories';
import { LANGUAGES } from '../i18n';

interface AdminPanelProps {
  onSchemeAdded: () => void;
  language: string;
}

const EMPTY_DOC_FORM = {
  id: '',
  name: '',
  category: 'Identity Documents',
  short_summary: '',
  what_is_it: '',
  why_required: '',
  eligibility: '',
  required_documents: 'Aadhaar Card\nPassport Size Photograph\nAddress Proof',
  online_steps: 'Visit the official government portal\nRegister or log in with mobile OTP\nFill application form, upload documents, and submit',
  offline_steps: 'Visit nearest Common Service Centre (CSC) / Lok Seva Kendra\nSubmit filled form with self-attested copies and collect acknowledgement slip',
  official_website: 'https://',
  fees: '',
  processing_time: '',
  appointment_info: 'Check official portal or visit nearest facilitation centre.',
  appointment_url: '',
  tracking_info: 'Track application status online using acknowledgement / reference number.',
  tracking_url: '',
  correction_steps: 'Log in to official portal or visit facilitation centre with supporting proof.',
  renewal_steps: 'Apply for renewal before expiry on the official portal.',
  duplicate_steps: 'Request duplicate / reprint online using reference number or Aadhaar OTP.',
  department: '',
  helpline: '',
  grievance_info: 'File grievance on department portal or CPGRAMS (pgportal.gov.in).',
  sample_type: 'certificate_generic',
  sample_image_url: '',
  video_tutorial_url: '',
  video_title: '',
  video_language: 'Hindi / English',
  video_description: '',
  download_form_url: '',
  office_finder_url: '',
  office_search_query: '',
  office_services: '',
  faqs: '',
  is_state_dependent: true,
  is_popular: false,
  verification_status: 'Verified' as 'Verified' | 'Verification Pending',
  last_verified: new Date().toISOString().split('T')[0],
};

interface AdminAppFeature {
  id: string;
  name: string;
  category: string;
  description: string;
  purpose: string;
  page_name: string;
  navigation_route: string;
  how_to_access: string;
  steps: string[];
  required_info: string;
  login_required: boolean;
  is_functional: boolean;
  notes?: string;
}

interface AdminAiFaq {
  id: string;
  topic: string;
  question: string;
  answer: string;
  related_route: string;
  is_active: boolean;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onSchemeAdded, language }) => {
  const [adminTab, setAdminTab] = useState<'schemes' | 'documents' | 'ai-knowledge'>('schemes');

  // Existing Scheme Form State (Preserved & Enhanced)
  const [formData, setFormData] = useState({
    title: '',
    department: '',
    type: 'Central',
    state_applicability: 'All',
    category: 'Farmers and Agriculture',
    description: '',
    benefits: '',
    financial_amount: '',
    eligibility_summary: '',
    min_age: 18,
    max_age: 100,
    max_income: 500000,
    gender_req: 'All',
    occupation_req: 'All',
    documents: 'Aadhaar Card, Bank Passbook, Income Certificate',
    official_link: 'https://',
    official_source: '',
    application_start_date: 'Ongoing throughout the year',
    application_end_date: 'Information not verified yet',
    application_status: 'Open',
    status: 'Verified'
  });

  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Bulk Import & Duplicate Audit State
  const [importFormat, setImportFormat] = useState<'csv' | 'json'>('csv');
  const [importMode, setImportMode] = useState<'skip' | 'upsert'>('skip');
  const [importPayload, setImportPayload] = useState('');
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{
    imported: number;
    updated: number;
    skippedDuplicates: number;
    errors: string[];
  } | null>(null);
  const [importError, setImportError] = useState('');
  const [dupAudit, setDupAudit] = useState<{ duplicateGroups: number; groups?: Array<{ norm_title: string; norm_state: string; cnt: number }> } | null>(null);
  const [dupBusy, setDupBusy] = useState(false);

  // Document Guide Admin State
  const [docs, setDocs] = useState<DocumentGuide[]>([]);
  const [docForm, setDocForm] = useState(EMPTY_DOC_FORM);
  const [docSearch, setDocSearch] = useState('');
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [docMsg, setDocMsg] = useState('');
  const [docErr, setDocErr] = useState('');
  const [docSaving, setDocSaving] = useState(false);

  // State/District Procedure Modal State
  const [stateProcDocId, setStateProcDocId] = useState<string | null>(null);
  const [stateProcForm, setStateProcForm] = useState({
    state_name: 'Chhattisgarh',
    district_name: 'All Districts',
    portal_name: '',
    portal_url: 'https://',
    state_fees: '',
    state_processing_time: '',
    state_online_steps: '',
    state_offline_steps: '',
    required_docs_override: '',
    office_finder_info: '',
    appointment_available: false,
    appointment_url: '',
  });

  // Translation Modal State
  const [transDoc, setTransDoc] = useState<DocumentGuide | null>(null);
  const [transLang, setTransLang] = useState('hi');
  const [transForm, setTransForm] = useState({
    name: '',
    short_summary: '',
    what_is_it: '',
    why_required: '',
    eligibility: '',
    fees: '',
    processing_time: '',
    online_steps: '',
    offline_steps: '',
  });

  // AI Knowledge Base Admin State
  const [aiFeatures, setAiFeatures] = useState<AdminAppFeature[]>([]);
  const [aiFaqs, setAiFaqs] = useState<AdminAiFaq[]>([]);
  const [aiIndexStats, setAiIndexStats] = useState<{
    totalFeatures: number;
    totalFaqs: number;
    totalSchemes: number;
    totalDocs: number;
    lastSynced?: string;
  } | null>(null);
  const [aiKnowledgeMsg, setAiKnowledgeMsg] = useState('');
  const [aiKnowledgeErr, setAiKnowledgeErr] = useState('');
  const [aiSyncing, setAiSyncing] = useState(false);
  const [editingFeatureId, setEditingFeatureId] = useState<string | null>(null);
  const [featureForm, setFeatureForm] = useState({
    name: '',
    category: 'Core Navigation',
    page_name: '',
    navigation_route: 'home',
    description: '',
    purpose: '',
    how_to_access: '',
    steps: '',
    required_info: 'None',
    login_required: false,
    notes: '',
  });
  const [faqForm, setFaqForm] = useState({
    id: '',
    topic: 'General',
    question: '',
    answer: '',
    related_route: 'home',
  });
  const [testPrompt, setTestPrompt] = useState('Scheme Setu mein kitne portals hain?');
  const [testLang, setTestLang] = useState(language || 'en');
  const [testingAi, setTestingAi] = useState(false);
  const [testResult, setTestResult] = useState<{
    text: string;
    toolsUsed?: string[];
    actions?: Array<{ label: string; tab: string }>;
  } | null>(null);

  useEffect(() => {
    if (adminTab === 'documents') {
      loadDocuments();
    } else if (adminTab === 'ai-knowledge') {
      loadAiKnowledge();
    }
  }, [adminTab]);

  const loadAiKnowledge = async () => {
    setAiKnowledgeErr('');
    try {
      const res = await fetch('/api/admin/ai-knowledge');
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to load AI knowledge base');
      setAiFeatures(Array.isArray(data.features) ? data.features : []);
      setAiFaqs(Array.isArray(data.faqs) ? data.faqs : []);
      if (data.indexStats) setAiIndexStats(data.indexStats);
    } catch (e: any) {
      setAiKnowledgeErr(e?.message || 'Unable to load AI Knowledge Base');
    }
  };

  const handleSyncAiIndex = async () => {
    setAiSyncing(true);
    setAiKnowledgeMsg('');
    setAiKnowledgeErr('');
    try {
      const res = await fetch('/api/admin/ai-knowledge/sync', { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Sync failed');
      setAiKnowledgeMsg(
        `Synced ${data.totalFeatures} features, ${data.totalFaqs} FAQs, ${data.totalSchemes} schemes & ${data.totalDocs} document guides.`
      );
      await loadAiKnowledge();
    } catch (e: any) {
      setAiKnowledgeErr(e?.message || 'Failed to rebuild AI index');
    } finally {
      setAiSyncing(false);
    }
  };

  const handleSaveFeature = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiKnowledgeMsg('');
    setAiKnowledgeErr('');
    try {
      const url = editingFeatureId
        ? `/api/admin/ai-knowledge/features/${encodeURIComponent(editingFeatureId)}`
        : '/api/admin/ai-knowledge/features';
      const method = editingFeatureId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(featureForm),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to save feature');
      setAiKnowledgeMsg(editingFeatureId ? 'Feature updated in AI Knowledge Base.' : 'New feature added to AI Knowledge Base.');
      setEditingFeatureId(null);
      setFeatureForm({
        name: '',
        category: 'Core Navigation',
        page_name: '',
        navigation_route: 'home',
        description: '',
        purpose: '',
        how_to_access: '',
        steps: '',
        required_info: 'None',
        login_required: false,
        notes: '',
      });
      await loadAiKnowledge();
    } catch (e: any) {
      setAiKnowledgeErr(e?.message || 'Failed to save feature');
    }
  };

  const handleEditFeature = (feat: AdminAppFeature) => {
    setEditingFeatureId(feat.id);
    setFeatureForm({
      name: feat.name,
      category: feat.category,
      page_name: feat.page_name,
      navigation_route: feat.navigation_route,
      description: feat.description,
      purpose: feat.purpose,
      how_to_access: feat.how_to_access,
      steps: (feat.steps || []).join('\n'),
      required_info: feat.required_info || 'None',
      login_required: Boolean(feat.login_required),
      notes: feat.notes || '',
    });
  };

  const handleDeleteFeature = async (id: string) => {
    const res = await fetch(`/api/admin/ai-knowledge/features/${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) {
      setAiKnowledgeMsg('Feature removed from AI Knowledge Base.');
      await loadAiKnowledge();
    }
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiKnowledgeMsg('');
    setAiKnowledgeErr('');
    try {
      const res = await fetch('/api/admin/ai-knowledge/faqs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(faqForm),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to save FAQ');
      setAiKnowledgeMsg('FAQ & appointment instruction saved to AI Knowledge Base.');
      setFaqForm({ id: '', topic: 'General', question: '', answer: '', related_route: 'home' });
      await loadAiKnowledge();
    } catch (e: any) {
      setAiKnowledgeErr(e?.message || 'Failed to save FAQ');
    }
  };

  const handleDeleteFaq = async (id: string) => {
    const res = await fetch(`/api/admin/ai-knowledge/faqs/${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) {
      setAiKnowledgeMsg('FAQ deleted.');
      await loadAiKnowledge();
    }
  };

  const handleTestAiResponse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testPrompt.trim()) return;
    setTestingAi(true);
    setAiKnowledgeErr('');
    setTestResult(null);
    try {
      const res = await fetch('/api/admin/ai-knowledge/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: testPrompt, language: testLang }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'AI test failed');
      setTestResult(data);
    } catch (e: any) {
      setAiKnowledgeErr(e?.message || 'Failed to test AI response');
    } finally {
      setTestingAi(false);
    }
  };

  const loadDocuments = async () => {
    try {
      const res = await fetch('/api/documents?includeUnverified=true');
      if (res.ok) {
        const data = await res.json();
        setDocs(data);
      }
    } catch (e) {
      console.error('Failed to fetch documents for admin', e);
    }
  };

  // Existing Scheme Submit Handler (Preserved)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const payload = {
        ...formData,
        id: `scheme_${Date.now()}`,
        documents: formData.documents.split(',').map(d => d.trim()).filter(Boolean)
      };

      const res = await fetch('/api/admin/schemes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const resData = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(resData.error || 'Failed to create scheme');
      setSuccessMsg('Scheme successfully added to verified database!');
      onSchemeAdded();
      setFormData({
        title: '',
        department: '',
        type: 'Central',
        state_applicability: 'All',
        category: 'Farmers and Agriculture',
        description: '',
        benefits: '',
        financial_amount: '',
        eligibility_summary: '',
        min_age: 18,
        max_age: 100,
        max_income: 500000,
        gender_req: 'All',
        occupation_req: 'All',
        documents: 'Aadhaar Card, Bank Passbook, Income Certificate',
        official_link: 'https://',
        official_source: '',
        application_start_date: 'Ongoing throughout the year',
        application_end_date: 'Information not verified yet',
        application_status: 'Open',
        status: 'Verified'
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'Error saving scheme');
    } finally {
      setLoading(false);
    }
  };

  const handleBulkFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.name.toLowerCase().endsWith('.json')) {
      setImportFormat('json');
    } else if (file.name.toLowerCase().endsWith('.csv')) {
      setImportFormat('csv');
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImportPayload(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const handleLoadSampleCsv = () => {
    setImportFormat('csv');
    setImportPayload(
      'title,department,type,state_applicability,category,description,benefits,financial_amount,official_link,official_source,documents,application_status\n' +
      '"State Sample Scholarship Scheme","Department of Higher Education","State","Maharashtra","Education and Scholarships","Merit scholarship support for eligible college students.","Tuition fee waiver and annual stipend","Up to ₹25,000/year","https://mahadbt.maharashtra.gov.in/","Maharashtra DBT Portal","Aadhaar Card; Income Certificate; Marksheet","Open"'
    );
  };

  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importPayload.trim()) {
      setImportError('Paste CSV/JSON data or upload a file first.');
      return;
    }
    setImporting(true);
    setImportError('');
    setImportResult(null);
    try {
      let body: Record<string, unknown>;
      if (importFormat === 'csv') {
        body = { format: 'csv', mode: importMode, csv: importPayload };
      } else {
        let parsed: unknown;
        try {
          parsed = JSON.parse(importPayload);
        } catch {
          throw new Error('Invalid JSON syntax. Provide an array of scheme objects or { "schemes": [...] }.');
        }
        const schemesArray = Array.isArray(parsed) ? parsed : (parsed as { schemes?: unknown[] })?.schemes;
        if (!Array.isArray(schemesArray)) {
          throw new Error('JSON must be an array of scheme objects or an object containing a "schemes" array.');
        }
        body = { format: 'json', mode: importMode, schemes: schemesArray };
      }

      const res = await fetch('/api/admin/schemes/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Bulk import failed');
      setImportResult(data);
      onSchemeAdded();
    } catch (err: any) {
      setImportError(err.message || 'Error during bulk import');
    } finally {
      setImporting(false);
    }
  };

  const handleCheckDuplicates = async () => {
    setDupBusy(true);
    try {
      const res = await fetch('/api/admin/schemes/duplicates');
      if (res.ok) {
        setDupAudit(await res.json());
      }
    } finally {
      setDupBusy(false);
    }
  };

  const handleCleanDuplicates = async () => {
    setDupBusy(true);
    try {
      const res = await fetch('/api/admin/schemes/deduplicate', { method: 'POST' });
      if (res.ok) {
        const auditRes = await fetch('/api/admin/schemes/duplicates');
        if (auditRes.ok) setDupAudit(await auditRes.json());
        onSchemeAdded();
      }
    } finally {
      setDupBusy(false);
    }
  };

  const handleSampleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      setDocErr('Sample image must be smaller than 1 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDocForm(prev => ({ ...prev, sample_image_url: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDocSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDocSaving(true);
    setDocMsg('');
    setDocErr('');

    const splitLines = (v: string) => v.split('\n').map(s => s.trim()).filter(Boolean);

    const parsedFaqs = docForm.faqs
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean)
      .map(line => {
        const idx = line.indexOf('|');
        if (idx === -1) return null;
        const q = line.slice(0, idx).trim();
        const a = line.slice(idx + 1).trim();
        return q && a ? { q, a } : null;
      })
      .filter((x): x is { q: string; a: string } => Boolean(x));

    const payload = {
      name: docForm.name,
      category: docForm.category,
      short_summary: docForm.short_summary,
      what_is_it: docForm.what_is_it,
      why_required: docForm.why_required,
      eligibility: docForm.eligibility,
      required_documents: splitLines(docForm.required_documents),
      online_steps: splitLines(docForm.online_steps),
      offline_steps: splitLines(docForm.offline_steps),
      official_website: docForm.official_website,
      fees: docForm.fees,
      processing_time: docForm.processing_time,
      appointment_info: docForm.appointment_info,
      appointment_url: docForm.appointment_url,
      tracking_info: docForm.tracking_info,
      tracking_url: docForm.tracking_url,
      correction_steps: splitLines(docForm.correction_steps),
      renewal_steps: splitLines(docForm.renewal_steps),
      duplicate_steps: splitLines(docForm.duplicate_steps),
      department: docForm.department,
      helpline: docForm.helpline,
      grievance_info: docForm.grievance_info,
      sample_type: docForm.sample_type,
      sample_image_url: docForm.sample_image_url,
      video_tutorial_url: docForm.video_tutorial_url,
      video_title: docForm.video_title,
      video_language: docForm.video_language,
      video_description: docForm.video_description,
      download_form_url: docForm.download_form_url,
      office_finder_url: docForm.office_finder_url,
      office_search_query: docForm.office_search_query,
      office_services: splitLines(docForm.office_services),
      faqs: parsedFaqs,
      is_state_dependent: docForm.is_state_dependent,
      is_popular: docForm.is_popular,
      verification_status: docForm.verification_status,
      last_verified: docForm.last_verified || new Date().toISOString().split('T')[0],
    };

    try {
      const url = editingDocId ? `/api/admin/documents/${editingDocId}` : '/api/admin/documents';
      const method = editingDocId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save document');

      setDocMsg(editingDocId ? 'Document guide updated successfully!' : 'New document guide added successfully!');
      setEditingDocId(null);
      setDocForm(EMPTY_DOC_FORM);
      loadDocuments();
      onSchemeAdded();
    } catch (err: any) {
      setDocErr(err.message || 'Error saving document');
    } finally {
      setDocSaving(false);
    }
  };

  const handleEditDoc = (doc: DocumentGuide) => {
    setEditingDocId(doc.id);
    setDocMsg('');
    setDocErr('');
    setDocForm({
      id: doc.id,
      name: doc.name,
      category: doc.category,
      short_summary: doc.short_summary,
      what_is_it: doc.what_is_it,
      why_required: doc.why_required,
      eligibility: doc.eligibility,
      required_documents: (doc.required_documents || []).join('\n'),
      online_steps: (doc.online_steps || []).join('\n'),
      offline_steps: (doc.offline_steps || []).join('\n'),
      official_website: doc.official_website,
      fees: doc.fees,
      processing_time: doc.processing_time,
      appointment_info: doc.appointment_info,
      appointment_url: doc.appointment_url || '',
      tracking_info: doc.tracking_info,
      tracking_url: doc.tracking_url || '',
      correction_steps: (doc.correction_steps || []).join('\n'),
      renewal_steps: (doc.renewal_steps || []).join('\n'),
      duplicate_steps: (doc.duplicate_steps || []).join('\n'),
      department: doc.department,
      helpline: doc.helpline,
      grievance_info: doc.grievance_info,
      sample_type: doc.sample_type,
      sample_image_url: doc.sample_image_url || '',
      video_tutorial_url: doc.video_tutorial_url || '',
      video_title: doc.video_title || '',
      video_language: doc.video_language || 'Hindi / English',
      video_description: doc.video_description || '',
      download_form_url: doc.download_form_url || '',
      office_finder_url: doc.office_finder_url || '',
      office_search_query: doc.office_search_query || '',
      office_services: (doc.office_services || []).join('\n'),
      faqs: (doc.faqs || []).map(f => `${f.q} | ${f.a}`).join('\n'),
      is_state_dependent: doc.is_state_dependent,
      is_popular: doc.is_popular,
      verification_status: doc.verification_status,
      last_verified: doc.last_verified,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleVerifyDoc = async (doc: DocumentGuide) => {
    const nextStatus = doc.verification_status === 'Verified' ? 'Verification Pending' : 'Verified';
    await fetch(`/api/admin/documents/${doc.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        verification_status: nextStatus,
        last_verified: new Date().toISOString().split('T')[0],
      }),
    });
    loadDocuments();
  };

  const handleDeleteDoc = async (docId: string) => {
    await fetch(`/api/admin/documents/${docId}`, { method: 'DELETE' });
    loadDocuments();
    onSchemeAdded();
  };

  const handleSaveStateProcedure = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stateProcDocId) return;
    const splitLines = (v: string) => v.split('\n').map(s => s.trim()).filter(Boolean);
    const res = await fetch(`/api/admin/documents/${stateProcDocId}/state-procedure`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...stateProcForm,
        state_online_steps: splitLines(stateProcForm.state_online_steps),
        state_offline_steps: splitLines(stateProcForm.state_offline_steps),
        required_docs_override: splitLines(stateProcForm.required_docs_override),
      }),
    });
    if (res.ok) {
      setDocMsg(`Saved state/district procedure for ${stateProcForm.state_name} (${stateProcForm.district_name}).`);
      setStateProcDocId(null);
      loadDocuments();
    }
  };

  const openTranslationModal = (doc: DocumentGuide, lang = 'hi') => {
    setTransDoc(doc);
    setTransLang(lang);
    const existing = doc.translations?.[lang] || {};
    setTransForm({
      name: existing.name || '',
      short_summary: existing.short_summary || '',
      what_is_it: existing.what_is_it || '',
      why_required: existing.why_required || '',
      eligibility: existing.eligibility || '',
      fees: existing.fees || '',
      processing_time: existing.processing_time || '',
      online_steps: (existing.online_steps || []).join('\n'),
      offline_steps: (existing.offline_steps || []).join('\n'),
    });
  };

  const handleSaveTranslation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transDoc) return;
    const splitLines = (v: string) => v.split('\n').map(s => s.trim()).filter(Boolean);
    const payload = {
      translations: {
        [transLang]: {
          name: transForm.name || undefined,
          short_summary: transForm.short_summary || undefined,
          what_is_it: transForm.what_is_it || undefined,
          why_required: transForm.why_required || undefined,
          eligibility: transForm.eligibility || undefined,
          fees: transForm.fees || undefined,
          processing_time: transForm.processing_time || undefined,
          online_steps: splitLines(transForm.online_steps),
          offline_steps: splitLines(transForm.offline_steps),
        },
      },
    };
    const res = await fetch(`/api/admin/documents/${transDoc.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setDocMsg(`Saved ${transLang.toUpperCase()} translation for ${transDoc.name}.`);
      setTransDoc(null);
      loadDocuments();
    }
  };

  const selectedStateObj = INDIAN_STATES_AND_UTS.find(s => s.state === stateProcForm.state_name);
  const filteredDocs = docs.filter(d =>
    d.name.toLowerCase().includes(docSearch.toLowerCase()) ||
    d.category.toLowerCase().includes(docSearch.toLowerCase())
  );

  const inputClass =
    'w-full px-4 py-3 rounded-xl bg-[#171717] border border-[#D4AF37]/25 text-white placeholder-[#777777] text-sm font-medium focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]/40 transition-colors';
  const compactInputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-[#171717] border border-[#D4AF37]/25 text-white placeholder-[#777777] text-sm focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]/40 transition-colors';
  const modalInputClass =
    'w-full px-3 py-2 rounded-xl bg-[#171717] border border-[#D4AF37]/25 text-white placeholder-[#777777] text-sm focus:border-[#D4AF37] focus:outline-none transition-colors';
  const labelClass = 'block text-xs font-semibold uppercase tracking-wider text-[#B8B8B8] mb-1.5';

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-6 text-white">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center gap-2 bg-[#111111] p-1.5 rounded-2xl border border-[#D4AF37]/25 shadow-lg w-fit">
        <button
          onClick={() => setAdminTab('schemes')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
            adminTab === 'schemes'
              ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] shadow-md'
              : 'text-[#B8B8B8] hover:text-white hover:bg-[#171717]'
          }`}
        >
          <ShieldCheck className={`w-4 h-4 ${adminTab === 'schemes' ? 'text-[#080808]' : 'text-[#D4AF37]'}`} aria-hidden="true" />
          <span>Government Schemes Admin</span>
        </button>
        <button
          onClick={() => setAdminTab('documents')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
            adminTab === 'documents'
              ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] shadow-md'
              : 'text-[#B8B8B8] hover:text-white hover:bg-[#171717]'
          }`}
        >
          <FileText className={`w-4 h-4 ${adminTab === 'documents' ? 'text-[#080808]' : 'text-[#D4AF37]'}`} aria-hidden="true" />
          <span>Document Kaise Banwayein Admin</span>
        </button>
        <button
          onClick={() => setAdminTab('ai-knowledge')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
            adminTab === 'ai-knowledge'
              ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] shadow-md'
              : 'text-[#B8B8B8] hover:text-white hover:bg-[#171717]'
          }`}
        >
          <Sparkles className={`w-4 h-4 ${adminTab === 'ai-knowledge' ? 'text-[#080808]' : 'text-[#D4AF37]'}`} aria-hidden="true" />
          <span>AI Knowledge Base</span>
        </button>
      </div>

      {adminTab === 'ai-knowledge' ? (
        <div className="space-y-6">
          <div className="bg-[#111111] rounded-3xl border border-[#D4AF37]/25 overflow-hidden shadow-2xl">
            <div className="bg-gradient-to-r from-[#171717] via-[#1C170B] to-[#111111] border-b border-[#D4AF37]/25 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs uppercase tracking-wider bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#F5D76E] font-bold px-3 py-1 rounded-full">
                  AI Knowledge & RAG Index
                </span>
                <h2 className="text-2xl font-bold text-white mt-2">Scheme Setu AI Knowledge Management</h2>
                <p className="text-sm text-[#B8B8B8] mt-1">
                  Manage indexed app features, appointment & portal FAQs, rebuild the RAG knowledge index, and test live AI answers.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSyncAiIndex}
                disabled={aiSyncing}
                className="px-4 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] font-extrabold text-xs inline-flex items-center gap-2 shrink-0 hover:brightness-105 disabled:opacity-60"
              >
                <RefreshCw className={`w-4 h-4 ${aiSyncing ? 'animate-spin' : ''}`} />
                <span>{aiSyncing ? 'Syncing Index...' : 'Rebuild / Sync AI Index'}</span>
              </button>
            </div>

            <div className="p-6 space-y-5">
              {aiKnowledgeMsg && (
                <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{aiKnowledgeMsg}</span>
                </div>
              )}
              {aiKnowledgeErr && (
                <div className="p-3.5 bg-red-500/10 border border-red-500/30 text-red-300 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{aiKnowledgeErr}</span>
                </div>
              )}

              {aiIndexStats && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-[#171717] p-4 rounded-2xl border border-[#D4AF37]/20">
                    <div className="text-xs text-[#B8B8B8]">Indexed Features</div>
                    <div className="text-xl font-extrabold text-[#F5D76E] mt-1">{aiIndexStats.totalFeatures}</div>
                  </div>
                  <div className="bg-[#171717] p-4 rounded-2xl border border-[#D4AF37]/20">
                    <div className="text-xs text-[#B8B8B8]">Custom AI FAQs</div>
                    <div className="text-xl font-extrabold text-[#F5D76E] mt-1">{aiIndexStats.totalFaqs}</div>
                  </div>
                  <div className="bg-[#171717] p-4 rounded-2xl border border-[#D4AF37]/20">
                    <div className="text-xs text-[#B8B8B8]">Verified Schemes</div>
                    <div className="text-xl font-extrabold text-white mt-1">{aiIndexStats.totalSchemes.toLocaleString('en-IN')}</div>
                  </div>
                  <div className="bg-[#171717] p-4 rounded-2xl border border-[#D4AF37]/20">
                    <div className="text-xs text-[#B8B8B8]">Document Guides</div>
                    <div className="text-xl font-extrabold text-white mt-1">{aiIndexStats.totalDocs.toLocaleString('en-IN')}</div>
                  </div>
                </div>
              )}

              {/* Live Test AI Sandbox */}
              <form onSubmit={handleTestAiResponse} className="bg-[#171717] p-5 rounded-2xl border border-[#D4AF37]/30 space-y-3">
                <h3 className="text-sm font-bold text-[#F5D76E] flex items-center gap-2">
                  <Play className="w-4 h-4 text-[#D4AF37]" />
                  <span>Test AI Response (Live Function Calling + Knowledge Check)</span>
                </h3>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={testPrompt}
                    onChange={e => setTestPrompt(e.target.value)}
                    placeholder="Ask a test question (e.g. 'Appointment kaise book karun?' or 'Chhattisgarh ki schemes dikhao')"
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#111111] border border-[#D4AF37]/25 text-white text-sm outline-none focus:border-[#D4AF37]"
                  />
                  <select
                    value={testLang}
                    onChange={e => setTestLang(e.target.value)}
                    className="px-3 py-2.5 rounded-xl bg-[#111111] border border-[#D4AF37]/25 text-[#F5D76E] text-xs font-bold"
                  >
                    {LANGUAGES.map(l => (
                      <option key={l.code} value={l.code}>{l.name}</option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    disabled={testingAi || !testPrompt.trim()}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] font-extrabold text-xs shrink-0 disabled:opacity-50"
                  >
                    {testingAi ? 'Testing...' : 'Run Test'}
                  </button>
                </div>
                {testResult && (
                  <div className="bg-[#080808] p-4 rounded-xl border border-[#D4AF37]/25 space-y-2.5 text-xs">
                    <div className="text-white whitespace-pre-line leading-relaxed">{testResult.text}</div>
                    {(testResult.toolsUsed?.length || testResult.actions?.length) ? (
                      <div className="pt-2 border-t border-[#D4AF37]/15 flex flex-wrap gap-2">
                        {testResult.toolsUsed?.map(t => (
                          <span key={t} className="px-2 py-0.5 rounded bg-[#171717] border border-[#D4AF37]/30 text-[#D4AF37] font-mono">
                            tool: {t}
                          </span>
                        ))}
                        {testResult.actions?.map((a, idx) => (
                          <span key={idx} className="px-2 py-0.5 rounded bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#F5D76E] font-bold">
                            action: {a.label} → {a.tab}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                )}
              </form>
            </div>
          </div>

          {/* Indexed Features List + Editor */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#111111] rounded-3xl border border-[#D4AF37]/25 p-6 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Database className="w-4 h-4 text-[#D4AF37]" />
                <span>Indexed App Features ({aiFeatures.length})</span>
              </h3>
              <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                {aiFeatures.map(feat => (
                  <div key={feat.id} className="bg-[#171717] p-3.5 rounded-xl border border-[#D4AF37]/20 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-white">{feat.name}</div>
                        <div className="text-[11px] text-[#F5D76E]">
                          Route: <code className="font-mono">{feat.navigation_route}</code> · {feat.category}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleEditFeature(feat)}
                          aria-label={`Edit ${feat.name}`}
                          className="p-1.5 rounded-lg bg-[#111111] border border-[#D4AF37]/30 text-[#F5D76E] hover:bg-[#D4AF37] hover:text-[#080808]"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteFeature(feat.id)}
                          aria-label={`Delete ${feat.name}`}
                          className="p-1.5 rounded-lg bg-[#111111] border border-red-500/30 text-red-400 hover:bg-red-500/20"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-[#B8B8B8]">{feat.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleSaveFeature} className="bg-[#111111] rounded-3xl border border-[#D4AF37]/25 p-6 space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#F5D76E]">
                  {editingFeatureId ? 'Edit App Feature' : 'Add New App Feature'}
                </h3>
                {editingFeatureId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingFeatureId(null);
                      setFeatureForm({
                        name: '',
                        category: 'Core Navigation',
                        page_name: '',
                        navigation_route: 'home',
                        description: '',
                        purpose: '',
                        how_to_access: '',
                        steps: '',
                        required_info: 'None',
                        login_required: false,
                        notes: '',
                      });
                    }}
                    className="text-xs text-[#B8B8B8] underline hover:text-white"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Feature Name</label>
                  <input
                    required
                    type="text"
                    value={featureForm.name}
                    onChange={e => setFeatureForm({ ...featureForm, name: e.target.value })}
                    className={compactInputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Navigation Route</label>
                  <select
                    value={featureForm.navigation_route}
                    onChange={e => setFeatureForm({ ...featureForm, navigation_route: e.target.value })}
                    className={compactInputClass}
                  >
                    <option value="home">home</option>
                    <option value="questionnaire">questionnaire</option>
                    <option value="directory">directory</option>
                    <option value="documents">documents</option>
                    <option value="tracker">tracker</option>
                    <option value="admin">admin</option>
                    <option value="language-settings">language-settings</option>
                    <option value="ai-assistant">ai-assistant</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Page Name</label>
                  <input
                    type="text"
                    value={featureForm.page_name}
                    onChange={e => setFeatureForm({ ...featureForm, page_name: e.target.value })}
                    placeholder="e.g. Document Guide"
                    className={compactInputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Category</label>
                  <input
                    type="text"
                    value={featureForm.category}
                    onChange={e => setFeatureForm({ ...featureForm, category: e.target.value })}
                    className={compactInputClass}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Description</label>
                <textarea
                  required
                  rows={2}
                  value={featureForm.description}
                  onChange={e => setFeatureForm({ ...featureForm, description: e.target.value })}
                  className={compactInputClass}
                />
              </div>
              <div>
                <label className={labelClass}>How to Access</label>
                <input
                  type="text"
                  value={featureForm.how_to_access}
                  onChange={e => setFeatureForm({ ...featureForm, how_to_access: e.target.value })}
                  className={compactInputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Step-by-Step Usage (one step per line)</label>
                <textarea
                  rows={3}
                  value={featureForm.steps}
                  onChange={e => setFeatureForm({ ...featureForm, steps: e.target.value })}
                  className={compactInputClass}
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] font-extrabold text-xs"
              >
                {editingFeatureId ? 'Update Feature in Knowledge Base' : 'Save Feature to Knowledge Base'}
              </button>
            </form>
          </div>

          {/* Admin FAQs & Appointment Guidance */}
          <div className="bg-[#111111] rounded-3xl border border-[#D4AF37]/25 p-6 space-y-5">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-[#D4AF37]" />
              <span>AI FAQs, Appointment Instructions & Custom Guidance ({aiFaqs.length})</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {aiFaqs.map(fq => (
                  <div key={fq.id} className="bg-[#171717] p-3.5 rounded-xl border border-[#D4AF37]/20 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-[#D4AF37]">{fq.topic}</span>
                        <div className="text-xs font-bold text-white">{fq.question}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteFaq(fq.id)}
                        className="p-1 rounded-lg bg-[#111111] text-red-400 hover:bg-red-500/20 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-[#B8B8B8] leading-relaxed">{fq.answer}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSaveFaq} className="bg-[#171717] p-4 rounded-2xl border border-[#D4AF37]/25 space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className={labelClass}>Topic</label>
                    <input
                      type="text"
                      value={faqForm.topic}
                      onChange={e => setFaqForm({ ...faqForm, topic: e.target.value })}
                      className={compactInputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Related Route</label>
                    <input
                      type="text"
                      value={faqForm.related_route}
                      onChange={e => setFaqForm({ ...faqForm, related_route: e.target.value })}
                      className={compactInputClass}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Question</label>
                  <input
                    required
                    type="text"
                    value={faqForm.question}
                    onChange={e => setFaqForm({ ...faqForm, question: e.target.value })}
                    placeholder="e.g. Appointment kaise reschedule karun?"
                    className={compactInputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Official App-First Answer</label>
                  <textarea
                    required
                    rows={3}
                    value={faqForm.answer}
                    onChange={e => setFaqForm({ ...faqForm, answer: e.target.value })}
                    className={compactInputClass}
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] font-extrabold text-xs"
                >
                  Add FAQ / Appointment Instruction
                </button>
              </form>
            </div>
          </div>
        </div>
      ) : adminTab === 'schemes' ? (
        <div className="bg-[#111111] rounded-3xl shadow-2xl border border-[#D4AF37]/25 overflow-hidden">
          <div className="bg-gradient-to-r from-[#171717] via-[#1C170B] to-[#111111] border-b border-[#D4AF37]/25 p-8 text-white">
            <div className="flex items-center gap-3 mb-2">
              <ShieldCheck className="w-6 h-6 text-[#F5D76E]" />
              <span className="text-xs uppercase tracking-wider bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#F5D76E] font-bold px-3 py-1 rounded-full">
                Admin Portal
              </span>
            </div>
            <h1 className="text-2xl font-bold text-white">
              {language === 'hi' ? 'योजना प्रबंधन एवं सत्यापन पैनल' : 'Scheme Verification & Administration Panel'}
            </h1>
            <p className="text-[#B8B8B8] text-sm mt-1">
              {language === 'hi'
                ? 'आधिकारिक मानदंडों के साथ नई केंद्रीय या राज्य योजनाओं को जोड़ें।'
                : 'Add new Central, State, or UT welfare schemes with verified criteria to the database.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {successMsg && (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl text-sm flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-xl text-sm flex items-center gap-2">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="md:col-span-2">
                <label className={labelClass}>Scheme Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  className={inputClass}
                  placeholder="e.g. PM Kisan Samman Nidhi"
                />
              </div>

              <div>
                <label className={labelClass}>Government Department</label>
                <input
                  type="text"
                  required
                  value={formData.department}
                  onChange={e => setFormData({ ...formData, department: e.target.value })}
                  className={inputClass}
                  placeholder="e.g. Ministry of Agriculture"
                />
              </div>

              <div>
                <label className={labelClass}>Scheme Type</label>
                <select
                  value={formData.type}
                  onChange={e => setFormData({ ...formData, type: e.target.value })}
                  className={inputClass}
                >
                  <option value="Central">Central Government</option>
                  <option value="State">State / UT Government</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>State / UT Applicability</label>
                <select
                  value={formData.state_applicability}
                  onChange={e => setFormData({ ...formData, state_applicability: e.target.value })}
                  className={inputClass}
                >
                  <option value="All">All India (Central / Nationwide)</option>
                  {INDIAN_STATES_AND_UTS.map(s => (
                    <option key={s.state} value={s.state}>{s.state}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Category</label>
                <select
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                  className={inputClass}
                >
                  {SCHEME_CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>Description</label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className={inputClass}
                  placeholder="Detailed scheme objectives and overview..."
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>Benefits Details</label>
                <textarea
                  rows={2}
                  required
                  value={formData.benefits}
                  onChange={e => setFormData({ ...formData, benefits: e.target.value })}
                  className={inputClass}
                  placeholder="Financial assistance or benefits provided..."
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>Eligibility Summary (Optional)</label>
                <input
                  type="text"
                  value={formData.eligibility_summary}
                  onChange={e => setFormData({ ...formData, eligibility_summary: e.target.value })}
                  className={inputClass}
                  placeholder="e.g. Small & marginal farmers with cultivable landholding records"
                />
              </div>

              <div>
                <label className={labelClass}>Financial Amount / Subsidy</label>
                <input
                  type="text"
                  value={formData.financial_amount}
                  onChange={e => setFormData({ ...formData, financial_amount: e.target.value })}
                  className={inputClass}
                  placeholder="e.g. ₹6,000 / year"
                />
              </div>

              <div>
                <label className={labelClass}>Max Annual Income Limit (₹)</label>
                <input
                  type="number"
                  value={formData.max_income}
                  onChange={e => setFormData({ ...formData, max_income: parseFloat(e.target.value) || 0 })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Occupation Requirement</label>
                <select
                  value={formData.occupation_req}
                  onChange={e => setFormData({ ...formData, occupation_req: e.target.value })}
                  className={inputClass}
                >
                  <option value="All">All / Any</option>
                  <option value="Farmer">Farmer</option>
                  <option value="Student">Student</option>
                  <option value="Business">Business / Artisan</option>
                  <option value="Worker">Worker / Labour</option>
                  <option value="Salaried">Salaried</option>
                  <option value="Unemployed">Unemployed / Job Seeker</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Gender Requirement</label>
                <select
                  value={formData.gender_req}
                  onChange={e => setFormData({ ...formData, gender_req: e.target.value })}
                  className={inputClass}
                >
                  <option value="All">All / Any</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Application Status</label>
                <select
                  value={formData.application_status}
                  onChange={e => setFormData({ ...formData, application_status: e.target.value })}
                  className={inputClass}
                >
                  <option value="Open">Open</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Closing Soon">Closing Soon</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Application Dates</label>
                <input
                  type="text"
                  value={formData.application_end_date}
                  onChange={e => setFormData({ ...formData, application_end_date: e.target.value })}
                  className={inputClass}
                  placeholder="e.g. Information not verified yet or 31 Dec 2026"
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>Required Documents (comma separated)</label>
                <input
                  type="text"
                  value={formData.documents}
                  onChange={e => setFormData({ ...formData, documents: e.target.value })}
                  className={inputClass}
                  placeholder="Aadhaar Card, Bank Passbook, Income Certificate"
                />
              </div>

              <div>
                <label className={labelClass}>Official Portal URL</label>
                <input
                  type="url"
                  required
                  value={formData.official_link}
                  onChange={e => setFormData({ ...formData, official_link: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Official Notification / Guideline Source</label>
                <input
                  type="text"
                  value={formData.official_source}
                  onChange={e => setFormData({ ...formData, official_source: e.target.value })}
                  className={inputClass}
                  placeholder="e.g. myScheme / Gazette Notification / State Portal"
                />
              </div>
            </div>

            <div className="pt-6 border-t border-[#D4AF37]/15 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-3.5 bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] hover:brightness-110 text-[#080808] font-bold rounded-xl shadow-lg shadow-[#D4AF37]/15 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <PlusCircle className="w-5 h-5" />
                <span>{loading ? 'Publishing...' : 'Publish Verified Scheme'}</span>
              </button>
            </div>
          </form>

          {/* Bulk CSV / JSON Import & Duplicate Audit */}
          <div className="border-t border-[#D4AF37]/20 bg-[#0D0D0D] p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#F5D76E] flex items-center gap-2">
                  <Database className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />
                  <span>Bulk CSV / JSON Import &amp; Duplicate Audit</span>
                </h2>
                <p className="text-xs text-[#B8B8B8] mt-1">
                  Import up to 10,000 Central or State schemes at once with automatic duplicate detection across (Title + State).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCheckDuplicates}
                  disabled={dupBusy}
                  className="px-3.5 py-2 rounded-xl bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/30 text-xs font-bold text-[#F5D76E] inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${dupBusy ? 'animate-spin' : ''}`} />
                  <span>Check Duplicates</span>
                </button>
                {dupAudit && dupAudit.duplicateGroups > 0 && (
                  <button
                    type="button"
                    onClick={handleCleanDuplicates}
                    disabled={dupBusy}
                    className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-xs font-bold text-amber-300"
                  >
                    Clean {dupAudit.duplicateGroups} Duplicate Group(s)
                  </button>
                )}
              </div>
            </div>

            {dupAudit && (
              <div className={`p-3.5 rounded-xl text-xs border ${dupAudit.duplicateGroups === 0 ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-amber-500/10 border-amber-500/30 text-amber-200'}`}>
                {dupAudit.duplicateGroups === 0
                  ? 'Database integrity verified: 0 duplicate (title + state) scheme groups found.'
                  : `Found ${dupAudit.duplicateGroups} duplicate scheme group(s) — click "Clean Duplicate Group(s)" to keep the latest verified copy.`}
              </div>
            )}

            <form onSubmit={handleBulkImport} className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center bg-[#171717] border border-[#D4AF37]/25 rounded-xl p-1">
                  <button
                    type="button"
                    onClick={() => setImportFormat('csv')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${importFormat === 'csv' ? 'bg-[#D4AF37] text-[#080808]' : 'text-[#B8B8B8]'}`}
                  >
                    CSV Format
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportFormat('json')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${importFormat === 'json' ? 'bg-[#D4AF37] text-[#080808]' : 'text-[#B8B8B8]'}`}
                  >
                    JSON Format
                  </button>
                </div>

                <select
                  value={importMode}
                  onChange={e => setImportMode(e.target.value as 'skip' | 'upsert')}
                  aria-label="Duplicate handling mode"
                  className="px-3.5 py-2 rounded-xl bg-[#171717] border border-[#D4AF37]/25 text-xs font-semibold text-white focus:border-[#D4AF37] focus:outline-none"
                >
                  <option value="skip">Duplicate Mode: Skip Existing</option>
                  <option value="upsert">Duplicate Mode: Update Existing</option>
                </select>

                <label className="px-3.5 py-2 rounded-xl bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/30 text-xs font-bold text-[#F5D76E] cursor-pointer inline-flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload .CSV / .JSON</span>
                  <input type="file" accept=".csv,.json,text/csv,application/json" onChange={handleBulkFileUpload} className="hidden" />
                </label>

                <button
                  type="button"
                  onClick={handleLoadSampleCsv}
                  className="px-3.5 py-2 rounded-xl bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/20 text-xs font-semibold text-[#B8B8B8] hover:text-white"
                >
                  Load Sample CSV
                </button>
              </div>

              <textarea
                rows={5}
                value={importPayload}
                onChange={e => setImportPayload(e.target.value)}
                placeholder={
                  importFormat === 'csv'
                    ? 'title,department,type,state_applicability,category,description,benefits,official_link\n...'
                    : '[{ "title": "...", "department": "...", "type": "State", "state_applicability": "Karnataka", "category": "Education and Scholarships", "official_link": "https://..." }]'
                }
                className={`${compactInputClass} font-mono text-xs`}
              />

              {importError && (
                <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{importError}</span>
                </div>
              )}

              {importResult && (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs space-y-1.5">
                  <div className="font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      Import Complete — Imported: {importResult.imported} · Updated: {importResult.updated} · Skipped Duplicates: {importResult.skippedDuplicates}
                    </span>
                  </div>
                  {importResult.errors && importResult.errors.length > 0 && (
                    <ul className="list-disc pl-5 text-amber-300">
                      {importResult.errors.slice(0, 5).map((err, i) => (
                        <li key={i}>{err}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={importing}
                  className="px-6 py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] hover:brightness-110 text-[#080808] font-bold rounded-xl text-xs flex items-center gap-2 disabled:opacity-50"
                >
                  <Upload className="w-4 h-4" />
                  <span>{importing ? 'Importing Schemes...' : 'Run Bulk Import'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Add / Edit Document Guide Form */}
          <div className="bg-[#111111] rounded-3xl shadow-2xl border border-[#D4AF37]/25 overflow-hidden">
            <div className="bg-gradient-to-r from-[#171717] via-[#1C170B] to-[#111111] border-b border-[#D4AF37]/25 p-7 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-white">
                  {editingDocId ? 'Edit Document Guide' : 'Add / Manage Document Guides'}
                </h1>
                <p className="text-[#B8B8B8] text-sm mt-1">
                  Publish verified document procedures, fees, official links, sample previews, state procedures, and translations.
                </p>
              </div>
              {editingDocId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingDocId(null);
                    setDocForm(EMPTY_DOC_FORM);
                  }}
                  className="px-4 py-2 bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/30 text-[#F5D76E] text-xs font-bold rounded-xl"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <form onSubmit={handleDocSubmit} className="p-7 space-y-5">
              {docMsg && (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl text-sm flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>{docMsg}</span>
                </div>
              )}
              {docErr && (
                <div className="p-4 bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-xl text-sm flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{docErr}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Document Name *</label>
                  <input
                    type="text"
                    required
                    value={docForm.name}
                    onChange={e => setDocForm({ ...docForm, name: e.target.value })}
                    placeholder="e.g. Character Certificate"
                    className={compactInputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Category *</label>
                  <select
                    value={docForm.category}
                    onChange={e => setDocForm({ ...docForm, category: e.target.value })}
                    className={compactInputClass}
                  >
                    {DOCUMENT_CATEGORIES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>Short Summary *</label>
                  <input
                    type="text"
                    required
                    value={docForm.short_summary}
                    onChange={e => setDocForm({ ...docForm, short_summary: e.target.value })}
                    className={compactInputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Official Website URL *</label>
                  <input
                    type="url"
                    required
                    value={docForm.official_website}
                    onChange={e => setDocForm({ ...docForm, official_website: e.target.value })}
                    className={compactInputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Department &amp; Office *</label>
                  <input
                    type="text"
                    required
                    value={docForm.department}
                    onChange={e => setDocForm({ ...docForm, department: e.target.value })}
                    className={compactInputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Government Fees *</label>
                  <input
                    type="text"
                    required
                    value={docForm.fees}
                    onChange={e => setDocForm({ ...docForm, fees: e.target.value })}
                    placeholder="e.g. ₹30 at CSC / Free online"
                    className={compactInputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Expected Processing Time *</label>
                  <input
                    type="text"
                    required
                    value={docForm.processing_time}
                    onChange={e => setDocForm({ ...docForm, processing_time: e.target.value })}
                    placeholder="e.g. 7 to 15 Working Days"
                    className={compactInputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>What is this document?</label>
                  <textarea
                    rows={2}
                    value={docForm.what_is_it}
                    onChange={e => setDocForm({ ...docForm, what_is_it: e.target.value })}
                    className={compactInputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Why is it required?</label>
                  <textarea
                    rows={2}
                    value={docForm.why_required}
                    onChange={e => setDocForm({ ...docForm, why_required: e.target.value })}
                    className={compactInputClass}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>Eligibility Criteria</label>
                  <input
                    type="text"
                    value={docForm.eligibility}
                    onChange={e => setDocForm({ ...docForm, eligibility: e.target.value })}
                    className={compactInputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Required Documents (one per line)</label>
                  <textarea
                    rows={3}
                    value={docForm.required_documents}
                    onChange={e => setDocForm({ ...docForm, required_documents: e.target.value })}
                    className={compactInputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Online Steps (one per line)</label>
                  <textarea
                    rows={3}
                    value={docForm.online_steps}
                    onChange={e => setDocForm({ ...docForm, online_steps: e.target.value })}
                    className={compactInputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Offline Steps (one per line)</label>
                  <textarea
                    rows={3}
                    value={docForm.offline_steps}
                    onChange={e => setDocForm({ ...docForm, offline_steps: e.target.value })}
                    className={compactInputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Correction / Renewal / Duplicate Notes</label>
                  <textarea
                    rows={3}
                    value={docForm.correction_steps}
                    onChange={e => setDocForm({ ...docForm, correction_steps: e.target.value })}
                    className={compactInputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Appointment URL (optional)</label>
                  <input
                    type="text"
                    value={docForm.appointment_url}
                    onChange={e => setDocForm({ ...docForm, appointment_url: e.target.value })}
                    placeholder="https://..."
                    className={compactInputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Tracking URL (optional)</label>
                  <input
                    type="text"
                    value={docForm.tracking_url}
                    onChange={e => setDocForm({ ...docForm, tracking_url: e.target.value })}
                    placeholder="https://..."
                    className={compactInputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Video Tutorial URL (YouTube video / MP4, optional)</label>
                  <input
                    type="text"
                    value={docForm.video_tutorial_url}
                    onChange={e => setDocForm({ ...docForm, video_tutorial_url: e.target.value })}
                    placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                    className={compactInputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Helpline &amp; Grievance Contact</label>
                  <input
                    type="text"
                    value={docForm.helpline}
                    onChange={e => setDocForm({ ...docForm, helpline: e.target.value })}
                    placeholder="Toll-free number / portal"
                    className={compactInputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Video Title (optional)</label>
                  <input
                    type="text"
                    value={docForm.video_title}
                    onChange={e => setDocForm({ ...docForm, video_title: e.target.value })}
                    placeholder="e.g. Official Application Walkthrough"
                    className={compactInputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Video Language</label>
                  <input
                    type="text"
                    value={docForm.video_language}
                    onChange={e => setDocForm({ ...docForm, video_language: e.target.value })}
                    placeholder="e.g. Hindi / English"
                    className={compactInputClass}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>Video Description (optional)</label>
                  <input
                    type="text"
                    value={docForm.video_description}
                    onChange={e => setDocForm({ ...docForm, video_description: e.target.value })}
                    placeholder="Brief description shown below player or Coming Soon card"
                    className={compactInputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Nearby Office Search Query (Google Maps Places)</label>
                  <input
                    type="text"
                    value={docForm.office_search_query}
                    onChange={e => setDocForm({ ...docForm, office_search_query: e.target.value })}
                    placeholder="e.g. Tehsil Office Lok Seva Kendra"
                    className={compactInputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Office Services (one per line)</label>
                  <textarea
                    rows={2}
                    value={docForm.office_services}
                    onChange={e => setDocForm({ ...docForm, office_services: e.target.value })}
                    placeholder="New Application&#10;Biometric Update"
                    className={compactInputClass}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>Frequently Asked Questions (one per line: Question | Answer)</label>
                  <textarea
                    rows={3}
                    value={docForm.faqs}
                    onChange={e => setDocForm({ ...docForm, faqs: e.target.value })}
                    placeholder="How long is it valid? | Usually valid for 1 year from issuance date."
                    className={compactInputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Sample Image URL or Upload</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={docForm.sample_image_url}
                      onChange={e => setDocForm({ ...docForm, sample_image_url: e.target.value })}
                      placeholder="https://... or upload specimen image"
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#171717] border border-[#D4AF37]/25 text-white placeholder-[#777777] text-sm focus:border-[#D4AF37] focus:outline-none"
                    />
                    <label className="px-3 py-2.5 bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/30 rounded-xl text-xs font-bold text-[#F5D76E] cursor-pointer flex items-center gap-1.5 shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload</span>
                      <input type="file" accept="image/*" onChange={handleSampleFileUpload} className="hidden" />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Verification Status</label>
                    <select
                      value={docForm.verification_status}
                      onChange={e => setDocForm({ ...docForm, verification_status: e.target.value as 'Verified' | 'Verification Pending' })}
                      className={compactInputClass}
                    >
                      <option value="Verified">Verified</option>
                      <option value="Verification Pending">Verification Pending</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Last Verified Date</label>
                    <input
                      type="date"
                      value={docForm.last_verified}
                      onChange={e => setDocForm({ ...docForm, last_verified: e.target.value })}
                      className={compactInputClass}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#B8B8B8] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={docForm.is_state_dependent}
                    onChange={e => setDocForm({ ...docForm, is_state_dependent: e.target.checked })}
                    className="accent-[#D4AF37]"
                  />
                  <span>State-specific e-District rules apply</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#B8B8B8] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={docForm.is_popular}
                    onChange={e => setDocForm({ ...docForm, is_popular: e.target.checked })}
                    className="accent-[#D4AF37]"
                  />
                  <span>Feature in Popular Documents</span>
                </label>
              </div>

              <div className="pt-4 border-t border-[#D4AF37]/15 flex justify-end">
                <button
                  type="submit"
                  disabled={docSaving}
                  className="px-7 py-3 bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] hover:brightness-110 text-[#080808] font-bold rounded-xl shadow-lg shadow-[#D4AF37]/15 flex items-center gap-2 text-sm disabled:opacity-50"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>{docSaving ? 'Saving...' : editingDocId ? 'Update Document Guide' : 'Save New Document Guide'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Existing Documents Management List */}
          <div className="bg-[#111111] rounded-3xl shadow-lg border border-[#D4AF37]/25 p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-lg font-extrabold text-white">
                Manage Published Document Guides ({docs.length})
              </h2>
              <input
                type="search"
                value={docSearch}
                onChange={e => setDocSearch(e.target.value)}
                placeholder="Filter documents..."
                className="px-3.5 py-2 rounded-xl bg-[#171717] border border-[#D4AF37]/25 text-white placeholder-[#777777] text-sm w-full sm:w-64 focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            <div className="divide-y divide-[#D4AF37]/10">
              {filteredDocs.map(doc => (
                <div key={doc.id} className="py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-white">{doc.name}</span>
                      <span className={`text-[11px] font-bold ${doc.verification_status === 'Verified' ? 'text-emerald-400' : 'text-[#F5D76E]'}`}>
                        {doc.verification_status}
                      </span>
                      <span className="text-[11px] text-[#888888]">· Verified {doc.last_verified}</span>
                    </div>
                    <p className="text-xs text-[#B8B8B8] truncate">{doc.category} · {doc.official_website}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEditDoc(doc)}
                      className="px-2.5 py-1.5 bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/20 text-white rounded-lg text-xs font-bold inline-flex items-center gap-1"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStateProcDocId(doc.id);
                        setStateProcForm(prev => ({
                          ...prev,
                          portal_name: '',
                          portal_url: 'https://',
                          state_fees: '',
                          state_processing_time: '',
                          state_online_steps: '',
                          state_offline_steps: '',
                          required_docs_override: '',
                          office_finder_info: ''
                        }));
                      }}
                      className="px-2.5 py-1.5 bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/25 text-[#F5D76E] rounded-lg text-xs font-bold inline-flex items-center gap-1"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>State Procedure</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openTranslationModal(doc)}
                      className="px-2.5 py-1.5 bg-[#D4AF37]/15 hover:bg-[#D4AF37]/25 border border-[#D4AF37]/30 text-[#F5D76E] rounded-lg text-xs font-bold inline-flex items-center gap-1"
                    >
                      <Languages className="w-3.5 h-3.5" />
                      <span>Translate</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleVerifyDoc(doc)}
                      className="px-2.5 py-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 rounded-lg text-xs font-bold"
                    >
                      {doc.verification_status === 'Verified' ? 'Mark Pending' : 'Mark Verified'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteDoc(doc.id)}
                      aria-label={`Delete ${doc.name}`}
                      className="p-1.5 text-rose-400 hover:bg-rose-500/15 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* State / District Procedure Modal */}
      {stateProcDocId && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-[#080808]/80 backdrop-blur-md flex items-center justify-center p-4">
          <form onSubmit={handleSaveStateProcedure} className="bg-[#111111] border border-[#D4AF37]/30 rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto text-white">
            <h3 className="text-lg font-extrabold text-[#F5D76E]">Add / Update State &amp; District Procedure</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>State / UT</label>
                <select
                  value={stateProcForm.state_name}
                  onChange={e => setStateProcForm({ ...stateProcForm, state_name: e.target.value, district_name: 'All Districts' })}
                  className={modalInputClass}
                >
                  {INDIAN_STATES_AND_UTS.map(s => (
                    <option key={s.state} value={s.state}>{s.state}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>District</label>
                <select
                  value={stateProcForm.district_name}
                  onChange={e => setStateProcForm({ ...stateProcForm, district_name: e.target.value })}
                  className={modalInputClass}
                >
                  {(selectedStateObj?.districts || ['All Districts']).map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>State Portal Name *</label>
                <input
                  type="text"
                  required
                  value={stateProcForm.portal_name}
                  onChange={e => setStateProcForm({ ...stateProcForm, portal_name: e.target.value })}
                  placeholder="e.g. CG e-District Portal"
                  className={modalInputClass}
                />
              </div>
              <div>
                <label className={labelClass}>State Portal URL *</label>
                <input
                  type="url"
                  required
                  value={stateProcForm.portal_url}
                  onChange={e => setStateProcForm({ ...stateProcForm, portal_url: e.target.value })}
                  className={modalInputClass}
                />
              </div>
              <div>
                <label className={labelClass}>State Fees</label>
                <input
                  type="text"
                  value={stateProcForm.state_fees}
                  onChange={e => setStateProcForm({ ...stateProcForm, state_fees: e.target.value })}
                  className={modalInputClass}
                />
              </div>
              <div>
                <label className={labelClass}>State Processing Time</label>
                <input
                  type="text"
                  value={stateProcForm.state_processing_time}
                  onChange={e => setStateProcForm({ ...stateProcForm, state_processing_time: e.target.value })}
                  className={modalInputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>State Online Steps (one per line)</label>
              <textarea
                rows={3}
                value={stateProcForm.state_online_steps}
                onChange={e => setStateProcForm({ ...stateProcForm, state_online_steps: e.target.value })}
                className={modalInputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Local Office / Kendra Info</label>
              <input
                type="text"
                value={stateProcForm.office_finder_info}
                onChange={e => setStateProcForm({ ...stateProcForm, office_finder_info: e.target.value })}
                placeholder="e.g. Choice Centre / Lok Seva Kendra"
                className={modalInputClass}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setStateProcDocId(null)} className="px-4 py-2 text-xs font-bold bg-[#171717] border border-[#D4AF37]/20 text-[#B8B8B8] hover:text-white rounded-xl">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 text-xs font-bold bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] rounded-xl">
                Save State Procedure
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Translation Modal */}
      {transDoc && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-[#080808]/80 backdrop-blur-md flex items-center justify-center p-4">
          <form onSubmit={handleSaveTranslation} className="bg-[#111111] border border-[#D4AF37]/30 rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto text-white">
            <h3 className="text-lg font-extrabold text-[#F5D76E]">Translate: {transDoc.name}</h3>
            <div>
              <label className={labelClass}>Language</label>
              <select
                value={transLang}
                onChange={e => openTranslationModal(transDoc, e.target.value)}
                className={modalInputClass}
              >
                {LANGUAGES.filter(l => l.code !== 'en').map(l => (
                  <option key={l.code} value={l.code}>{l.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Translated Document Name</label>
              <input
                type="text"
                value={transForm.name}
                onChange={e => setTransForm({ ...transForm, name: e.target.value })}
                className={modalInputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Translated Short Summary</label>
              <input
                type="text"
                value={transForm.short_summary}
                onChange={e => setTransForm({ ...transForm, short_summary: e.target.value })}
                className={modalInputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Translated Fees</label>
              <input
                type="text"
                value={transForm.fees}
                onChange={e => setTransForm({ ...transForm, fees: e.target.value })}
                className={modalInputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Translated Online Steps (one per line)</label>
              <textarea
                rows={3}
                value={transForm.online_steps}
                onChange={e => setTransForm({ ...transForm, online_steps: e.target.value })}
                className={modalInputClass}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setTransDoc(null)} className="px-4 py-2 text-xs font-bold bg-[#171717] border border-[#D4AF37]/20 text-[#B8B8B8] hover:text-white rounded-xl">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 text-xs font-bold bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] rounded-xl">
                Save Translation
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
