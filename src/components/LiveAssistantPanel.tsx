import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Volume2, AlertCircle, Bot, Trash2, ShieldCheck } from 'lucide-react';
import { useSchemeTranslation } from '../context/SchemeTranslationContext';
import { LANGUAGES } from '../i18n';

interface LiveAssistantPanelProps {
  language: string;
}

interface VoiceTurn {
  id: string;
  userText: string;
  aiText: string;
}

function floatTo16BitPcmBase64(float32: Float32Array, sourceRate: number): string {
  const targetRate = 16000;
  let samples = float32;
  if (sourceRate !== targetRate && sourceRate > 0) {
    const ratio = sourceRate / targetRate;
    const newLength = Math.floor(float32.length / ratio);
    const resampled = new Float32Array(newLength);
    for (let i = 0; i < newLength; i++) {
      resampled[i] = float32[Math.floor(i * ratio)];
    }
    samples = resampled;
  }

  const buffer = new ArrayBuffer(samples.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(i * 2, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export const LiveAssistantPanel: React.FC<LiveAssistantPanelProps> = ({ language }) => {
  const { st } = useSchemeTranslation();
  const [status, setStatus] = useState<'idle' | 'connecting' | 'live' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [turns, setTurns] = useState<VoiceTurn[]>([]);
  const [liveUser, setLiveUser] = useState('');
  const [liveAi, setLiveAi] = useState('');
  const [micLevel, setMicLevel] = useState(0);

  const wsRef = useRef<WebSocket | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const isReadyRef = useRef<boolean>(false);
  const liveUserRef = useRef<string>('');
  const liveAiRef = useRef<string>('');
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const activeLanguageName = LANGUAGES.find(l => l.code === language)?.name || language;

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [turns, liveUser, liveAi]);

  const stopPlaybackQueue = () => {
    activeSourcesRef.current.forEach(src => {
      try {
        src.stop();
      } catch {
        // Ignore already stopped source
      }
    });
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  };

  const playPcm24kChunk = (base64: string) => {
    const ctx = outputCtxRef.current;
    if (!ctx) return;

    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const view = new DataView(bytes.buffer);
    const numSamples = Math.floor(bytes.byteLength / 2);
    if (numSamples === 0) return;

    const float32 = new Float32Array(numSamples);
    for (let i = 0; i < numSamples; i++) {
      float32[i] = view.getInt16(i * 2, true) / 32768;
    }

    const audioBuffer = ctx.createBuffer(1, numSamples, 24000);
    audioBuffer.getChannelData(0).set(float32);

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);

    const now = ctx.currentTime;
    const startTime = Math.max(now + 0.02, nextStartTimeRef.current);
    nextStartTimeRef.current = startTime + audioBuffer.duration;

    activeSourcesRef.current.add(source);
    source.onended = () => {
      activeSourcesRef.current.delete(source);
    };
    source.start(startTime);
  };

  const cleanupSession = () => {
    isReadyRef.current = false;
    stopPlaybackQueue();

    if (processorRef.current) {
      processorRef.current.onaudioprocess = null;
      try {
        processorRef.current.disconnect();
      } catch {
        // Ignore
      }
      processorRef.current = null;
    }

    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.disconnect();
      } catch {
        // Ignore
      }
      sourceNodeRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }

    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }

    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // Ignore
      }
      wsRef.current = null;
    }

    setMicLevel(0);
  };

  useEffect(() => {
    return () => {
      cleanupSession();
    };
  }, []);

  const startLiveConversation = async () => {
    cleanupSession();
    setErrorMsg('');
    setStatus('connecting');
    liveUserRef.current = '';
    liveAiRef.current = '';
    setLiveUser('');
    setLiveAi('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      streamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      await inputCtx.resume();
      await outputCtx.resume();
      inputCtxRef.current = inputCtx;
      outputCtxRef.current = outputCtx;

      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${wsProtocol}//${window.location.host}/api/live-assistant?lang=${encodeURIComponent(language)}&langName=${encodeURIComponent(activeLanguageName)}`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      const source = inputCtx.createMediaStreamSource(stream);
      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
      sourceNodeRef.current = source;
      processorRef.current = processor;

      const silentGain = inputCtx.createGain();
      silentGain.gain.value = 0;
      source.connect(processor);
      processor.connect(silentGain);
      silentGain.connect(inputCtx.destination);

      processor.onaudioprocess = (event) => {
        const channelData = event.inputBuffer.getChannelData(0);
        let sum = 0;
        for (let i = 0; i < channelData.length; i++) {
          sum += channelData[i] * channelData[i];
        }
        const rms = Math.sqrt(sum / channelData.length);
        setMicLevel(Math.min(100, Math.round(rms * 400)));

        if (!isReadyRef.current || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
          return;
        }
        const base64 = floatTo16BitPcmBase64(channelData, inputCtx.sampleRate);
        wsRef.current.send(JSON.stringify({ audio: base64 }));
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.error) {
            setErrorMsg(msg.error);
            setStatus('error');
            cleanupSession();
            return;
          }
          if (msg.ready) {
            isReadyRef.current = true;
            setStatus('live');
          }
          if (msg.inputTranscript) {
            liveUserRef.current += msg.inputTranscript;
            setLiveUser(liveUserRef.current);
          }
          if (msg.outputTranscript) {
            liveAiRef.current += msg.outputTranscript;
            setLiveAi(liveAiRef.current);
          }
          if (msg.audio) {
            playPcm24kChunk(msg.audio);
          }
          if (msg.interrupted) {
            stopPlaybackQueue();
          }
          if (msg.turnComplete) {
            const u = liveUserRef.current.trim();
            const a = liveAiRef.current.trim();
            if (u || a) {
              setTurns(prev => [
                ...prev,
                {
                  id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                  userText: u,
                  aiText: a,
                },
              ]);
            }
            liveUserRef.current = '';
            liveAiRef.current = '';
            setLiveUser('');
            setLiveAi('');
          }
        } catch {
          // Ignore malformed WS frames
        }
      };

      ws.onerror = () => {
        setErrorMsg('WebSocket error while connecting to Live Voice AI.');
        setStatus('error');
        cleanupSession();
      };

      ws.onclose = () => {
        if (isReadyRef.current) {
          setStatus('idle');
          cleanupSession();
        }
      };
    } catch (err: any) {
      const msg = err?.name === 'NotAllowedError'
        ? st('liveMicDenied')
        : (err?.message || st('liveMicDenied'));
      setErrorMsg(msg);
      setStatus('error');
      cleanupSession();
    }
  };

  const stopLiveConversation = () => {
    const u = liveUserRef.current.trim();
    const a = liveAiRef.current.trim();
    if (u || a) {
      setTurns(prev => [
        ...prev,
        {
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          userText: u,
          aiText: a,
        },
      ]);
    }
    liveUserRef.current = '';
    liveAiRef.current = '';
    setLiveUser('');
    setLiveAi('');
    cleanupSession();
    setStatus('idle');
  };

  return (
    <div className="flex-1 flex flex-col bg-[#080808] overflow-hidden">
      {/* Controls Bar */}
      <div className="px-5 py-3.5 bg-[#111111] border-b border-[#D4AF37]/20 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#171717] border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] shrink-0">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-[#F5D76E]">
              Live Voice AI ({activeLanguageName})
            </div>
            <div className="text-[11px] text-[#B8B8B8] flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-[#D4AF37]" />
              <span>Schemes & Documents Only</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {turns.length > 0 && (
            <button
              type="button"
              onClick={() => setTurns([])}
              className="px-3 py-2 rounded-xl bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/25 text-xs font-semibold text-[#B8B8B8] hover:text-white inline-flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{st('liveClearBtn')}</span>
            </button>
          )}

          {status === 'live' || status === 'connecting' ? (
            <button
              type="button"
              onClick={stopLiveConversation}
              className="px-4 py-2 rounded-xl bg-red-600/90 hover:bg-red-600 text-white text-xs font-bold inline-flex items-center gap-2 shadow-md transition-all"
            >
              <MicOff className="w-4 h-4" />
              <span>{status === 'connecting' ? st('liveConnecting') : 'End Live Talk'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={startLiveConversation}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] hover:brightness-110 text-[#080808] text-xs font-extrabold inline-flex items-center gap-2 shadow-md transition-all"
            >
              <Mic className="w-4 h-4" />
              <span>Start Voice Conversation</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Status & Mic Level Strip */}
      {(status === 'live' || status === 'connecting') && (
        <div className="px-5 py-2.5 bg-[#171717] border-b border-[#D4AF37]/15 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#F5D76E]">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>
              {status === 'connecting'
                ? 'Connecting to real-time voice AI...'
                : 'Listening live — ask about any Government Scheme or Document.'}
            </span>
          </div>
          <div className="flex items-center gap-2 w-28">
            <Volume2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
            <div className="flex-1 h-1.5 bg-[#080808] rounded-full overflow-hidden border border-[#D4AF37]/25">
              <div
                className="h-full bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] transition-all duration-75"
                style={{ width: `${micLevel}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="mx-5 mt-4 p-3.5 rounded-xl bg-red-950/50 border border-red-500/40 text-red-200 text-xs flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Conversation Transcript */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {turns.length === 0 && !liveUser && !liveAi && (
          <div className="h-full flex flex-col items-center justify-center text-center px-6 py-8">
            <div className="w-14 h-14 rounded-2xl bg-[#171717] border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] mb-4">
              <Mic className="w-7 h-7" />
            </div>
            <h4 className="text-base font-bold text-white">
              Real-Time Voice AI Conversation
            </h4>
            <p className="text-xs text-[#B8B8B8] max-w-md mt-2 leading-relaxed">
              Speak naturally in Hindi, English, or your regional language about any Indian Government Scheme or Document guide, and hear instant spoken guidance.
            </p>
          </div>
        )}

        {turns.map(turn => (
          <div key={turn.id} className="space-y-2">
            {turn.userText && (
              <div className="bg-[#171717] border border-[#D4AF37]/25 rounded-2xl rounded-tr-none px-4 py-3 text-sm text-white ml-8">
                <span className="block text-[10px] uppercase tracking-wider font-bold text-[#B8B8B8] mb-1">
                  You
                </span>
                {turn.userText}
              </div>
            )}
            {turn.aiText && (
              <div className="bg-[#111111] border border-[#D4AF37]/45 rounded-2xl rounded-tl-none px-4 py-3 text-sm text-[#F5D76E] mr-8">
                <span className="block text-[10px] uppercase tracking-wider font-bold text-[#D4AF37] mb-1">
                  Scheme Setu AI
                </span>
                {turn.aiText}
              </div>
            )}
          </div>
        ))}

        {(liveUser || liveAi) && (
          <div className="space-y-2">
            {liveUser && (
              <div className="bg-[#171717]/80 border border-[#D4AF37]/30 rounded-2xl px-4 py-3 text-sm text-white ml-8">
                <span className="block text-[10px] uppercase tracking-wider font-bold text-[#B8B8B8] mb-1">
                  {st('liveListeningPrompt')}
                </span>
                {liveUser}
              </div>
            )}
            {liveAi && (
              <div className="bg-[#111111]/90 border border-[#F5D76E]/50 rounded-2xl px-4 py-3 text-sm text-[#F5D76E] mr-8">
                <span className="block text-[10px] uppercase tracking-wider font-bold text-[#D4AF37] mb-1">
                  Scheme Setu AI
                </span>
                {liveAi}
              </div>
            )}
          </div>
        )}

        <div ref={scrollEndRef} />
      </div>
    </div>
  );
};
