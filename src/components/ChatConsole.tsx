import React, { useRef, useEffect } from 'react';
import {
  Send,
  Mic,
  MicOff,
  Square,
  Volume2,
  Copy,
  Check,
  Trash2,
  Bot,
  User,
  Sparkles,
} from 'lucide-react';
import { soundFx } from '../utils/audio';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

interface ChatConsoleProps {
  messages: ChatMessage[];
  inputText: string;
  setInputText: (text: string) => void;
  onSendMessage: (text: string) => void;
  isLoading: boolean;
  isStreaming: boolean;
  isListening: boolean;
  isSpeaking: boolean;
  onToggleMic: () => void;
  onStopSpeaking: () => void;
  onSpeakMessage: (text: string) => void;
  onClearHistory: () => void;
  themeColor: string;
}

export const ChatConsole: React.FC<ChatConsoleProps> = ({
  messages,
  inputText,
  setInputText,
  onSendMessage,
  isLoading,
  isStreaming,
  isListening,
  isSpeaking,
  onToggleMic,
  onStopSpeaking,
  onSpeakMessage,
  onClearHistory,
  themeColor,
}) => {
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    soundFx.playClick();
    onSendMessage(inputText.trim());
    setInputText('');
  };

  const handleCopy = (id: string, text: string) => {
    soundFx.playClick();
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-slate-950/70 backdrop-blur-md border border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl">
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/80 bg-slate-900/50">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
          <span className="text-xs font-semibold tracking-wider uppercase text-slate-300">
            Komuta & İletişim Terminali
          </span>
          <span className="text-[11px] text-slate-500 font-mono">
            v2.0-online
          </span>
        </div>

        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <button
              onClick={() => {
                soundFx.playClick();
                onClearHistory();
              }}
              className="px-2.5 py-1 text-xs text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Geçmişi Temizle"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Temizle</span>
            </button>
          )}
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full min-h-[160px] flex flex-col items-center justify-center text-center px-4 text-slate-500">
            <Bot className="w-10 h-10 text-cyan-400/40 mb-3" />
            <p className="text-sm text-slate-300 font-medium">
              Sistem aktif, emirlerini bekliyorum kanka!
            </p>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">
              Aşağıdaki kutucuğa yaz, mikrofon ile sesli komut ver veya hazır emir matrisini kullan.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-7 h-7 rounded-lg bg-cyan-950/80 border border-cyan-500/30 flex items-center justify-center text-cyan-300 shrink-0 mt-0.5 shadow-sm">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    isUser
                      ? 'bg-cyan-600/30 border border-cyan-500/40 text-slate-100 rounded-tr-none'
                      : 'bg-slate-900/90 border border-slate-800 text-slate-200 rounded-tl-none shadow-md'
                  }`}
                >
                  <div className="whitespace-pre-wrap font-sans">{msg.text}</div>

                  {/* Message footer */}
                  <div className="flex items-center justify-between gap-4 mt-2 pt-1.5 border-t border-slate-800/40 text-[10px] text-slate-500 font-mono">
                    <span>{msg.timestamp}</span>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleCopy(msg.id, msg.text)}
                        className="p-1 hover:text-slate-200 rounded transition-colors"
                        title="Metni Kopyala"
                      >
                        {copiedId === msg.id ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>

                      {!isUser && (
                        <button
                          onClick={() => {
                            soundFx.playClick();
                            onSpeakMessage(msg.text);
                          }}
                          className="p-1 hover:text-cyan-300 rounded transition-colors"
                          title="Sesli Dinle"
                        >
                          <Volume2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {isUser && (
                  <div className="w-7 h-7 rounded-lg bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-300 shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })
        )}

        {/* Loading Indicator */}
        {(isLoading || isStreaming) && (
          <div className="flex gap-3 justify-start">
            <div className="w-7 h-7 rounded-lg bg-cyan-950/80 border border-cyan-500/30 flex items-center justify-center text-cyan-300 shrink-0">
              <Sparkles className="w-4 h-4 animate-spin" />
            </div>
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl rounded-tl-none px-4 py-2.5 text-xs text-cyan-300 flex items-center gap-2">
              <span className="animate-pulse">NEON düşünüyor ve yanıt oluşturuyor...</span>
              <span className="flex gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '300ms' }} />
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Active Speech / Voice Indicator Bar */}
      {isSpeaking && (
        <div className="px-4 py-1.5 bg-cyan-950/40 border-t border-cyan-500/20 flex items-center justify-between text-xs text-cyan-300">
          <div className="flex items-center gap-2">
            <Volume2 className="w-3.5 h-3.5 animate-pulse text-cyan-400" />
            <span>NEON konuşuyor...</span>
          </div>
          <button
            onClick={onStopSpeaking}
            className="flex items-center gap-1 text-[11px] text-cyan-400 hover:text-cyan-200 underline cursor-pointer"
          >
            <Square className="w-2.5 h-2.5 fill-current" />
            Sustur
          </button>
        </div>
      )}

      {/* Input Form Bar */}
      <form
        onSubmit={handleSubmit}
        className="p-3 bg-slate-900/80 border-t border-slate-800/80 flex items-center gap-2"
      >
        <button
          type="button"
          onClick={() => {
            soundFx.playClick();
            onToggleMic();
          }}
          className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
            isListening
              ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400 animate-pulse shadow-lg shadow-emerald-500/20'
              : 'bg-slate-800/70 hover:bg-slate-700/80 border-slate-700 text-slate-300 hover:text-cyan-300'
          }`}
          title={isListening ? 'Mikrofonu Kapat' : 'Sesli Konuş (Mikrofon)'}
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        <input
          ref={inputRef}
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={
            isListening
              ? 'Dinliyorum kanka, konuşabilirsin...'
              : 'Bir emir veya soru yaz (örn: Şifre üretici kodu ver)...'
          }
          disabled={isLoading}
          className="flex-1 bg-slate-950/80 border border-slate-700/70 focus:border-cyan-400/80 focus:ring-1 focus:ring-cyan-400/40 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition-all disabled:opacity-50"
        />

        <button
          type="submit"
          disabled={!inputText.trim() || isLoading}
          className="p-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 text-slate-950 disabled:text-slate-500 font-semibold transition-all cursor-pointer disabled:cursor-not-allowed shadow-md shadow-cyan-500/20 hover:shadow-cyan-400/40 disabled:shadow-none"
          title="Gönder"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
