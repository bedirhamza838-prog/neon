import React from 'react';
import {
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Sparkles,
  SlidersHorizontal,
  Palette,
} from 'lucide-react';
import { NeonTheme } from './NeonOrb';
import { soundFx } from '../utils/audio';

interface CyberHUDProps {
  ttsEnabled: boolean;
  onToggleTTS: () => void;
  soundFxEnabled: boolean;
  onToggleSoundFx: () => void;
  activeTheme: NeonTheme;
  onChangeTheme: (theme: NeonTheme) => void;
  onScrollToSection: (id: string) => void;
  onNewSession: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  viewMode: 'focus' | 'split';
  onToggleViewMode: () => void;
}

const themeLabels: Record<NeonTheme, { label: string; color: string }> = {
  cyan: { label: 'Neon Mavi', color: '#00f2fe' },
  matrix: { label: 'Siber Yeşil', color: '#34d399' },
  synthwave: { label: 'Synthwave', color: '#e879f9' },
  solar: { label: 'Güneş Ateşi', color: '#fbbf24' },
};

export const CyberHUD: React.FC<CyberHUDProps> = ({
  ttsEnabled,
  onToggleTTS,
  soundFxEnabled,
  onToggleSoundFx,
  activeTheme,
  onChangeTheme,
  onScrollToSection,
  onNewSession,
  isFullscreen,
  onToggleFullscreen,
  viewMode,
  onToggleViewMode,
}) => {
  const [themeMenuOpen, setThemeMenuOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-50 w-full bg-[#0b0f19]/85 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-8 transition-colors">
      {/* Zone 1: Single text element wordmark */}
      <div className="flex items-center gap-3 shrink-0">
        <a
          href="/"
          className="text-xl sm:text-2xl font-black tracking-widest text-[#00f2fe] drop-shadow-[0_0_12px_rgba(0,242,254,0.6)] font-display whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
        >
          NEON
        </a>
      </div>

      {/* Zone 2: 4–5 clean single-line navigation links */}
      <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
        <button
          onClick={() => {
            soundFx.playClick();
            onScrollToSection('orb-section');
          }}
          className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer text-xs"
        >
          Reaktif Satürn
        </button>
        <button
          onClick={() => {
            soundFx.playClick();
            onScrollToSection('commands-section');
          }}
          className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer text-xs"
        >
          Hızlı Emirler
        </button>
        <button
          onClick={() => {
            soundFx.playClick();
            onScrollToSection('chat-section');
          }}
          className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer text-xs"
        >
          Sohbet Paneli
        </button>
        <button
          onClick={() => {
            soundFx.playClick();
            onToggleTTS();
          }}
          className={`flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer text-xs ${
            ttsEnabled ? 'text-cyan-300' : 'text-slate-400 hover:text-slate-200'
          }`}
          title="Sesli Yanıtı Aç/Kapat"
        >
          {ttsEnabled ? <Volume2 className="w-3.5 h-3.5 text-cyan-400" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span>Ses: {ttsEnabled ? 'Açık' : 'Kapalı'}</span>
        </button>
      </nav>

      {/* Zone 3: 1 primary action + compact tool cluster */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Theme Picker Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              soundFx.playClick();
              setThemeMenuOpen(!themeMenuOpen);
            }}
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40 transition-colors cursor-pointer"
            title="Aura Temasını Değiştir"
          >
            <Palette className="w-4 h-4" />
          </button>

          {themeMenuOpen && (
            <div className="absolute right-0 mt-2 w-40 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-1.5 z-50">
              <div className="text-[10px] font-semibold uppercase text-slate-500 px-2 py-1">
                Aura Rengi
              </div>
              {(Object.keys(themeLabels) as NeonTheme[]).map((thm) => (
                <button
                  key={thm}
                  onClick={() => {
                    soundFx.playClick();
                    onChangeTheme(thm);
                    setThemeMenuOpen(false);
                  }}
                  className={`w-full text-left px-2 py-1.5 rounded-lg text-xs flex items-center justify-between cursor-pointer transition-colors ${
                    activeTheme === thm
                      ? 'bg-cyan-500/20 text-cyan-300 font-semibold'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>{themeLabels[thm].label}</span>
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: themeLabels[thm].color }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* View Mode Toggle (Focus mode like original HTA vs Full HUD) */}
        <button
          onClick={() => {
            soundFx.playClick();
            onToggleViewMode();
          }}
          className={`p-2 rounded-lg border transition-colors cursor-pointer ${
            viewMode === 'focus'
              ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300'
              : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-cyan-300'
          }`}
          title={viewMode === 'focus' ? 'Genişletilmiş HUD Moduna Geç' : 'Odak / Minimal Küre Moduna Geç'}
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>

        {/* Fullscreen Button */}
        <button
          onClick={() => {
            soundFx.playClick();
            onToggleFullscreen();
          }}
          className="hidden sm:flex p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-cyan-300 transition-colors cursor-pointer"
          title={isFullscreen ? 'Tam Ekrandan Çık' : 'Tam Ekran'}
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>

        {/* Primary CTA Action */}
        <button
          onClick={() => {
            soundFx.playClick();
            onNewSession();
          }}
          className="px-3.5 py-1.5 text-xs font-semibold text-slate-950 bg-[#00f2fe] hover:bg-[#38bdf8] rounded-lg transition-all duration-150 shadow-md shadow-cyan-500/25 whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Yeni Oturum</span>
        </button>
      </div>
    </header>
  );
};
