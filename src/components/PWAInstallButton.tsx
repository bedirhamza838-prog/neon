import React, { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { soundFx } from '../utils/audio';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        onClick={() => {
          soundFx.playClick();
          install();
        }}
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 text-[11px] font-mono font-semibold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap shrink-0"
        title="Masaüstüne veya Ana Ekrana Uygulama Olarak Yükle"
      >
        <Download className="w-3 h-3" />
        <span>UYGULAMAYI YÜKLE</span>
      </button>
    );
  }

  return (
    <>
      <button
        onClick={() => {
          soundFx.playClick();
          setShowGuide(true);
        }}
        className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/80 hover:bg-slate-800 border border-slate-700/70 text-slate-300 hover:text-cyan-300 text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap shrink-0"
        title="Masaüstü Uygulaması Olarak Kur"
      >
        <Download className="w-3 h-3 text-cyan-400" />
        <span>YÜKLE</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 pointer-events-auto">
          <div className="w-full max-w-sm rounded-2xl bg-[#0d1624] border border-cyan-500/30 p-5 shadow-2xl text-slate-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-display font-bold tracking-wider text-cyan-300 uppercase">
                NEON Masaüstü / Mobil Kurulum
              </h3>
              <button
                onClick={() => setShowGuide(false)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {isIOS ? (
              <p className="text-xs text-slate-300 leading-relaxed space-y-2">
                1. Safari araç çubuğundaki <strong>Paylaş</strong> simgesine dokunun.<br />
                2. Aşağı kaydırıp <strong>Ana Ekrana Ekle</strong> seçeneğine dokunun.
              </p>
            ) : (
              <p className="text-xs text-slate-300 leading-relaxed">
                NEON uygulamasını tarayıcı çubuğundan bağımsız gerçek bir masaüstü penceresi olarak kurmak için tarayıcınızın sağ üstündeki <strong>Uygulamayı Yükle (⊕)</strong> simgesine veya menüden <strong>Yükle / Kısayol Oluştur</strong> seçeneğine tıklayın.
              </p>
            )}
            <button
              onClick={() => setShowGuide(false)}
              className="mt-4 w-full rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold py-2 text-xs transition-colors cursor-pointer"
            >
              Anladım
            </button>
          </div>
        </div>
      )}
    </>
  );
};
