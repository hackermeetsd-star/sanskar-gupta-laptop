import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero, SmartSearchPayload } from './components/Hero';
import { HomeShowcaseSections } from './components/HomeShowcaseSections';
import { CitizenServicesHub } from './components/CitizenServicesHub';
import { AboutPage } from './components/AboutPage';
import { AuthProfileModal } from './components/AuthProfileModal';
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
import { SchemeOfficeFinderModal, SchemeOfficeFinderTarget } from './components/SchemeOfficeFinderModal';
import { AppointmentBookingModal, AppointmentBookingTarget } from './components/AppointmentBookingModal';
import { NotificationsDrawer } from './components/NotificationsDrawer';
import { SchemeTranslationProvider } from './context/SchemeTranslationContext';
import { LANGUAGES } from './i18n';
import { INDIAN_STATES_AND_UTS } from './data/indianStatesDistricts';
import {
  Scheme,
  SchemeStats,
  UserProfile,
  EligibilityResults,
  SavedScheme,
  AiUiAction,
  CitizenUser,
  SelectedOffice,
  UserLocationContext,
  OfficeAppointment,
  CitizenNotification,
} from './types';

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
  const [activeTab, setActiveTab] = useState<string>('home');
  const [directoryPreset, setDirectoryPreset] = useState<{
    category: string;
    state: string;
    search: string;
    token: number;
  }>({ category: 'All', state: 'All', search: '', token: 0 });
  const [documentPreset, setDocumentPreset] = useState<{
    documentId: string | null;
    state: string | null;
    focusSection: 'office' | 'top' | null;
    token: number;
  }>({ documentId: null, state: null, focusSection: null, token: 0 });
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
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  // Bearer token stays strictly in React memory (never persisted in localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [citizenUser, setCitizenUser] = useState<CitizenUser | null>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  // Location, Selected Office, Appointments & Notifications State
  const [appointments, setAppointments] = useState<OfficeAppointment[]>([]);
  const [notifications, setNotifications] = useState<CitizenNotification[]>([]);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState<number>(0);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState<boolean>(false);
  const [trackerInitialSubTab, setTrackerInitialSubTab] = useState<'schemes' | 'appointments'>('schemes');
  const [selectedOffice, setSelectedOffice] = useState<SelectedOffice | null>(null);
  const [userLocation, setUserLocation] = useState<UserLocationContext | null>(null);
  const [officeFinderTarget, setOfficeFinderTarget] = useState<SchemeOfficeFinderTarget | null>(null);
  const [appointmentBookingTarget, setAppointmentBookingTarget] = useState<AppointmentBookingTarget | null>(null);

  useEffect(() => {
    fetchStats();
    fetchSavedSchemes();
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    fetchAppointments();
    fetchNotifications();
  }, [authToken]);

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

  const fetchAppointments = async () => {
    try {
      const res = await fetch('/api/appointments', {
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.appointments)) {
        setAppointments(data.appointments);
      }
    } catch (err) {
      console.error('Failed to fetch appointments', err);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/notifications', {
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.notifications)) {
        setNotifications(data.notifications);
        setUnreadNotificationsCount(typeof data.unreadCount === 'number' ? data.unreadCount : 0);
      }
    } catch (err) {
      console.error('Failed to fetch notifications', err);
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

  const handleOpenSchemeById = async (schemeId: string) => {
    try {
      const res = await fetch(`/api/schemes/${encodeURIComponent(schemeId)}`);
      if (!res.ok) return;
      const scheme: Scheme = await res.json();
      handleOpenScheme(scheme);
    } catch (err) {
      console.error('Failed to load scheme by id', err);
    }
  };

  const handleResultsEvaluated = (results: EligibilityResults, profile: UserProfile) => {
    setEligibilityResults(results);
    setUserProfile(profile);
    if (profile.state && profile.state !== 'All' && !userLocation?.lat && !userLocation?.pinCode) {
      setUserLocation({
        state: profile.state,
        source: 'profile',
        label: profile.state,
      });
    }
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
        fetchNotifications();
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
        fetchNotifications();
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

  const handleRescheduleAppointment = async (id: string, preferred_date: string, preferred_slot: string) => {
    try {
      const res = await fetch(`/api/appointments/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({ preferred_date, preferred_slot, status: 'Rescheduled' }),
      });
      if (res.ok) {
        fetchAppointments();
        fetchNotifications();
      }
    } catch (err) {
      console.error('Failed to reschedule appointment', err);
    }
  };

  const handleCancelAppointment = async (id: string) => {
    try {
      const res = await fetch(`/api/appointments/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({ status: 'Cancelled' }),
      });
      if (res.ok) {
        fetchAppointments();
        fetchNotifications();
      }
    } catch (err) {
      console.error('Failed to cancel appointment', err);
    }
  };

  const handleDeleteAppointment = async (id: string) => {
    try {
      const res = await fetch(`/api/appointments/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
      });
      if (res.ok) {
        fetchAppointments();
      }
    } catch (err) {
      console.error('Failed to delete appointment', err);
    }
  };

  const handleMarkNotificationRead = async (id: string) => {
    try {
      await fetch('/api/notifications/read', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({ id }),
      });
      fetchNotifications();
    } catch (err) {
      console.error('Failed to mark notification read', err);
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    try {
      await fetch('/api/notifications/read', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({ all: true }),
      });
      fetchNotifications();
    } catch (err) {
      console.error('Failed to mark all notifications read', err);
    }
  };

  const handleDeleteNotification = async (id: string) => {
    try {
      await fetch(`/api/notifications/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
      });
      fetchNotifications();
    } catch (err) {
      console.error('Failed to delete notification', err);
    }
  };

  const handleBookAppointmentFromOffice = (
    office: SelectedOffice,
    extraMeta?: {
      schemeId?: string;
      schemeTitle?: string;
      documentId?: string;
      documentName?: string;
      department?: string;
      officialAppointmentUrl?: string;
    }
  ) => {
    setSelectedOffice(office);
    setAppointmentBookingTarget({
      office,
      schemeId: extraMeta?.schemeId ?? office.schemeId ?? officeFinderTarget?.scheme?.id,
      schemeTitle: extraMeta?.schemeTitle ?? office.schemeTitle ?? officeFinderTarget?.scheme?.title,
      documentId: extraMeta?.documentId ?? office.documentId,
      documentName: extraMeta?.documentName ?? office.documentName,
      department: extraMeta?.department ?? office.department ?? officeFinderTarget?.department,
      officialAppointmentUrl: extraMeta?.officialAppointmentUrl,
    });
  };

  const openDirectoryWithPreset = (preset?: {
    category?: string;
    state?: string;
    search?: string;
  }) => {
    setDirectoryPreset({
      category: preset?.category || 'All',
      state: preset?.state || 'All',
      search: preset?.search || '',
      token: Date.now(),
    });
    setActiveTab('directory');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openDocumentsPortal = (
    documentId?: string,
    focusSection: 'office' | 'top' = 'top',
    stateName?: string | null
  ) => {
    setDocumentPreset({
      documentId: documentId || null,
      state: stateName || null,
      focusSection,
      token: Date.now(),
    });
    setActiveTab('documents');
    if (focusSection !== 'office') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSmartSearch = ({ query, scope }: SmartSearchPayload) => {
    const clean = query.trim();

    if (scope === 'eligibility') {
      setActiveTab('questionnaire');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (scope === 'document') {
      openDocumentsPortal(undefined, 'top');
      return;
    }

    if (scope === 'state') {
      const matchedState = INDIAN_STATES_AND_UTS.find(
        s => s.state.toLowerCase() === clean.toLowerCase() || s.state.toLowerCase().includes(clean.toLowerCase())
      );
      openDirectoryWithPreset({
        state: matchedState ? matchedState.state : 'All',
        search: matchedState ? '' : clean,
      });
      return;
    }

    // Scope 'all' or 'schemes': check if query matches a state cleanly, doc keyword, or search scheme directory
    const lower = clean.toLowerCase();
    const docHints = ['aadhaar', 'pan card', 'voter id', 'ration card', 'caste certificate', 'income certificate', 'domicile', 'birth certificate', 'passport', 'driving licence'];
    if (scope === 'all' && docHints.some(h => lower.includes(h))) {
      openDocumentsPortal(undefined, 'top');
      return;
    }

    const exactState = INDIAN_STATES_AND_UTS.find(s => s.state.toLowerCase() === lower);
    if (scope === 'all' && exactState) {
      openDirectoryWithPreset({ state: exactState.state });
      return;
    }

    openDirectoryWithPreset({ search: clean });
  };

  const handleAiAppAction = (action: AiUiAction) => {
    setSelectedScheme(null);
    setIsAiOpen(false);

    if (action.type === 'open_notifications') {
      setIsNotificationsOpen(true);
      return;
    }

    if (action.type === 'open_scheme_detail' && action.schemeId) {
      handleOpenSchemeById(action.schemeId);
      return;
    }

    if (action.type === 'open_scheme_office_finder') {
      if (action.schemeId) {
        fetch(`/api/schemes/${encodeURIComponent(action.schemeId)}`)
          .then(r => (r.ok ? r.json() : null))
          .then((schemeObj: Scheme | null) => {
            setOfficeFinderTarget({
              scheme: schemeObj || undefined,
              contextTitle: action.schemeTitle || action.documentName || schemeObj?.title,
              department: action.department || schemeObj?.department,
              officeTypeLabel: action.officeTypeLabel,
              officeSearchQuery: action.officeSearchQuery,
              officeServices: action.officeServices,
              officialAuthorityNote: action.officialAuthorityNote,
              officialPortalUrl: schemeObj?.official_link,
              initialState: action.state || userLocation?.state,
              initialDistrict: action.district || userLocation?.district,
              initialCity: action.city || userLocation?.city,
              initialPin: action.pinCode || userLocation?.pinCode,
            });
          })
          .catch(() => {
            setOfficeFinderTarget({
              contextTitle: action.schemeTitle || action.documentName,
              department: action.department,
              officeTypeLabel: action.officeTypeLabel,
              officeSearchQuery: action.officeSearchQuery,
              officeServices: action.officeServices,
              officialAuthorityNote: action.officialAuthorityNote,
              initialState: action.state || userLocation?.state,
              initialDistrict: action.district || userLocation?.district,
              initialCity: action.city || userLocation?.city,
              initialPin: action.pinCode || userLocation?.pinCode,
            });
          });
      } else {
        setOfficeFinderTarget({
          contextTitle: action.schemeTitle || action.documentName || 'Nearby Government Office Finder',
          department: action.department,
          officeTypeLabel: action.officeTypeLabel,
          officeSearchQuery: action.officeSearchQuery,
          officeServices: action.officeServices,
          officialAuthorityNote: action.officialAuthorityNote,
          initialState: action.state || userLocation?.state,
          initialDistrict: action.district || userLocation?.district,
          initialCity: action.city || userLocation?.city,
          initialPin: action.pinCode || userLocation?.pinCode,
        });
      }
      return;
    }

    if (action.type === 'open_appointment_booking') {
      const targetOffice: SelectedOffice | null =
        action.officeName && action.officeAddress
          ? {
              id: `ai-office-${Date.now()}`,
              name: action.officeName,
              address: action.officeAddress,
              phone: action.officePhone,
              lat: action.officeLat ?? action.lat ?? userLocation?.lat ?? 21.2514,
              lng: action.officeLng ?? action.lng ?? userLocation?.lng ?? 81.6296,
              department: action.department,
              officeTypeLabel: action.officeTypeLabel,
              schemeId: action.schemeId,
              schemeTitle: action.schemeTitle,
              documentId: action.documentId,
              documentName: action.documentName,
              state: action.state,
              district: action.district,
              pinCode: action.pinCode,
            }
          : selectedOffice;

      if (targetOffice) {
        handleBookAppointmentFromOffice(targetOffice, {
          schemeId: action.schemeId,
          schemeTitle: action.schemeTitle,
          documentId: action.documentId,
          documentName: action.documentName,
          department: action.department,
        });
      } else {
        setOfficeFinderTarget({
          contextTitle: action.schemeTitle || action.documentName || 'Select Office to Book Appointment',
          department: action.department,
          officeTypeLabel: action.officeTypeLabel,
          officeSearchQuery: action.officeSearchQuery,
          officeServices: action.officeServices,
          officialAuthorityNote: action.officialAuthorityNote,
          initialState: action.state || userLocation?.state,
          initialCity: action.city || userLocation?.city,
          initialPin: action.pinCode || userLocation?.pinCode,
        });
      }
      return;
    }

    if (action.type === 'open_language' || action.tab === 'language-settings') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => {
        const el = document.getElementById('navbar-language-select') as HTMLSelectElement | null;
        if (el) {
          el.focus();
          el.classList.add('ring-2', 'ring-[#F5D76E]', 'border-[#F5D76E]');
          setTimeout(() => {
            el.classList.remove('ring-2', 'ring-[#F5D76E]', 'border-[#F5D76E]');
          }, 2200);
        }
      }, 120);
      return;
    }

    if (action.tab === 'directory' || action.type === 'open_directory') {
      openDirectoryWithPreset({
        category: action.category || 'All',
        state: action.state || 'All',
        search: action.search || '',
      });
      return;
    }

    if (action.tab === 'documents' || action.type === 'open_document' || action.type === 'open_office_finder') {
      const nextFocus: 'office' | 'top' =
        action.focusOfficeFinder || action.type === 'open_office_finder' ? 'office' : 'top';
      openDocumentsPortal(action.documentId || undefined, nextFocus, action.state || null);
      return;
    }

    const validTabs = new Set([
      'home',
      'questionnaire',
      'results',
      'directory',
      'documents',
      'services',
      'about',
      'tracker',
      'admin',
    ]);
    const nextTab = validTabs.has(action.tab) ? action.tab : 'home';
    if (nextTab === 'tracker') {
      setTrackerInitialSubTab(
        /appointment|visit|booking/i.test(action.label || '') ? 'appointments' : 'schemes'
      );
    }
    if (nextTab === 'results' && (!eligibilityResults || !userProfile)) {
      setActiveTab('questionnaire');
    } else {
      setActiveTab(nextTab);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToTab = (tab: string) => {
    if (tab === 'directory') {
      setDirectoryPreset({ category: 'All', state: 'All', search: '', token: Date.now() });
    }
    if (tab === 'tracker') {
      setTrackerInitialSubTab('schemes');
    }
    if (tab !== 'documents') setActiveDocument(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const savedSchemeIds = savedSchemes.map(s => s.scheme_id);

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

      {/* Top Sticky Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={navigateToTab}
        savedCount={savedSchemes.length}
        unreadNotificationsCount={unreadNotificationsCount}
        citizenUser={citizenUser}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenAi={() => setIsAiOpen(true)}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        language={language}
        setLanguage={setLanguage}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <>
            <Hero
              onStartEligibility={() => navigateToTab('questionnaire')}
              onExploreSchemes={() => openDirectoryWithPreset()}
              onOpenAi={() => setIsAiOpen(true)}
              onSmartSearch={handleSmartSearch}
              onSelectSchemeDirect={handleOpenScheme}
              onOpenDocumentDirect={docId => openDocumentsPortal(docId, 'top')}
              onOpenStateDirect={stateName => openDirectoryWithPreset({ state: stateName })}
              stats={stats}
              language={language}
            />

            <HomeShowcaseSections
              stats={stats}
              savedSchemeIds={savedSchemeIds}
              onOpenDirectory={openDirectoryWithPreset}
              onSelectScheme={handleOpenScheme}
              onSaveScheme={handleSaveScheme}
              onOpenDocuments={(docId, focus) => openDocumentsPortal(docId, focus || 'top')}
              onStartEligibility={() => navigateToTab('questionnaire')}
              onOpenServices={() => navigateToTab('services')}
              onOpenTracker={() => navigateToTab('tracker')}
              onOpenAi={() => setIsAiOpen(true)}
            />
          </>
        )}

        {activeTab === 'services' && (
          <CitizenServicesHub
            stats={stats}
            savedSchemes={savedSchemes}
            appointmentsCount={appointments.length}
            citizenUser={citizenUser}
            hasRecentResults={Boolean(eligibilityResults && userProfile)}
            eligibilityResults={eligibilityResults}
            language={language}
            setLanguage={setLanguage}
            onStartEligibility={() => navigateToTab('questionnaire')}
            onViewResults={() => navigateToTab('results')}
            onOpenDirectory={() => openDirectoryWithPreset()}
            onOpenDocuments={(docId, focus) => openDocumentsPortal(docId, focus || 'top')}
            onOpenTracker={() => navigateToTab('tracker')}
            onOpenAppointments={() => {
              setTrackerInitialSubTab('appointments');
              setActiveTab('tracker');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenSchemeOfficeFinder={() =>
              setOfficeFinderTarget({
                contextTitle: 'Nearby Government Office & Citizen Service Kendra Finder',
                department: 'District Collectorate / CSC / Citizen Facilitation Desk',
                officeTypeLabel: 'Government Service Office',
                initialState: userLocation?.state || citizenUser?.state,
                initialDistrict: userLocation?.district || citizenUser?.district,
                initialCity: userLocation?.city,
                initialPin: userLocation?.pinCode,
              })
            }
            onOpenAi={() => setIsAiOpen(true)}
            onOpenAuth={() => setIsAuthOpen(true)}
          />
        )}

        {activeTab === 'about' && (
          <AboutPage
            stats={stats}
            onOpenDirectory={() => openDirectoryWithPreset()}
            onOpenServices={() => navigateToTab('services')}
            onOpenAdmin={() => navigateToTab('admin')}
          />
        )}

        {activeTab === 'questionnaire' && (
          <Questionnaire
            onResultsEvaluated={handleResultsEvaluated}
            language={language}
            prefillUser={citizenUser}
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
            initialCategory={directoryPreset.category}
            initialState={directoryPreset.state}
            initialSearch={directoryPreset.search}
            navigationToken={directoryPreset.token}
            recentlyViewed={recentlyViewed}
            stats={stats}
          />
        )}

        {activeTab === 'documents' && (
          <DocumentGuideSection
            language={language}
            setLanguage={setLanguage}
            targetDocumentId={documentPreset.documentId}
            targetState={documentPreset.state}
            targetFocusSection={documentPreset.focusSection}
            navigationToken={documentPreset.token}
            selectedOffice={selectedOffice}
            userLocation={userLocation}
            onSelectOffice={setSelectedOffice}
            onBookAppointmentForOffice={(office, meta) =>
              handleBookAppointmentFromOffice(office, meta)
            }
            onLocationResolved={setUserLocation}
            onActiveDocumentChange={setActiveDocument}
          />
        )}

        {activeTab === 'tracker' && (
          <ApplicationTracker
            savedSchemes={savedSchemes}
            appointments={appointments}
            initialSubTab={trackerInitialSubTab}
            onUpdateStatus={handleUpdateStatus}
            onRemoveScheme={handleRemoveScheme}
            onRescheduleAppointment={handleRescheduleAppointment}
            onCancelAppointment={handleCancelAppointment}
            onDeleteAppointment={handleDeleteAppointment}
            onOpenOfficeFinder={() =>
              setOfficeFinderTarget({
                contextTitle: 'Find Nearby Government Office & Book Assistance Visit',
                department: 'District Service Centre / Scheme Facilitation Office',
                initialState: userLocation?.state || citizenUser?.state,
                initialDistrict: userLocation?.district || citizenUser?.district,
              })
            }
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
        onFindNearestOffice={scheme => {
          setSelectedScheme(null);
          setOfficeFinderTarget({
            scheme,
            initialState:
              userLocation?.state ||
              (scheme.state_applicability && scheme.state_applicability !== 'All'
                ? scheme.state_applicability
                : citizenUser?.state),
            initialDistrict: userLocation?.district || citizenUser?.district,
          });
        }}
        onAskAiAboutScheme={scheme => {
          setSelectedScheme(scheme);
          setIsAiOpen(true);
        }}
        isSaved={selectedScheme ? savedSchemeIds.includes(selectedScheme.id) : false}
        language={language}
      />

      {/* Scheme / Citizen Government Office Finder Modal */}
      <SchemeOfficeFinderModal
        target={officeFinderTarget}
        selectedOffice={selectedOffice}
        userLocation={userLocation}
        language={language}
        onClose={() => setOfficeFinderTarget(null)}
        onSelectOffice={setSelectedOffice}
        onBookAppointment={office => handleBookAppointmentFromOffice(office)}
        onLocationResolved={setUserLocation}
      />

      {/* Appointment Booking Modal */}
      <AppointmentBookingModal
        target={appointmentBookingTarget}
        citizenUser={citizenUser}
        authToken={authToken}
        onClose={() => setAppointmentBookingTarget(null)}
        onBooked={appt => {
          setAppointments(prev => [appt, ...prev.filter(a => a.id !== appt.id)]);
          fetchAppointments();
          fetchNotifications();
        }}
        onViewAppointments={() => {
          setOfficeFinderTarget(null);
          setIsAiOpen(false);
          setTrackerInitialSubTab('appointments');
          setActiveTab('tracker');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Notifications Drawer */}
      <NotificationsDrawer
        isOpen={isNotificationsOpen}
        notifications={notifications}
        unreadCount={unreadNotificationsCount}
        onClose={() => setIsNotificationsOpen(false)}
        onMarkRead={handleMarkNotificationRead}
        onMarkAllRead={handleMarkAllNotificationsRead}
        onDelete={handleDeleteNotification}
        onNavigateTab={tab => {
          if (tab === 'tracker') {
            setTrackerInitialSubTab('appointments');
            setActiveTab('tracker');
          } else {
            navigateToTab(tab);
          }
        }}
      />

      {/* Citizen Auth & Profile Modal */}
      <AuthProfileModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        citizenUser={citizenUser}
        authToken={authToken}
        savedCount={savedSchemes.length}
        onAuthSuccess={(user, token) => {
          setCitizenUser(user);
          setAuthToken(token);
          if (user.state && user.state !== 'All' && !userLocation?.lat && !userLocation?.pinCode) {
            setUserLocation({
              state: user.state,
              district: user.district,
              source: 'profile',
              label:
                user.district && user.district !== 'All Districts'
                  ? `${user.district}, ${user.state}`
                  : user.state,
            });
          }
        }}
        onProfileUpdated={user => {
          setCitizenUser(user);
          if (user.state && user.state !== 'All' && !userLocation?.lat && !userLocation?.pinCode) {
            setUserLocation({
              state: user.state,
              district: user.district,
              source: 'profile',
              label:
                user.district && user.district !== 'All Districts'
                  ? `${user.district}, ${user.state}`
                  : user.state,
            });
          }
        }}
        onLoggedOut={() => {
          setCitizenUser(null);
          setAuthToken(null);
        }}
        onUseProfileForEligibility={() => navigateToTab('questionnaire')}
        onNavigateTab={navigateToTab}
      />

      {/* AI Assistant Modal */}
      <AiAssistantModal
        isOpen={isAiOpen}
        onClose={() => setIsAiOpen(false)}
        language={language}
        setLanguage={setLanguage}
        onAppAction={handleAiAppAction}
        onSelectOffice={setSelectedOffice}
        onBookAppointmentForOffice={office => handleBookAppointmentFromOffice(office)}
        onLocationUpdate={setUserLocation}
        onToolsExecuted={toolsUsed => {
          if (toolsUsed.includes('save_scheme_to_tracker')) {
            fetchSavedSchemes();
            fetchNotifications();
          }
          if (toolsUsed.includes('book_office_appointment')) {
            fetchAppointments();
            fetchNotifications();
          }
          if (toolsUsed.includes('get_notifications')) {
            fetchNotifications();
          }
        }}
        aiContext={{
          activeTab,
          activeScheme: selectedScheme,
          activeDocument,
          userProfile,
          selectedOffice,
          userLocation,
          citizenUser,
          savedCount: savedSchemes.length,
        }}
      />

      {/* Footer */}
      <Footer language={language} onNavigate={navigateToTab} />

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
