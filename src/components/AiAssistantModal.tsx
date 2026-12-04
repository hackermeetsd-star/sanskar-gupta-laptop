import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Sparkles,
  Send,
  Bot,
  User,
  Languages,
  RefreshCw,
  Compass,
  Copy,
  Check,
  Mic,
  MicOff,
  Volume2,
  Square,
  History,
  Trash2,
  MessageSquarePlus,
  Radio,
  ShieldAlert,
  ArrowRight,
  Compass as ExploreIcon,
  MapPin,
  LocateFixed,
  Building2,
  Calendar,
  Loader2,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { LiveTranslatorPanel } from './LiveTranslatorPanel';
import { LiveAssistantPanel } from './LiveAssistantPanel';
import { GovernmentOfficeFinder } from './GovernmentOfficeFinder';
import { useSchemeTranslation } from '../context/SchemeTranslationContext';
import { LANGUAGES } from '../i18n';
import {
  Scheme,
  UserProfile,
  AiUiAction,
  SelectedOffice,
  UserLocationContext,
  CitizenUser,
} from '../types';

export interface AiAssistantContextPayload {
  activeTab?: string;
  activeScheme?: Scheme | null;
  activeDocument?: {
    id: string;
    name: string;
    category?: string;
    state?: string;
    district?: string;
  } | null;
  userProfile?: UserProfile | null;
  selectedOffice?: SelectedOffice | null;
  userLocation?: UserLocationContext | null;
  citizenUser?: CitizenUser | null;
  savedCount?: number;
}

interface AiAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: string;
  setLanguage?: (lang: string) => void;
  onAppAction?: (action: AiUiAction) => void;
  onSelectOffice?: (office: SelectedOffice) => void;
  onBookAppointmentForOffice?: (office: SelectedOffice) => void;
  onLocationUpdate?: (loc: UserLocationContext) => void;
  onToolsExecuted?: (toolsUsed: string[]) => void;
  aiContext?: AiAssistantContextPayload;
}

interface ResolvedSessionContext {
  schemeId?: string;
  schemeTitle?: string;
  department?: string;
  documentId?: string;
  documentName?: string;
  state?: string;
  district?: string;
  city?: string;
  pinCode?: string;
  lat?: number;
  lng?: number;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  isError?: boolean;
  actions?: AiUiAction[];
}

interface SavedConversation {
  id: string;
  title: string;
  updatedAt: string;
  messages: Message[];
}

const HISTORY_STORAGE_KEY = 'schemesetu_ai_conversations_v1';

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  const tokenRegex = /(\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s)]+)|\*\*([^*]+)\*\*|`([^`]+)`)/g;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    if (match[2] && match[3]) {
      nodes.push(
        <a
          key={`lnk-${keyIdx++}`}
          href={match[3]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#F5D76E] underline hover:text-white font-semibold break-all"
        >
          {match[2]}
        </a>
      );
    } else if (match[4]) {
      const cleanUrl = match[4].replace(/[.,;!?]+$/, '');
      const trailing = match[4].slice(cleanUrl.length);
      nodes.push(
        <React.Fragment key={`url-${keyIdx++}`}>
          <a
            href={cleanUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#F5D76E] underline hover:text-white font-semibold break-all"
          >
            {cleanUrl}
          </a>
          {trailing}
        </React.Fragment>
      );
    } else if (match[5]) {
      nodes.push(
        <strong key={`bld-${keyIdx++}`} className="text-white font-bold">
          {match[5]}
        </strong>
      );
    } else if (match[6]) {
      nodes.push(
        <code key={`cod-${keyIdx++}`} className="px-1.5 py-0.5 rounded bg-[#1c1c1c] text-[#F5D76E] text-xs font-mono">
          {match[6]}
        </code>
      );
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes.length > 0 ? nodes : [text];
}

function FormattedMessageContent({ content }: { content: string }) {
  const lines = content.split('\n');
  return (
    <div className="space-y-1.5">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) {
          return <div key={idx} className="h-1" />;
        }
        if (/^#{1,4}\s+/.test(line)) {
          const headingText = line.replace(/^#{1,4}\s+/, '');
          return (
            <div key={idx} className="text-sm font-bold text-[#F5D76E] pt-1">
              {renderInlineFormatting(headingText)}
            </div>
          );
        }
        if (/^[-*•]\s+/.test(line)) {
          const itemText = line.replace(/^[-*•]\s+/, '');
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="text-[#D4AF37] font-bold mt-0.5">•</span>
              <span className="flex-1">{renderInlineFormatting(itemText)}</span>
            </div>
          );
        }
        if (/^\d+\.\s+/.test(line)) {
          const numMatch = line.match(/^(\d+\.)\s+(.*)$/);
          if (numMatch) {
            return (
              <div key={idx} className="flex items-start gap-2 pl-1">
                <span className="text-[#F5D76E] font-bold shrink-0">{numMatch[1]}</span>
                <span className="flex-1">{renderInlineFormatting(numMatch[2])}</span>
              </div>
            );
          }
        }
        return <p key={idx}>{renderInlineFormatting(line)}</p>;
      })}
    </div>
  );
}

interface InlineOfficeMapCardProps {
  action: AiUiAction;
  language: string;
  userLocation?: UserLocationContext | null;
  selectedOffice?: SelectedOffice | null;
  onSelectOffice?: (office: SelectedOffice) => void;
  onBookAppointmentForOffice?: (office: SelectedOffice) => void;
  onLocationUpdate?: (loc: UserLocationContext) => void;
}

const InlineOfficeMapCard: React.FC<InlineOfficeMapCardProps> = ({
  action,
  language,
  userLocation,
  selectedOffice,
  onSelectOffice,
  onBookAppointmentForOffice,
  onLocationUpdate,
}) => {
  const [locQuery, setLocQuery] = useState(action.pinCode || action.city || '');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [locError, setLocError] = useState('');
  const [manualOverrideOpen, setManualOverrideOpen] = useState(false);

  const effectiveCoords =
    action.lat !== undefined && action.lng !== undefined
      ? { lat: action.lat, lng: action.lng }
      : userLocation?.lat !== undefined && userLocation?.lng !== undefined
      ? { lat: userLocation.lat, lng: userLocation.lng }
      : null;

  const effectivePin = action.pinCode || userLocation?.pinCode;
  const effectiveCity = action.city || userLocation?.city;
  const effectiveState =
    action.state && action.state !== 'All'
      ? action.state
      : userLocation?.state && userLocation.state !== 'All'
      ? userLocation.state
      : 'All';
  const effectiveDistrict = action.district || userLocation?.district || 'All Districts';

  const hasKnownLocation = Boolean(
    effectiveCoords || effectivePin || effectiveCity || (effectiveState && effectiveState !== 'All')
  );

  const shouldRenderMap = !action.needsLocation || hasKnownLocation || manualOverrideOpen;

  const handleRequestGps = () => {
    if (!navigator.geolocation) {
      setLocError('GPS is unavailable in this browser. Enter your city or 6-digit PIN below.');
      return;
    }
    setGpsLoading(true);
    setLocError('');
    navigator.geolocation.getCurrentPosition(
      pos => {
        setGpsLoading(false);
        onLocationUpdate?.({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          state: effectiveState !== 'All' ? effectiveState : undefined,
          source: 'gps',
          label: 'Current GPS Location',
        });
      },
      err => {
        setGpsLoading(false);
        setLocError(
          err.code === err.PERMISSION_DENIED
            ? 'Location permission denied. Enter your city or 6-digit PIN below.'
            : 'Unable to fetch GPS coordinates. Enter your city or 6-digit PIN below.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleInlineLocSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = locQuery.trim();
    if (!clean) return;
    setLocError('');

    if (/^\d{6}$/.test(clean)) {
      setGpsLoading(true);
      try {
        const res = await fetch(`/api/location/pin/${encodeURIComponent(clean)}`);
        const data = await res.json();
        if (res.ok && data?.state) {
          onLocationUpdate?.({
            pinCode: clean,
            state: data.state,
            district: data.district || 'All Districts',
            city: data.block || data.district,
            source: 'pin',
            label: `${clean} (${data.district || data.state})`,
          });
          setGpsLoading(false);
          return;
        }
      } catch {
        // fallback below
      }
      setGpsLoading(false);
      onLocationUpdate?.({
        pinCode: clean,
        source: 'pin',
        label: `PIN ${clean}`,
      });
      return;
    }

    onLocationUpdate?.({
      city: clean,
      source: 'manual',
      label: clean,
    });
  };

  const contextHeading = action.schemeTitle || action.documentName || 'Nearest Government Office';

  return (
    <div className="mt-3 rounded-2xl bg-[#0A0A0A] border border-[#D4AF37]/45 p-3.5 sm:p-4 space-y-3 shadow-lg">
      {/* Header Summary */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#F5D76E]">
            <Building2 className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>{action.officeTypeLabel || 'Government Office & Map Locator'}</span>
          </div>
          <h4 className="text-sm font-extrabold text-white mt-0.5">{contextHeading}</h4>
          {action.department && (
            <p className="text-[11px] text-[#B8B8B8]">
              Dept: <span className="text-[#F5D76E] font-semibold">{action.department}</span>
            </p>
          )}
        </div>
        {selectedOffice && onBookAppointmentForOffice && (
          <button
            type="button"
            onClick={() => onBookAppointmentForOffice(selectedOffice)}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] text-[11px] font-extrabold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Book Selected Office</span>
          </button>
        )}
      </div>

      {action.officialAuthorityNote && (
        <div className="flex items-start gap-2 text-[11px] text-[#CCCCCC] bg-[#141414] border border-[#D4AF37]/20 rounded-xl px-3 py-2">
          <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
          <span>{action.officialAuthorityNote}</span>
        </div>
      )}

      {action.officeServices && action.officeServices.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {action.officeServices.slice(0, 6).map((srv, i) => (
            <span
              key={i}
              className="px-2 py-0.5 rounded-lg bg-[#161616] border border-[#D4AF37]/25 text-[10px] font-semibold text-[#F5D76E]"
            >
              {srv}
            </span>
          ))}
        </div>
      )}

      {!shouldRenderMap ? (
        <div className="bg-[#141414] border border-[#D4AF37]/35 rounded-xl p-3.5 space-y-3">
          <div className="flex items-start gap-2 text-xs text-[#E5E5E5]">
            <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-white">Share your location to view the nearest offices on Google Maps</p>
              <p className="text-[11px] text-[#B8B8B8] mt-0.5">
                Allow GPS access or enter any city, district, or 6-digit Indian PIN code.
              </p>
            </div>
          </div>

          {locError && (
            <p className="text-[11px] text-amber-300 bg-amber-950/30 border border-amber-500/30 px-2.5 py-1.5 rounded-lg">
              {locError}
            </p>
          )}

          <form onSubmit={handleInlineLocSubmit} className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRequestGps}
              disabled={gpsLoading}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {gpsLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <LocateFixed className="w-3.5 h-3.5" />}
              <span>Use Current GPS</span>
            </button>

            <input
              type="text"
              value={locQuery}
              onChange={e => setLocQuery(e.target.value)}
              placeholder="City or 6-digit PIN (e.g. 492001)"
              className="flex-1 min-w-[170px] px-3 py-2 rounded-xl bg-[#0B0B0B] border border-[#D4AF37]/30 text-white text-xs focus:outline-none focus:border-[#F5D76E]"
            />

            <button
              type="submit"
              disabled={!locQuery.trim() || gpsLoading}
              className="px-3.5 py-2 rounded-xl bg-[#1D1D1D] hover:bg-[#262626] border border-[#D4AF37]/40 text-[#F5D76E] text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              Locate
            </button>

            <button
              type="button"
              onClick={() => setManualOverrideOpen(true)}
              className="text-[11px] text-[#B8B8B8] hover:text-[#F5D76E] underline ml-1 cursor-pointer"
            >
              Open manual selector
            </button>
          </form>
        </div>
      ) : (
        <>
          {selectedOffice && (
            <div className="bg-[#181307] border border-[#D4AF37]/40 rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-1.5 min-w-0 text-[#F5D76E]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                <span className="truncate font-semibold">Selected: {selectedOffice.name}</span>
              </div>
              {onBookAppointmentForOffice && (
                <button
                  type="button"
                  onClick={() => onBookAppointmentForOffice(selectedOffice)}
                  className="text-[#F5D76E] hover:text-white font-extrabold underline shrink-0 cursor-pointer"
                >
                  Schedule Visit →
                </button>
              )}
            </div>
          )}

          <GovernmentOfficeFinder
            compact
            contextTitle={contextHeading}
            schemeId={action.schemeId}
            schemeTitle={action.schemeTitle}
            documentId={action.documentId}
            documentName={action.documentName}
            departmentName={action.department || 'Government Service Department'}
            officeTypeLabel={action.officeTypeLabel}
            officeSearchQuery={action.officeSearchQuery}
            officeServices={action.officeServices}
            selectedState={effectiveState !== 'All' ? effectiveState : 'Chhattisgarh'}
            selectedDistrict={effectiveDistrict}
            initialCity={effectiveCity}
            initialPin={effectivePin}
            initialCoords={effectiveCoords}
            autoSearchOnMount={hasKnownLocation}
            selectedOfficeId={selectedOffice?.id || null}
            onSelectOffice={onSelectOffice}
            onBookAppointment={onBookAppointmentForOffice}
            onLocationResolved={onLocationUpdate}
            language={language}
          />
        </>
      )}
    </div>
  );
};

export const AiAssistantModal: React.FC<AiAssistantModalProps> = ({
  isOpen,
  onClose,
  language,
  setLanguage,
  onAppAction,
  onSelectOffice,
  onBookAppointmentForOffice,
  onLocationUpdate,
  onToolsExecuted,
  aiContext,
}) => {
  const { st, getTranslatedScheme, tDynamic } = useSchemeTranslation();

  const buildWelcomeText = () => {
    if (language === 'en') {
      return `${st('aiWelcomePrefix')} ${st('aiWelcomeSuffix')}`;
    }
    return `${st('aiWelcomePrefix')} ${st('aiWelcomeSuffix')}`;
  };

  const [resolvedSessionCtx, setResolvedSessionCtx] = useState<ResolvedSessionContext>({});

  const [activeMode, setActiveMode] = useState<'chat' | 'live' | 'translate'>('chat');
  const [conversations, setConversations] = useState<SavedConversation[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.slice(0, 15);
      }
    } catch {
      // Ignore storage error
    }
    return [];
  });
  const [activeConvId, setActiveConvId] = useState<string>(() => `conv_${Date.now()}`);
  const [showHistory, setShowHistory] = useState(false);

  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: buildWelcomeText(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  // Voice Input (STT) State
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const micStreamRef = useRef<MediaStream | null>(null);

  // Text-to-Speech (TTS) State
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const [ttsLoadingIdx, setTtsLoadingIdx] = useState<number | null>(null);
  const ttsAudioRef = useRef<HTMLAudioElement | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const isSubmittingRef = useRef<boolean>(false);

  const activeLanguageName = LANGUAGES.find(l => l.code === language)?.name || language;

  // Keep initial greeting synced with active UI language before first user turn
  useEffect(() => {
    setMessages(prev => {
      if (prev.length === 1 && prev[0].role === 'assistant' && !prev[0].isError) {
        return [{ role: 'assistant', content: `${st('aiWelcomePrefix')} ${st('aiWelcomeSuffix')}` }];
      }
      return prev;
    });
  }, [language, st]);

  // Persist conversations that have user turns into localStorage
  useEffect(() => {
    const userMessages = messages.filter(m => m.role === 'user');
    if (userMessages.length === 0) return;
    const firstUserText = userMessages[0].content.slice(0, 60);
    const updatedConv: SavedConversation = {
      id: activeConvId,
      title: firstUserText + (userMessages[0].content.length > 60 ? '...' : ''),
      updatedAt: new Date().toISOString(),
      messages: messages.slice(-30),
    };
    setConversations(prev => {
      const next = [updatedConv, ...prev.filter(c => c.id !== activeConvId)].slice(0, 15);
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota error
      }
      return next;
    });
  }, [messages, activeConvId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const stopTtsPlayback = () => {
    if (ttsAudioRef.current) {
      ttsAudioRef.current.pause();
      ttsAudioRef.current.currentTime = 0;
      ttsAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingIdx(null);
    setTtsLoadingIdx(null);
  };

  const stopMicRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore
      }
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(t => t.stop());
      micStreamRef.current = null;
    }
    setIsRecording(false);
  };

  useEffect(() => {
    if (!isOpen) {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      isSubmittingRef.current = false;
      setLoading(false);
      stopTtsPlayback();
      stopMicRecording();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleNewConversation = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    stopTtsPlayback();
    isSubmittingRef.current = false;
    setLoading(false);
    setLastFailedPrompt(null);
    setShowHistory(false);
    setResolvedSessionCtx({});
    setActiveConvId(`conv_${Date.now()}`);
    setMessages([{ role: 'assistant', content: buildWelcomeText() }]);
  };

  const handleClearCurrentChat = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    stopTtsPlayback();
    isSubmittingRef.current = false;
    setLoading(false);
    setLastFailedPrompt(null);
    setResolvedSessionCtx({});
    setConversations(prev => {
      const next = prev.filter(c => c.id !== activeConvId);
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
    setActiveConvId(`conv_${Date.now()}`);
    setMessages([{ role: 'assistant', content: buildWelcomeText() }]);
  };

  const handleLoadConversation = (conv: SavedConversation) => {
    stopTtsPlayback();
    setActiveConvId(conv.id);
    setMessages(conv.messages.length ? conv.messages : [{ role: 'assistant', content: buildWelcomeText() }]);
    setShowHistory(false);
    setActiveMode('chat');
  };

  const handleDeleteSavedConversation = (convId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setConversations(prev => {
      const next = prev.filter(c => c.id !== convId);
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const buildStructuredContext = () => ({
    activeTab: aiContext?.activeTab || 'home',
    activeSchemeId: aiContext?.activeScheme?.id || resolvedSessionCtx.schemeId,
    activeSchemeTitle: aiContext?.activeScheme?.title || resolvedSessionCtx.schemeTitle,
    activeDocumentId: aiContext?.activeDocument?.id || resolvedSessionCtx.documentId,
    activeDocumentName: aiContext?.activeDocument?.name || resolvedSessionCtx.documentName,
    selectedState:
      aiContext?.activeDocument?.state ||
      aiContext?.userLocation?.state ||
      aiContext?.userProfile?.state ||
      aiContext?.citizenUser?.state ||
      resolvedSessionCtx.state,
    selectedDistrict:
      aiContext?.activeDocument?.district ||
      aiContext?.userLocation?.district ||
      aiContext?.userProfile?.district ||
      aiContext?.citizenUser?.district ||
      resolvedSessionCtx.district,
    userLocation: aiContext?.userLocation || undefined,
    selectedOffice: aiContext?.selectedOffice || undefined,
    citizenUser: aiContext?.citizenUser || undefined,
    userProfile: aiContext?.userProfile || undefined,
    savedCount: aiContext?.savedCount ?? 0,
    languageName: activeLanguageName,
  });

  const sendMessage = async (text: string, isRetry = false) => {
    const userMsg = text.trim();
    if (!userMsg || loading || isSubmittingRef.current) return;

    isSubmittingRef.current = true;
    setVoiceError(null);
    setLastFailedPrompt(null);
    if (!isRetry) {
      setInput('');
    }

    const historySnapshot = messages
      .filter((m, idx) => !(idx === 0 && m.role === 'assistant') && !m.isError)
      .slice(-10)
      .map(m => ({ role: m.role, content: m.content }));

    setMessages(prev => {
      const base = isRetry && prev[prev.length - 1]?.isError ? prev.slice(0, -1) : prev;
      return isRetry ? base : [...base, { role: 'user', content: userMsg }];
    });
    setLoading(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;
    const contextPayload = buildStructuredContext();

    try {
      const res = await fetch('/api/ai/assistant/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: userMsg,
          language,
          context: contextPayload,
          history: historySnapshot,
        }),
        signal: controller.signal,
      });

      const contentType = res.headers.get('content-type') || '';

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `AI request failed (${res.status})`);
      }

      if (!contentType.includes('text/event-stream') || !res.body) {
        const data = await res.json().catch(() => ({}));
        if (!data.text) {
          throw new Error(data.error || 'AI returned an empty response.');
        }
        if (data.resolvedContext) {
          setResolvedSessionCtx(prev => ({ ...prev, ...data.resolvedContext }));
        }
        if (Array.isArray(data.toolsUsed) && data.toolsUsed.length > 0) {
          onToolsExecuted?.(data.toolsUsed);
        }
        const actions = Array.isArray(data.actions) ? (data.actions as AiUiAction[]) : undefined;
        setMessages(prev => [...prev, { role: 'assistant', content: data.text, actions }]);
        return;
      }

      let accumulated = '';
      let streamActions: AiUiAction[] | undefined;
      let addedPlaceholder = false;
      let streamError: string | null = null;
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const evt of events) {
          const dataLine = evt
            .split('\n')
            .find(line => line.startsWith('data: '));
          if (!dataLine) continue;

          const payloadStr = dataLine.slice(6).trim();
          if (!payloadStr) continue;

          let parsed: {
            chunk?: string;
            actions?: AiUiAction[];
            toolsUsed?: string[];
            resolvedContext?: ResolvedSessionContext;
            error?: string;
            done?: boolean;
          };
          try {
            parsed = JSON.parse(payloadStr);
          } catch {
            continue;
          }

          if (parsed.error) {
            streamError = parsed.error;
            break;
          }

          if (parsed.resolvedContext) {
            setResolvedSessionCtx(prev => ({ ...prev, ...parsed.resolvedContext }));
            if (
              parsed.resolvedContext.state ||
              parsed.resolvedContext.city ||
              parsed.resolvedContext.pinCode ||
              parsed.resolvedContext.lat !== undefined
            ) {
              if (!aiContext?.userLocation?.lat && !aiContext?.userLocation?.pinCode) {
                onLocationUpdate?.({
                  state: parsed.resolvedContext.state,
                  district: parsed.resolvedContext.district,
                  city: parsed.resolvedContext.city,
                  pinCode: parsed.resolvedContext.pinCode,
                  lat: parsed.resolvedContext.lat,
                  lng: parsed.resolvedContext.lng,
                  source: parsed.resolvedContext.pinCode ? 'pin' : 'manual',
                });
              }
            }
          }

          if (Array.isArray(parsed.toolsUsed) && parsed.toolsUsed.length > 0) {
            onToolsExecuted?.(parsed.toolsUsed);
          }

          if (Array.isArray(parsed.actions) && parsed.actions.length > 0) {
            streamActions = parsed.actions;
            if (addedPlaceholder) {
              setMessages(prev => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                  ...updated[updated.length - 1],
                  actions: streamActions,
                };
                return updated;
              });
            }
          }

          if (parsed.chunk) {
            accumulated += parsed.chunk;
            if (!addedPlaceholder) {
              addedPlaceholder = true;
              setMessages(prev => [...prev, { role: 'assistant', content: accumulated, actions: streamActions }]);
            } else {
              setMessages(prev => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                  role: 'assistant',
                  content: accumulated,
                  actions: streamActions,
                };
                return updated;
              });
            }
          }
        }
        if (streamError) break;
      }

      if (streamError) {
        throw new Error(streamError);
      }

      if (!accumulated.trim()) {
        const fallbackRes = await fetch('/api/ai/assistant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: userMsg,
            language,
            context: contextPayload,
            history: historySnapshot,
          }),
          signal: controller.signal,
        });
        const fallbackData = await fallbackRes.json().catch(() => ({}));
        if (!fallbackRes.ok || !fallbackData.text) {
          throw new Error(fallbackData.error || 'AI returned an empty response. Please rephrase your question.');
        }
        if (fallbackData.resolvedContext) {
          setResolvedSessionCtx(prev => ({ ...prev, ...fallbackData.resolvedContext }));
        }
        if (Array.isArray(fallbackData.toolsUsed) && fallbackData.toolsUsed.length > 0) {
          onToolsExecuted?.(fallbackData.toolsUsed);
        }
        const actions = Array.isArray(fallbackData.actions) ? (fallbackData.actions as AiUiAction[]) : undefined;
        setMessages(prev => [...prev, { role: 'assistant', content: fallbackData.text, actions }]);
      }
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
      const errMsg = err?.message || 'Unable to connect to the AI assistant. Please click Retry.';
      setLastFailedPrompt(userMsg);
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last?.role === 'assistant' && last.content === '') {
          return [...prev.slice(0, -1), { role: 'assistant', content: errMsg, isError: true }];
        }
        return [...prev, { role: 'assistant', content: errMsg, isError: true }];
      });
    } finally {
      abortControllerRef.current = null;
      isSubmittingRef.current = false;
      setLoading(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendMessage(input);
  };

  const handleVoiceInputToggle = async () => {
    setVoiceError(null);
    if (isRecording) {
      stopMicRecording();
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setVoiceError('Microphone voice recording is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      audioChunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        const recordedBlob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (micStreamRef.current) {
          micStreamRef.current.getTracks().forEach(t => t.stop());
          micStreamRef.current = null;
        }
        if (recordedBlob.size < 400) return;

        setIsTranscribing(true);
        try {
          const audioBase64 = await blobToBase64(recordedBlob);
          const resp = await fetch('/api/ai/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64,
              mimeType: recordedBlob.type || 'audio/webm',
              languageName: activeLanguageName,
            }),
          });
          const data = await resp.json().catch(() => ({}));
          if (!resp.ok || !data.text) {
            throw new Error(data.error || 'Could not transcribe voice input.');
          }
          setInput(prev => (prev.trim() ? `${prev.trim()} ${data.text}` : data.text));
        } catch (err: any) {
          setVoiceError(err?.message || 'Voice transcription failed.');
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start();
      setIsRecording(true);
    } catch (err: any) {
      setVoiceError(
        err?.name === 'NotAllowedError'
          ? 'Microphone permission denied. Enable mic access in browser settings.'
          : (err?.message || 'Unable to access microphone.')
      );
      setIsRecording(false);
    }
  };

  const handleSpeakResponse = async (msgContent: string, idx: number) => {
    if (speakingIdx === idx || ttsLoadingIdx === idx) {
      stopTtsPlayback();
      return;
    }

    stopTtsPlayback();
    setTtsLoadingIdx(idx);

    try {
      const resp = await fetch('/api/ai/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: msgContent, languageName: activeLanguageName }),
      });
      const data = await resp.json().catch(() => ({}));
      if (resp.ok && data.audioBase64) {
        const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
        ttsAudioRef.current = audio;
        setTtsLoadingIdx(null);
        setSpeakingIdx(idx);
        audio.onended = () => {
          setSpeakingIdx(null);
          ttsAudioRef.current = null;
        };
        audio.onerror = () => {
          setSpeakingIdx(null);
          ttsAudioRef.current = null;
        };
        await audio.play();
        return;
      }
      throw new Error(data.error || 'TTS fallback');
    } catch {
      // Fallback to native Web Speech Synthesis when Gemini TTS is unavailable
      setTtsLoadingIdx(null);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const plain = msgContent
          .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
          .replace(/https?:\/\/[^\s)]+/g, '')
          .replace(/[*_`#>]/g, ' ')
          .trim();
        const utter = new SpeechSynthesisUtterance(plain);
        utter.lang = language === 'cg' ? 'hi-IN' : language;
        utter.onend = () => setSpeakingIdx(null);
        utter.onerror = () => setSpeakingIdx(null);
        setSpeakingIdx(idx);
        window.speechSynthesis.speak(utter);
      }
    }
  };

  const translatedScheme = aiContext?.activeScheme ? getTranslatedScheme(aiContext.activeScheme) : null;
  const translatedDocName = aiContext?.activeDocument ? tDynamic(aiContext.activeDocument.name) : null;
  const displaySchemeTitle = translatedScheme?.title || resolvedSessionCtx.schemeTitle;
  const displayDocTitle = translatedDocName || resolvedSessionCtx.documentName;

  const quickPrompts: string[] = [];
  if (displaySchemeTitle) {
    quickPrompts.push(`${displaySchemeTitle}: ${st('aiSchemeQuick1')}`);
    quickPrompts.push(`Nearest government office & address for ${displaySchemeTitle}`);
  }
  if (displayDocTitle) {
    quickPrompts.push(`${displayDocTitle}: ${st('aiDocQuick1')}`);
    quickPrompts.push(`${displayDocTitle}: ${st('aiDocQuick2')}`);
  }
  if (aiContext?.activeTab && aiContext.activeTab !== 'home') {
    quickPrompts.push('How do I use this page in Scheme Setu?');
  }
  quickPrompts.push('Explore Scheme Setu: What portals and features are available?');
  if (!displaySchemeTitle && !displayDocTitle) {
    quickPrompts.push(st('aiQuick1'), st('aiQuick2'), st('aiQuick3'), st('aiQuick4'));
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-modal-title"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
    >
      <div
        className="bg-[#111111] rounded-2xl sm:rounded-3xl max-w-3xl w-full h-[92vh] sm:h-[710px] max-h-[94vh] flex flex-col shadow-2xl border border-[#D4AF37]/40 overflow-hidden focus:outline-none relative"
        tabIndex={-1}
      >
        {/* Header */}
        <div className="bg-[#171717] border-b border-[#D4AF37]/30 px-4 sm:px-5 py-3.5 text-white flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#1f1a0a] to-[#111111] border border-[#D4AF37]/60 flex items-center justify-center text-[#F5D76E] shrink-0 shadow-inner" aria-hidden="true">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 id="ai-modal-title" className="text-sm sm:text-base font-bold text-white truncate">
                  {st('aiTitle')}
                </h3>
                <p className="text-[11px] sm:text-xs text-[#B8B8B8] truncate">
                  {st('aiSubtitle')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {setLanguage && (
                <select
                  aria-label="Select AI Conversation Language"
                  value={language}
                  onChange={e => setLanguage(e.target.value)}
                  className="bg-[#111111] text-[#F5D76E] text-xs font-semibold px-2 py-1.5 rounded-xl border border-[#D4AF37]/35 focus:outline-none focus:ring-2 focus:ring-[#D4AF37] max-w-[105px] sm:max-w-[135px]"
                >
                  {LANGUAGES.map(l => (
                    <option key={l.code} value={l.code} className="bg-[#111111] text-white">
                      {l.name}
                    </option>
                  ))}
                </select>
              )}

              {activeMode === 'chat' && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowHistory(v => !v)}
                    aria-label="Conversation History"
                    title="Conversation History"
                    className={`p-2 border rounded-xl transition-colors ${
                      showHistory
                        ? 'bg-[#D4AF37]/20 border-[#F5D76E] text-[#F5D76E]'
                        : 'bg-[#111111] border-[#D4AF37]/30 hover:border-[#F5D76E] text-[#B8B8B8] hover:text-white'
                    }`}
                  >
                    <History className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNewConversation}
                    aria-label={st('aiNewChat')}
                    title={st('aiNewChat')}
                    className="p-2 bg-[#111111] border border-[#D4AF37]/30 hover:border-[#F5D76E] text-[#B8B8B8] hover:text-white rounded-xl transition-colors"
                  >
                    <MessageSquarePlus className="w-4 h-4" />
                  </button>
                  {messages.length > 1 && (
                    <button
                      type="button"
                      onClick={handleClearCurrentChat}
                      aria-label="Clear Chat"
                      title="Clear Chat"
                      className="p-2 bg-[#111111] border border-[#D4AF37]/30 hover:border-red-400 text-[#B8B8B8] hover:text-red-300 rounded-xl transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </>
              )}

              <button
                onClick={onClose}
                aria-label={st('aiClose')}
                className="p-2 bg-[#111111] border border-[#D4AF37]/30 hover:border-[#F5D76E] text-white rounded-xl transition-colors"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-3 gap-1.5 bg-[#080808] p-1 rounded-xl border border-[#D4AF37]/20">
            <button
              type="button"
              onClick={() => setActiveMode('chat')}
              className={`py-2 px-2 rounded-lg text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                activeMode === 'chat'
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] shadow-sm'
                  : 'text-[#B8B8B8] hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{st('aiTitle')}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                stopTtsPlayback();
                setActiveMode('live');
              }}
              className={`py-2 px-2 rounded-lg text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                activeMode === 'live'
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] shadow-sm'
                  : 'text-[#B8B8B8] hover:text-white'
              }`}
            >
              <Radio className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Live Voice AI</span>
            </button>
            <button
              type="button"
              onClick={() => {
                stopTtsPlayback();
                setActiveMode('translate');
              }}
              className={`py-2 px-2 rounded-lg text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                activeMode === 'translate'
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] shadow-sm'
                  : 'text-[#B8B8B8] hover:text-white'
              }`}
            >
              <Languages className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{st('aiVoiceBtn')}</span>
            </button>
          </div>

          {/* Active Context & Explore Scheme Setu Bar */}
          {activeMode === 'chat' && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] bg-[#111111] border border-[#D4AF37]/25 px-3 py-1.5 rounded-xl text-[#F5D76E]">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <Compass className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                {displaySchemeTitle && (
                  <span className="truncate">
                    <strong className="text-[#D4AF37]">{st('aiContextViewingScheme')}</strong> {displaySchemeTitle}
                  </span>
                )}
                {displayDocTitle && (
                  <span className="truncate">
                    <strong className="text-[#D4AF37]">{st('aiContextViewingDoc')}</strong> {displayDocTitle}
                  </span>
                )}
                {!displaySchemeTitle && !displayDocTitle && (
                  <span className="text-[#B8B8B8] truncate">
                    Page: <strong className="text-[#F5D76E] capitalize">{aiContext?.activeTab || 'home'}</strong>
                    {(aiContext?.savedCount ?? 0) > 0 ? ` · ${aiContext?.savedCount} saved` : ''}
                  </span>
                )}
                {(aiContext?.userLocation?.label || aiContext?.userLocation?.city || aiContext?.userLocation?.pinCode) && (
                  <span className="text-[10px] text-[#B8B8B8] border-l border-[#D4AF37]/25 pl-2 truncate">
                    Loc: <strong className="text-white">{aiContext.userLocation.label || aiContext.userLocation.city || aiContext.userLocation.pinCode}</strong>
                  </span>
                )}
                {aiContext?.selectedOffice && (
                  <span className="text-[10px] text-[#B8B8B8] border-l border-[#D4AF37]/25 pl-2 truncate">
                    Office: <strong className="text-[#F5D76E]">{aiContext.selectedOffice.name}</strong>
                  </span>
                )}
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setActiveMode('chat');
                  sendMessage('Explore Scheme Setu: List all portals, services, and features available inside this app.');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1c1910] hover:bg-[#D4AF37] text-[#F5D76E] hover:text-[#080808] border border-[#D4AF37]/40 font-bold transition-colors shrink-0 disabled:opacity-50"
              >
                <ExploreIcon className="w-3 h-3" />
                <span>Explore Scheme Setu</span>
              </button>
            </div>
          )}
        </div>

        {/* Conversation History Drawer */}
        {activeMode === 'chat' && showHistory && (
          <div className="bg-[#141414] border-b border-[#D4AF37]/30 px-4 py-3 max-h-56 overflow-y-auto space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-[#F5D76E]">
              <span>Saved Conversations ({conversations.length})</span>
              <button
                type="button"
                onClick={handleNewConversation}
                className="text-[11px] underline text-[#D4AF37] hover:text-white"
              >
                + {st('aiNewChat')}
              </button>
            </div>
            {conversations.length === 0 ? (
              <p className="text-xs text-[#B8B8B8]">No previous conversations yet. Start asking about schemes or documents.</p>
            ) : (
              <div className="space-y-1.5">
                {conversations.map(conv => (
                  <div
                    key={conv.id}
                    onClick={() => handleLoadConversation(conv)}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs cursor-pointer transition-colors ${
                      conv.id === activeConvId
                        ? 'bg-[#1d1a10] border-[#D4AF37] text-white'
                        : 'bg-[#101010] border-[#D4AF37]/20 text-[#D8D8D8] hover:border-[#D4AF37]/50'
                    }`}
                  >
                    <span className="truncate font-medium">{conv.title}</span>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteSavedConversation(conv.id, e)}
                      aria-label="Delete conversation"
                      className="text-[#888888] hover:text-red-400 shrink-0 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeMode === 'translate' ? (
          <LiveTranslatorPanel language={language} />
        ) : activeMode === 'live' ? (
          <LiveAssistantPanel language={language} />
        ) : (
          <>
            {/* Message Stream */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-[#080808]" role="log" aria-live="polite">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex items-start gap-2.5 sm:gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <div
                    aria-hidden="true"
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                      msg.role === 'user'
                        ? 'bg-[#171717] border-[#D4AF37]/50 text-[#F5D76E]'
                        : msg.isError
                          ? 'bg-red-950 border-red-500/60 text-red-300'
                          : 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] border-[#F5D76E] text-[#080808] font-bold'
                    }`}
                  >
                    {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>

                  <div
                    className={`max-w-[85%] sm:max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#171717] text-white border border-[#D4AF37]/35 rounded-tr-none whitespace-pre-line'
                        : msg.isError
                          ? 'bg-red-950/40 text-red-200 border border-red-500/40 rounded-tl-none'
                          : 'bg-[#111111] text-[#D8D8D8] border border-[#D4AF37]/20 rounded-tl-none'
                    }`}
                  >
                    {msg.role === 'assistant' && !msg.isError ? (
                      <>
                        <FormattedMessageContent content={msg.content} />
                        {msg.actions &&
                          msg.actions
                            .filter(a => a.type === 'show_inline_office_map')
                            .map((mapAction, mapIdx) => (
                              <InlineOfficeMapCard
                                key={`inline-map-${mapIdx}`}
                                action={mapAction}
                                language={language}
                                userLocation={aiContext?.userLocation}
                                selectedOffice={aiContext?.selectedOffice}
                                onSelectOffice={onSelectOffice}
                                onBookAppointmentForOffice={onBookAppointmentForOffice}
                                onLocationUpdate={onLocationUpdate}
                              />
                            ))}
                        {msg.actions &&
                          msg.actions.some(a => a.type !== 'show_inline_office_map') &&
                          onAppAction && (
                            <div className="mt-3 pt-2.5 border-t border-[#D4AF37]/20 flex flex-wrap gap-2">
                              {msg.actions
                                .filter(a => a.type !== 'show_inline_office_map')
                                .map((act, actIdx) => (
                                  <button
                                    key={actIdx}
                                    type="button"
                                    onClick={() => onAppAction(act)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#D4AF37]/20 to-[#F5D76E]/10 hover:from-[#D4AF37] hover:to-[#F5D76E] text-[#F5D76E] hover:text-[#080808] border border-[#D4AF37]/50 text-xs font-bold transition-all shadow-sm cursor-pointer"
                                  >
                                    <span>{act.label}</span>
                                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                                  </button>
                                ))}
                            </div>
                          )}
                        {msg.content && (
                          <div className="mt-2.5 pt-1.5 border-t border-[#D4AF37]/15 flex items-center justify-end gap-3">
                            <button
                              type="button"
                              onClick={() => handleSpeakResponse(msg.content, idx)}
                              className="inline-flex items-center gap-1 text-[11px] text-[#B8B8B8] hover:text-[#F5D76E] transition-colors"
                            >
                              {speakingIdx === idx ? (
                                <>
                                  <Square className="w-3 h-3 text-[#D4AF37]" />
                                  <span className="text-[#F5D76E]">Stop Audio</span>
                                </>
                              ) : ttsLoadingIdx === idx ? (
                                <>
                                  <Volume2 className="w-3 h-3 text-[#D4AF37] animate-pulse" />
                                  <span className="text-[#F5D76E]">Loading Audio...</span>
                                </>
                              ) : (
                                <>
                                  <Volume2 className="w-3 h-3" />
                                  <span>Listen</span>
                                </>
                              )}
                            </button>

                            {idx > 0 && (
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    await navigator.clipboard.writeText(msg.content);
                                    setCopiedIdx(idx);
                                    setTimeout(() => setCopiedIdx(prev => (prev === idx ? null : prev)), 2000);
                                  } catch {
                                    // Ignore clipboard permission errors
                                  }
                                }}
                                className="inline-flex items-center gap-1 text-[11px] text-[#B8B8B8] hover:text-[#F5D76E] transition-colors"
                              >
                                {copiedIdx === idx ? (
                                  <>
                                    <Check className="w-3 h-3 text-[#D4AF37]" />
                                    <span className="text-[#F5D76E]">{st('copied') || 'Copied'}</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3" />
                                    <span>{st('copy') || 'Copy'}</span>
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        )}
                      </>
                    ) : (
                      msg.content
                    )}
                    {msg.isError && lastFailedPrompt && idx === messages.length - 1 && (
                      <button
                        type="button"
                        onClick={() => sendMessage(lastFailedPrompt, true)}
                        className="mt-2.5 px-3 py-1.5 rounded-lg bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/40 text-xs font-bold text-[#F5D76E] inline-flex items-center gap-1.5"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>{st('aiRetry')}</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {messages.length === 1 && !loading && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {quickPrompts.map((qp, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => sendMessage(qp)}
                      className="text-xs font-semibold text-[#F5D76E] bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/30 px-3 py-1.5 rounded-xl text-left transition-colors"
                    >
                      {qp}
                    </button>
                  ))}
                </div>
              )}

              {loading && messages[messages.length - 1]?.role === 'user' && (
                <div className="flex items-center gap-3">
                  <div aria-hidden="true" className="w-8 h-8 rounded-full bg-[#D4AF37] text-[#080808] flex items-center justify-center">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="bg-[#171717] px-4 py-3 rounded-2xl border border-[#D4AF37]/25 text-xs text-[#F5D76E] flex items-center gap-2.5">
                    <span className="flex items-center gap-1" aria-hidden="true">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] animate-bounce" style={{ animationDelay: '300ms' }} />
                    </span>
                    <span>{st('aiThinking')}</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <form onSubmit={handleSend} className="p-3 sm:p-4 bg-[#171717] border-t border-[#D4AF37]/25 space-y-2">
              {voiceError && (
                <div className="text-[11px] text-red-300 bg-red-950/40 border border-red-500/30 px-3 py-1.5 rounded-lg">
                  {voiceError}
                </div>
              )}
              <div className="flex items-center gap-2 sm:gap-2.5">
                <button
                  type="button"
                  onClick={handleVoiceInputToggle}
                  disabled={loading || isTranscribing}
                  aria-label={isRecording ? 'Stop Voice Input' : 'Voice Input'}
                  title={isRecording ? 'Stop Recording' : 'Speak Question'}
                  className={`p-3 rounded-xl border transition-all shrink-0 ${
                    isRecording
                      ? 'bg-red-600/90 border-red-400 text-white animate-pulse'
                      : isTranscribing
                        ? 'bg-[#111111] border-[#D4AF37] text-[#F5D76E] animate-pulse'
                        : 'bg-[#111111] border-[#D4AF37]/30 hover:border-[#F5D76E] text-[#F5D76E]'
                  }`}
                >
                  {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>
                <label htmlFor="ai-input" className="sr-only">
                  {st('aiTitle')}
                </label>
                <input
                  id="ai-input"
                  type="text"
                  placeholder={isRecording ? 'Recording voice... Click mic to finish' : isTranscribing ? 'Transcribing voice...' : st('aiPlaceholder')}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  className="flex-1 min-w-0 px-3.5 sm:px-4 py-3 rounded-xl bg-[#111111] border border-[#D4AF37]/30 focus:ring-2 focus:ring-[#D4AF37] text-white placeholder-[#B8B8B8]/70 text-sm font-medium outline-none"
                />
                <button
                  type="submit"
                  aria-label={st('aiSend')}
                  disabled={loading || isRecording || isTranscribing || !input.trim()}
                  className="p-3 bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] hover:brightness-110 disabled:opacity-50 text-[#080808] rounded-xl shadow-md transition-all shrink-0"
                >
                  <Send className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
              <p className="text-[11px] text-[#B8B8B8]/80 px-1 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                <span>{st('aiSafetyFooter')}</span>
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
