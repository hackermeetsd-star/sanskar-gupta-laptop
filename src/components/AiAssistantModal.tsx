import React, { useState, useEffect, useRef } from 'react';
import { X, Sparkles, Send, Bot, User, RotateCcw, Languages, RefreshCw, Compass } from 'lucide-react';
import { LiveTranslatorPanel } from './LiveTranslatorPanel';
import { useSchemeTranslation } from '../context/SchemeTranslationContext';
import { LANGUAGES } from '../i18n';
import { Scheme, UserProfile } from '../types';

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
  savedCount?: number;
}

interface AiAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: string;
  aiContext?: AiAssistantContextPayload;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  isError?: boolean;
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

export const AiAssistantModal: React.FC<AiAssistantModalProps> = ({
  isOpen,
  onClose,
  language,
  aiContext,
}) => {
  const { st, getTranslatedScheme, tDynamic } = useSchemeTranslation();
  const buildWelcomeText = () => `${st('aiWelcomePrefix')} ${st('aiWelcomeSuffix')}`;

  const [activeMode, setActiveMode] = useState<'chat' | 'translate'>('chat');
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: buildWelcomeText(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const activeLanguageName = LANGUAGES.find(l => l.code === language)?.name || language;

  // Keep initial greeting synced with active UI language / translations before first user turn
  useEffect(() => {
    setMessages(prev => {
      if (prev.length === 1 && prev[0].role === 'assistant' && !prev[0].isError) {
        return [{ role: 'assistant', content: `${st('aiWelcomePrefix')} ${st('aiWelcomeSuffix')}` }];
      }
      return prev;
    });
  }, [language, st]);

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

  useEffect(() => {
    if (!isOpen && abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setLoading(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleResetChat = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setLoading(false);
    setLastFailedPrompt(null);
    setMessages([{ role: 'assistant', content: buildWelcomeText() }]);
  };

  const buildStructuredContext = () => ({
    activeTab: aiContext?.activeTab || 'home',
    activeSchemeId: aiContext?.activeScheme?.id,
    activeSchemeTitle: aiContext?.activeScheme?.title,
    activeDocumentId: aiContext?.activeDocument?.id,
    activeDocumentName: aiContext?.activeDocument?.name,
    selectedState: aiContext?.activeDocument?.state || aiContext?.userProfile?.state,
    selectedDistrict: aiContext?.activeDocument?.district || aiContext?.userProfile?.district,
    userProfile: aiContext?.userProfile || undefined,
    savedCount: aiContext?.savedCount ?? 0,
    languageName: activeLanguageName,
  });

  const sendMessage = async (text: string, isRetry = false) => {
    const userMsg = text.trim();
    if (!userMsg || loading) return;

    setLastFailedPrompt(null);
    if (!isRetry) {
      setInput('');
    }

    const historySnapshot = messages
      .filter((m, idx) => !(idx === 0 && m.role === 'assistant') && !m.isError)
      .slice(-8)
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
        setMessages(prev => [...prev, { role: 'assistant', content: data.text }]);
        return;
      }

      // Stream SSE chunks into assistant message bubble
      let accumulated = '';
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

          let parsed: { chunk?: string; error?: string; done?: boolean };
          try {
            parsed = JSON.parse(payloadStr);
          } catch {
            continue;
          }

          if (parsed.error) {
            streamError = parsed.error;
            break;
          }

          if (parsed.chunk) {
            accumulated += parsed.chunk;
            if (!addedPlaceholder) {
              addedPlaceholder = true;
              setMessages(prev => [...prev, { role: 'assistant', content: accumulated }]);
            } else {
              setMessages(prev => {
                const updated = [...prev];
                updated[updated.length - 1] = { role: 'assistant', content: accumulated };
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

      // Automatic non-stream JSON fallback if SSE completed without emitting chunks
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
        setMessages(prev => [...prev, { role: 'assistant', content: fallbackData.text }]);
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
      setLoading(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendMessage(input);
  };

  const translatedScheme = aiContext?.activeScheme ? getTranslatedScheme(aiContext.activeScheme) : null;
  const translatedDocName = aiContext?.activeDocument ? tDynamic(aiContext.activeDocument.name) : null;

  const quickPrompts: string[] = [];
  if (translatedScheme) {
    quickPrompts.push(`${translatedScheme.title}: ${st('aiSchemeQuick1')}`);
    quickPrompts.push(`${translatedScheme.title}: ${st('aiSchemeQuick2')}`);
  }
  if (translatedDocName) {
    quickPrompts.push(`${translatedDocName}: ${st('aiDocQuick1')}`);
    quickPrompts.push(`${translatedDocName}: ${st('aiDocQuick2')}`);
  }
  if (quickPrompts.length === 0) {
    quickPrompts.push(st('aiQuick1'), st('aiQuick2'), st('aiQuick3'), st('aiQuick4'));
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-modal-title"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        className="bg-[#111111] rounded-3xl max-w-2xl w-full h-[680px] max-h-[90vh] flex flex-col shadow-2xl border border-[#D4AF37]/40 overflow-hidden focus:outline-none"
        tabIndex={-1}
      >
        {/* Header */}
        <div className="bg-[#171717] border-b border-[#D4AF37]/30 px-5 py-4 text-white flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#111111] border border-[#D4AF37]/50 flex items-center justify-center text-[#D4AF37]" aria-hidden="true">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 id="ai-modal-title" className="text-base font-bold text-white">
                  {st('aiTitle')}
                </h3>
                <p className="text-xs text-[#B8B8B8]">
                  {st('aiSubtitle')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {activeMode === 'chat' && messages.length > 1 && (
                <button
                  type="button"
                  onClick={handleResetChat}
                  aria-label={st('aiNewChat')}
                  title={st('aiNewChat')}
                  className="p-2 bg-[#111111] border border-[#D4AF37]/30 hover:border-[#F5D76E] text-[#B8B8B8] hover:text-white rounded-xl transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={onClose}
                aria-label={st('aiClose')}
                className="p-2 bg-[#111111] border border-[#D4AF37]/30 hover:border-[#F5D76E] text-white rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-2 bg-[#080808] p-1 rounded-xl border border-[#D4AF37]/20">
            <button
              type="button"
              onClick={() => setActiveMode('chat')}
              className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                activeMode === 'chat'
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] shadow-sm'
                  : 'text-[#B8B8B8] hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{st('aiTitle')}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveMode('translate')}
              className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                activeMode === 'translate'
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] shadow-sm'
                  : 'text-[#B8B8B8] hover:text-white'
              }`}
            >
              <Languages className="w-3.5 h-3.5" />
              <span>{st('aiVoiceBtn')}</span>
            </button>
          </div>

          {/* Active Context Indicator */}
          {activeMode === 'chat' && (translatedScheme || translatedDocName) && (
            <div className="flex flex-wrap items-center gap-2 text-[11px] bg-[#111111] border border-[#D4AF37]/25 px-3 py-1.5 rounded-xl text-[#F5D76E]">
              <Compass className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
              {translatedScheme && (
                <span className="truncate">
                  <strong className="text-[#D4AF37]">{st('aiContextViewingScheme')}</strong> {translatedScheme.title}
                </span>
              )}
              {translatedDocName && (
                <span className="truncate">
                  <strong className="text-[#D4AF37]">{st('aiContextViewingDoc')}</strong> {translatedDocName}
                </span>
              )}
            </div>
          )}
        </div>

        {activeMode === 'translate' ? (
          <LiveTranslatorPanel language={language} />
        ) : (
          <>
            {/* Message Stream */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#080808]" role="log" aria-live="polite">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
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
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#171717] text-white border border-[#D4AF37]/35 rounded-tr-none whitespace-pre-line'
                        : msg.isError
                          ? 'bg-red-950/40 text-red-200 border border-red-500/40 rounded-tl-none'
                          : 'bg-[#111111] text-[#D8D8D8] border border-[#D4AF37]/20 rounded-tl-none'
                    }`}
                  >
                    {msg.role === 'assistant' && !msg.isError ? (
                      <FormattedMessageContent content={msg.content} />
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
                  <div className="bg-[#171717] px-4 py-3 rounded-2xl border border-[#D4AF37]/25 text-xs text-[#B8B8B8]">
                    {st('aiThinking')}
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <form onSubmit={handleSend} className="p-4 bg-[#171717] border-t border-[#D4AF37]/25 space-y-2">
              <div className="flex items-center gap-3">
                <label htmlFor="ai-input" className="sr-only">
                  {st('aiTitle')}
                </label>
                <input
                  id="ai-input"
                  type="text"
                  placeholder={st('aiPlaceholder')}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  className="flex-1 px-4 py-3 rounded-xl bg-[#111111] border border-[#D4AF37]/30 focus:ring-2 focus:ring-[#D4AF37] text-white placeholder-[#B8B8B8]/70 text-sm font-medium outline-none"
                />
                <button
                  type="submit"
                  aria-label={st('aiSend')}
                  disabled={loading || !input.trim()}
                  className="p-3 bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] hover:brightness-110 disabled:opacity-50 text-[#080808] rounded-xl shadow-md transition-all"
                >
                  <Send className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
              <p className="text-[11px] text-[#888888] px-1">
                {st('aiSafetyFooter')}
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
