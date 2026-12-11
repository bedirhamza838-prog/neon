/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  MessageSquare,
  Sparkles,
  X,
  Copy,
  Check,
  Trash2,
  Wifi,
  WifiOff,
  Video,
  Sliders,
  Activity,
} from 'lucide-react';
import { JarvisCore } from './components/JarvisCore';
import {
  JarvisHUD,
  LeftHUDWidgets,
  RightHUDWidgets,
  ReminderItem,
  CalendarEventItem,
} from './components/JarvisHUD';
import { OrbState, NeonTheme } from './components/NeonOrb';
import { soundFx, speakText, stopSpeaking } from './utils/audio';
import { useOnlineStatus } from './hooks/usePWAInstall';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

interface NeonSettings {
  theme: NeonTheme;
  ttsEnabled: boolean;
  soundEnabled: boolean;
  speechRate: number;
  voiceURI: string;
}

const DEFAULT_SETTINGS: NeonSettings = {
  theme: 'cyan',
  ttsEnabled: true,
  soundEnabled: true,
  speechRate: 1.05,
  voiceURI: '',
};

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const isOnline = useOnlineStatus();

  const [settings, setSettings] = useState<NeonSettings>(() =>
    loadJSON<NeonSettings>('neon_settings', DEFAULT_SETTINGS)
  );
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    loadJSON<ChatMessage[]>('neon_messages', [])
  );
  const [reminders, setReminders] = useState<ReminderItem[]>(() =>
    loadJSON<ReminderItem[]>('neon_reminders', [])
  );
  const [events, setEvents] = useState<CalendarEventItem[]>(() =>
    loadJSON<CalendarEventItem[]>('neon_events', [])
  );

  const [orbState, setOrbState] = useState<OrbState>('idle');
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeSpeechText, setActiveSpeechText] = useState('Efendim Hamza bey?');
  const [lastUserText, setLastUserText] = useState('');

  // Drawers & Modals
  const [showChatDrawer, setShowChatDrawer] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showNetworkModal, setShowNetworkModal] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Camera state
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Network telemetry state
  const [pingMs, setPingMs] = useState<number | null>(null);
  const [serverHasKey, setServerHasKey] = useState<boolean>(true);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);

  // Timer states for Left HUD widget
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const recognitionRef = useRef<any>(null);
  const stopSpeakFnRef = useRef<(() => void) | null>(null);

  // Persist states in localStorage
  useEffect(() => {
    try {
      localStorage.setItem('neon_settings', JSON.stringify(settings));
    } catch {}
    soundFx.enabled = settings.soundEnabled;
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem('neon_messages', JSON.stringify(messages.slice(-50)));
    } catch {}
  }, [messages]);

  useEffect(() => {
    try {
      localStorage.setItem('neon_reminders', JSON.stringify(reminders));
    } catch {}
  }, [reminders]);

  useEffect(() => {
    try {
      localStorage.setItem('neon_events', JSON.stringify(events));
    } catch {}
  }, [events]);

  // Load speech synthesis voices
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const updateVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      setAvailableVoices(voices);
    };
    updateVoices();
    window.speechSynthesis.onvoiceschanged = updateVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  // Initial activation sound
  useEffect(() => {
    soundFx.playActivate();
  }, []);

  // Fullscreen listener
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  // Timer countdown tick
  useEffect(() => {
    if (!isTimerRunning || timerSeconds <= 0) return;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setIsTimerRunning(false);
          soundFx.playAlarm();
          const doneMsg = 'Hamza bey, zamanlayıcı süresi doldu!';
          setActiveSpeechText(doneMsg);
          if (settings.ttsEnabled) {
            handleSpeak(doneMsg);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSeconds, settings.ttsEnabled]);

  // Camera stream handler
  const toggleCamera = useCallback(async (forceState?: boolean) => {
    const target = typeof forceState === 'boolean' ? forceState : !cameraActive;
    if (!target) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      setCameraActive(false);
      setCameraError(null);
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Tarayıcı kamera erişimini desteklemiyor.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      setCameraActive(true);
      setCameraError(null);
    } catch {
      setCameraError('Kamera izni reddedildi veya kamera bulunamadı.');
      setCameraActive(false);
    }
  }, [cameraActive]);

  useEffect(() => {
    if (cameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [cameraActive]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  // Network health ping check
  const checkNetworkStatus = async () => {
    const t0 = performance.now();
    try {
      const res = await fetch('/api/neon/status');
      const data = await res.json();
      setPingMs(Math.round(performance.now() - t0));
      setServerHasKey(Boolean(data.hasApiKey));
    } catch {
      setPingMs(null);
    }
  };

  useEffect(() => {
    if (showNetworkModal) {
      checkNetworkStatus();
    }
  }, [showNetworkModal]);

  const handleStopSpeaking = useCallback(() => {
    stopSpeaking();
    if (stopSpeakFnRef.current) {
      stopSpeakFnRef.current();
      stopSpeakFnRef.current = null;
    }
    setIsSpeaking(false);
    setOrbState((prev) => (prev === 'speaking' ? 'idle' : prev));
  }, []);

  const handleSpeak = useCallback(
    (text: string) => {
      if (!settings.ttsEnabled) return;

      handleStopSpeaking();
      setIsSpeaking(true);
      setOrbState('speaking');

      stopSpeakFnRef.current = speakText(text, {
        rate: settings.speechRate,
        voiceURI: settings.voiceURI || undefined,
        onStart: () => {
          setIsSpeaking(true);
          setOrbState('speaking');
        },
        onEnd: () => {
          setIsSpeaking(false);
          setOrbState('idle');
        },
        onError: () => {
          setIsSpeaking(false);
          setOrbState('idle');
        },
      });
    },
    [settings.ttsEnabled, settings.speechRate, settings.voiceURI, handleStopSpeaking]
  );

  // Execute action tags returned by NEON
  const executeNeonActions = (rawText: string): string => {
    let cleaned = rawText;

    const timerMatch = cleaned.match(/\[ACTION:TIMER:(\d+)\]/i);
    if (timerMatch) {
      const mins = Math.max(1, parseInt(timerMatch[1], 10));
      setTimerSeconds(mins * 60);
      setIsTimerRunning(true);
      cleaned = cleaned.replace(timerMatch[0], '').trim();
    }

    const reminderMatch = cleaned.match(/\[ACTION:REMINDER:([^\]]+)\]/i);
    if (reminderMatch) {
      const remText = reminderMatch[1].trim();
      if (remText) {
        setReminders((prev) => [
          { id: `rem-${Date.now()}`, text: remText, done: false },
          ...prev,
        ]);
      }
      cleaned = cleaned.replace(reminderMatch[0], '').trim();
    }

    const calendarMatch = cleaned.match(/\[ACTION:CALENDAR:([^\]]+)\]/i);
    if (calendarMatch) {
      const evTitle = calendarMatch[1].trim();
      if (evTitle) {
        const nowTime = new Date().toLocaleTimeString('tr-TR', {
          hour: '2-digit',
          minute: '2-digit',
        });
        setEvents((prev) => [
          { id: `ev-${Date.now()}`, title: evTitle, time: nowTime },
          ...prev,
        ]);
      }
      cleaned = cleaned.replace(calendarMatch[0], '').trim();
    }

    const camOnMatch = cleaned.match(/\[ACTION:CAMERA:ON\]/i);
    if (camOnMatch) {
      toggleCamera(true);
      cleaned = cleaned.replace(camOnMatch[0], '').trim();
    }

    const camOffMatch = cleaned.match(/\[ACTION:CAMERA:OFF\]/i);
    if (camOffMatch) {
      toggleCamera(false);
      cleaned = cleaned.replace(camOffMatch[0], '').trim();
    }

    return cleaned;
  };

  // Send message to NEON server
  const handleSendMessage = useCallback(
    async (textToSend: string) => {
      if (!textToSend.trim() || isLoading) return;

      if (isListening && recognitionRef.current) {
        recognitionRef.current.stop();
        setIsListening(false);
      }
      handleStopSpeaking();

      const timestamp = new Date().toLocaleTimeString('tr-TR', {
        hour: '2-digit',
        minute: '2-digit',
      });

      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        text: textToSend,
        timestamp,
      };

      const newHistory = [...messages, userMessage];
      setMessages(newHistory);
      setLastUserText(textToSend);
      setIsLoading(true);
      setOrbState('thinking');

      try {
        const response = await fetch('/api/neon/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: textToSend,
            history: newHistory.slice(-6),
          }),
        });

        const data = await response.json();
        const rawReply =
          data.reply ||
          data.error ||
          'Sistemde anlık veri dalgalanması oldu Hamza bey, tekrar deneyebilir misiniz?';

        const replyText = executeNeonActions(rawReply);

        setMessages((prev) => [
          ...prev,
          {
            id: `neon-${Date.now()}`,
            role: 'assistant',
            text: replyText,
            timestamp: new Date().toLocaleTimeString('tr-TR', {
              hour: '2-digit',
              minute: '2-digit',
            }),
          },
        ]);

        setActiveSpeechText(replyText);
        setIsLoading(false);
        soundFx.playTelemetryBlip();

        if (settings.ttsEnabled) {
          handleSpeak(replyText);
        } else {
          setOrbState('idle');
        }
      } catch {
        setIsLoading(false);
        setOrbState('idle');
        const fallbackMsg = 'Emir alındı Hamza bey. Sistem yerel modda operasyonel.';
        setActiveSpeechText(fallbackMsg);
        if (settings.ttsEnabled) handleSpeak(fallbackMsg);
      }
    },
    [isLoading, isListening, messages, settings.ttsEnabled, handleSpeak, handleStopSpeaking]
  );

  // Ref for stable speech recognition callback
  const handleSendRef = useRef(handleSendMessage);
  useEffect(() => {
    handleSendRef.current = handleSendMessage;
  }, [handleSendMessage]);

  // Web Speech Recognition setup
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'tr-TR';

        recognition.onstart = () => {
          setIsListening(true);
          setOrbState('listening');
          soundFx.playMicStart();
        };

        recognition.onresult = (event: any) => {
          let currentTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            currentTranscript += event.results[i][0].transcript;
          }
          if (currentTranscript) {
            setInputText(currentTranscript);
          }
        };

        recognition.onerror = () => {
          setIsListening(false);
          setOrbState('idle');
        };

        recognition.onend = () => {
          setIsListening(false);
          setOrbState('idle');
          setInputText((prev) => {
            if (prev.trim()) {
              handleSendRef.current(prev.trim());
            }
            return '';
          });
        };

        recognitionRef.current = recognition;
      }
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }
      stopSpeaking();
    };
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      setActiveSpeechText('Tarayıcınız ses tanımayı desteklemiyor Hamza bey, aşağıdaki kutudan yazabilirsiniz.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      setOrbState('idle');
    } else {
      handleStopSpeaking();
      setActiveSpeechText('Efendim Hamza bey?');
      if (settings.ttsEnabled) {
        speakText('Efendim Hamza bey?', {
          rate: settings.speechRate,
          voiceURI: settings.voiceURI || undefined,
        });
      }
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error('Speech recognition error:', err);
      }
    }
  };

  const handleSelectTimer = (minutes: number) => {
    soundFx.playClick();
    setTimerSeconds(minutes * 60);
    setIsTimerRunning(true);
    const msg = `${minutes} dakikalık zamanlayıcı başlatıldı Hamza bey.`;
    setActiveSpeechText(msg);
    if (settings.ttsEnabled) {
      handleSpeak(msg);
    }
  };

  const handleCopyText = (id: string, text: string) => {
    soundFx.playClick();
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const trVoices = availableVoices.filter(
    (v) => v.lang.startsWith('tr') || v.name.toLowerCase().includes('turkish')
  );

  return (
    <div className="relative w-screen h-screen bg-[#080d16] text-white flex flex-col justify-between overflow-hidden font-sans select-none">
      {/* Background Subtle Radial Gradient */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(13, 27, 46, 0.9) 0%, rgba(8, 13, 22, 1) 75%)',
        }}
      />

      {/* Offline Banner */}
      {!isOnline && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-amber-500/90 px-3 py-1 text-[11px] font-mono font-semibold text-slate-950 shadow-lg">
          <WifiOff className="w-3.5 h-3.5" />
          <span>Çevrimdışı Mod — Yerel NEON çekirdeği devrede</span>
        </div>
      )}

      {/* TOP STATUS BAR */}
      <div className="relative z-30">
        <JarvisHUD
          isListening={isListening}
          onToggleMic={toggleListening}
          cameraActive={cameraActive}
          onToggleCamera={() => toggleCamera()}
          ttsEnabled={settings.ttsEnabled}
          onOpenNetwork={() => setShowNetworkModal(true)}
          onOpenSettings={() => setShowSettingsModal(true)}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
          brandName="NEON"
        />
      </div>

      {/* MAIN COCKPIT BODY */}
      <div className="relative z-20 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between">
        {/* Left Side Widgets */}
        <div className="hidden md:flex shrink-0">
          <LeftHUDWidgets
            onSelectTimer={handleSelectTimer}
            timerSeconds={timerSeconds}
            isTimerRunning={isTimerRunning}
            onToggleTimer={() => setIsTimerRunning(!isTimerRunning)}
            onResetTimer={() => {
              setIsTimerRunning(false);
              setTimerSeconds(0);
            }}
          />
        </div>

        {/* Center Spinning Saturn Core */}
        <div className="flex-1 flex flex-col items-center justify-center px-2 sm:px-4">
          <JarvisCore
            state={orbState}
            theme={settings.theme}
            activeSpeechText={activeSpeechText}
            lastUserText={lastUserText}
            onClick={() => {
              soundFx.playClick();
              if (isSpeaking) {
                handleStopSpeaking();
              } else {
                toggleListening();
              }
            }}
            isListening={isListening}
            isSpeaking={isSpeaking}
          />
        </div>

        {/* Right Side Widgets */}
        <div className="hidden md:flex shrink-0">
          <RightHUDWidgets
            reminders={reminders}
            onAddReminder={(text) =>
              setReminders((prev) => [{ id: `rem-${Date.now()}`, text, done: false }, ...prev])
            }
            onToggleReminder={(id) =>
              setReminders((prev) =>
                prev.map((r) => (r.id === id ? { ...r, done: !r.done } : r))
              )
            }
            onDeleteReminder={(id) =>
              setReminders((prev) => prev.filter((r) => r.id !== id))
            }
            events={events}
            onAddEvent={(title, time) =>
              setEvents((prev) => [{ id: `ev-${Date.now()}`, title, time }, ...prev])
            }
            onDeleteEvent={(id) =>
              setEvents((prev) => prev.filter((e) => e.id !== id))
            }
          />
        </div>
      </div>

      {/* Live Optical Camera Feed Overlay (when Kamera Açık) */}
      {(cameraActive || cameraError) && (
        <div className="fixed bottom-20 left-6 z-40 w-56 rounded-xl overflow-hidden bg-slate-950/95 border border-cyan-500/40 shadow-2xl">
          <div className="flex items-center justify-between px-2.5 py-1.5 bg-slate-900/90 border-b border-slate-800 text-[10px] font-mono text-cyan-300">
            <span className="flex items-center gap-1.5">
              <Video className="w-3 h-3 text-emerald-400" />
              CAM-01 · OPTİK SENSÖR
            </span>
            <button
              onClick={() => toggleCamera(false)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {cameraError ? (
            <div className="p-3 text-[11px] text-rose-300 font-mono">{cameraError}</div>
          ) : (
            <div className="relative bg-black h-36">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover scale-x-[-1]"
              />
              <div className="absolute inset-0 pointer-events-none border border-cyan-400/20" />
            </div>
          )}
        </div>
      )}

      {/* BOTTOM COMMAND / INPUT BAR */}
      <div className="relative z-30 pb-4 px-4 sm:px-6 flex flex-col items-center">
        <div className="w-full max-w-xl flex items-center gap-2 bg-[#0d1624]/85 backdrop-blur-md border border-slate-800/80 rounded-full px-3 sm:px-4 py-2 shadow-2xl">
          <button
            onClick={() => {
              soundFx.playClick();
              toggleListening();
            }}
            className={`p-2 rounded-full transition-all cursor-pointer ${
              isListening
                ? 'bg-emerald-500 text-slate-950 shadow-[0_0_12px_#34d399] animate-pulse'
                : 'text-slate-400 hover:text-cyan-400 hover:bg-slate-800/60'
            }`}
            title={isListening ? 'Mikrofonu Kapat' : 'Sesli Komut Ver'}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && inputText.trim()) {
                handleSendMessage(inputText);
                setInputText('');
              }
            }}
            placeholder={
              isListening
                ? 'Dinliyorum Hamza bey, konuşabilirsiniz...'
                : 'Hamza bey, bir emir verin (örn: 5 dk zamanlayıcı kur)...'
            }
            disabled={isLoading}
            className="flex-1 bg-transparent border-none outline-none text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 font-sans px-2"
          />

          <button
            onClick={() => {
              if (inputText.trim()) {
                handleSendMessage(inputText);
                setInputText('');
              }
            }}
            disabled={!inputText.trim() || isLoading}
            className="p-2 rounded-full bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 text-slate-950 disabled:text-slate-500 transition-all cursor-pointer disabled:cursor-not-allowed"
            title="Gönder"
          >
            <Send className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => {
              soundFx.playClick();
              if (settings.ttsEnabled && isSpeaking) handleStopSpeaking();
              setSettings((s) => ({ ...s, ttsEnabled: !s.ttsEnabled }));
            }}
            className={`p-2 rounded-full transition-colors cursor-pointer ${
              settings.ttsEnabled ? 'text-cyan-400' : 'text-slate-600 hover:text-slate-400'
            }`}
            title={settings.ttsEnabled ? 'Sesli Yanıt Açık' : 'Sesli Yanıt Kapalı'}
          >
            {settings.ttsEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            onClick={() => {
              soundFx.playClick();
              setShowChatDrawer(!showChatDrawer);
            }}
            className="p-2 rounded-full text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer relative"
            title="Sohbet & Kod Günlüğü"
          >
            <MessageSquare className="w-4 h-4" />
            {messages.length > 0 && (
              <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-cyan-400" />
            )}
          </button>
        </div>
      </div>

      {/* SLIDE-OVER CHAT LOG DRAWER */}
      {showChatDrawer && (
        <div className="fixed inset-y-0 right-0 w-full sm:w-96 bg-slate-950/95 backdrop-blur-xl border-l border-slate-800/90 z-50 p-4 flex flex-col shadow-2xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-xs font-mono text-slate-300">
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              SOHBET & KOD GÜNLÜĞÜ
            </span>
            <div className="flex items-center gap-2">
              {messages.length > 0 && (
                <button
                  onClick={() => {
                    soundFx.playClick();
                    setMessages([]);
                    setActiveSpeechText('Efendim Hamza bey?');
                  }}
                  className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
                  title="Sohbeti Temizle"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => setShowChatDrawer(false)}
                className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto py-4 space-y-3 select-text">
            {messages.length === 0 ? (
              <div className="text-center text-xs text-slate-500 py-10 font-mono">
                Henüz kayıtlı bir sohbet yok Hamza bey.
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`p-3 rounded-xl text-xs ${
                    m.role === 'user'
                      ? 'bg-cyan-950/40 border border-cyan-800/40 text-cyan-100 ml-4'
                      : 'bg-slate-900 border border-slate-800 text-slate-200 mr-4'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono mb-1">
                    <span>{m.role === 'user' ? 'HAMZA BEY' : 'NEON'}</span>
                    <span>{m.timestamp}</span>
                  </div>
                  <div className="whitespace-pre-wrap">{m.text}</div>
                  <div className="flex justify-end gap-2 mt-2">
                    {m.role === 'assistant' && (
                      <button
                        onClick={() => handleSpeak(m.text)}
                        className="text-[10px] text-slate-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
                      >
                        <Volume2 className="w-3 h-3" />
                        <span>Seslendir</span>
                      </button>
                    )}
                    <button
                      onClick={() => handleCopyText(m.id, m.text)}
                      className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      {copiedId === m.id ? (
                        <Check className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>Kopyala</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* NETWORK & AI ENGINE MODAL */}
      {showNetworkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#0d1624] border border-cyan-500/30 p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-sm font-display font-bold tracking-wider text-cyan-300 uppercase">
                <Activity className="w-4 h-4" />
                Ağ & Yapay Zeka Modelleri
              </div>
              <button
                onClick={() => setShowNetworkModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs font-mono">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-slate-400">Bağlantı Durumu</span>
                <span className={isOnline ? 'text-emerald-400 font-semibold' : 'text-amber-400 font-semibold'}>
                  {isOnline ? 'ÇEVRİMİÇİ' : 'ÇEVRİMDIŞI'}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-slate-400">Sunucu Yanıt Gecikmesi</span>
                <span className="text-cyan-300 font-semibold tabular-nums">
                  {pingMs !== null ? `${pingMs} ms` : 'Ölçülüyor...'}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-slate-400">Aktif AI Çekirdeği</span>
                <span className="text-slate-200 font-semibold">
                  {serverHasKey ? 'Gemini 3.8 Flash (Canlı)' : 'Yerel Akıllı Çekirdek'}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  soundFx.playClick();
                  checkNetworkStatus();
                }}
                className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Wifi className="w-3.5 h-3.5 text-cyan-400" />
                Hız Testi Yap
              </button>
              <button
                onClick={() => setShowNetworkModal(false)}
                className="flex-1 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-xs font-semibold text-slate-950 transition-colors cursor-pointer"
              >
                Tamam
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SYSTEM SETTINGS MODAL */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#0d1624] border border-cyan-500/30 p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-sm font-display font-bold tracking-wider text-cyan-300 uppercase">
                <Sliders className="w-4 h-4" />
                NEON Sistem Ayarları
              </div>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Theme Picker */}
              <div>
                <div className="text-[11px] font-mono uppercase text-slate-400 mb-2">
                  Satürn Aura Teması
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'cyan', label: 'Neon Mavi', color: '#00f2fe' },
                      { id: 'matrix', label: 'Siber Yeşil', color: '#34d399' },
                      { id: 'synthwave', label: 'Synthwave Mor', color: '#e879f9' },
                      { id: 'solar', label: 'Güneş Sarısı', color: '#fbbf24' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        soundFx.playClick();
                        setSettings((s) => ({ ...s, theme: t.id }));
                      }}
                      className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                        settings.theme === t.id
                          ? 'bg-cyan-500/15 border-cyan-400 text-white'
                          : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <span>{t.label}</span>
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: t.color }}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Voice Selection */}
              {trVoices.length > 0 && (
                <div>
                  <div className="text-[11px] font-mono uppercase text-slate-400 mb-1.5">
                    Türkçe Ses Tonu
                  </div>
                  <select
                    value={settings.voiceURI}
                    onChange={(e) => setSettings((s) => ({ ...s, voiceURI: e.target.value }))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-400"
                  >
                    <option value="">Varsayılan Sistem Sesi</option>
                    {trVoices.map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Speech Rate */}
              <div>
                <div className="flex justify-between text-[11px] font-mono uppercase text-slate-400 mb-1">
                  <span>Konuşma Hızı</span>
                  <span className="text-cyan-300">{settings.speechRate.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="0.7"
                  max="1.5"
                  step="0.05"
                  value={settings.speechRate}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, speechRate: parseFloat(e.target.value) }))
                  }
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              {/* Sound FX Toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <span className="text-slate-300">Siber Arayüz Ses Efektleri</span>
                <button
                  onClick={() =>
                    setSettings((s) => ({ ...s, soundEnabled: !s.soundEnabled }))
                  }
                  className={`px-3 py-1 rounded-lg text-[11px] font-mono font-semibold cursor-pointer transition-colors ${
                    settings.soundEnabled
                      ? 'bg-cyan-500 text-slate-950'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {settings.soundEnabled ? 'AÇIK' : 'KAPALI'}
                </button>
              </div>
            </div>

            <button
              onClick={() => setShowSettingsModal(false)}
              className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs transition-colors cursor-pointer"
            >
              Kaydet ve Kapat
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
