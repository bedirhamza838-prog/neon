import React, { useEffect, useRef } from 'react';
import { Cpu, Activity, Radio, Zap } from 'lucide-react';
import { OrbState } from './NeonOrb';

interface CyberDiagnosticsProps {
  state: OrbState;
  latencyMs: number;
  messageCount: number;
  themeColor: string;
}

export const CyberDiagnostics: React.FC<CyberDiagnosticsProps> = ({
  state,
  latencyMs,
  messageCount,
  themeColor,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Audio frequency simulation bars
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const barCount = 20;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const width = canvas.width;
      const height = canvas.height;
      const barWidth = width / barCount - 2;

      for (let i = 0; i < barCount; i++) {
        let barHeight = 4;
        if (state === 'speaking') {
          barHeight = Math.random() * (height - 6) + 6;
        } else if (state === 'listening') {
          barHeight = Math.sin(Date.now() * 0.008 + i * 0.5) * (height / 3) + height / 2.5;
        } else if (state === 'thinking') {
          barHeight = ((Math.sin(Date.now() * 0.01 + i) + 1) / 2) * (height * 0.7) + 4;
        } else {
          barHeight = (Math.sin(Date.now() * 0.002 + i * 0.3) + 1) * 3 + 2;
        }

        const x = i * (barWidth + 2);
        const y = height - barHeight;

        ctx.fillStyle = themeColor;
        ctx.globalAlpha = state === 'idle' ? 0.4 : 0.85;
        ctx.fillRect(x, y, barWidth, barHeight);
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [state, themeColor]);

  return (
    <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md">
      <div className="flex items-center justify-between mb-3 text-xs text-slate-400 font-mono">
        <span className="flex items-center gap-1.5 uppercase font-semibold text-slate-300">
          <Activity className="w-3.5 h-3.5 text-cyan-400" />
          Sistem Telemetrisi
        </span>
        <span className="text-[11px] text-cyan-400 font-bold">
          {state.toUpperCase()}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
        <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/60">
          <div className="text-[10px] text-slate-500 flex items-center gap-1">
            <Cpu className="w-3 h-3 text-cyan-400" /> Model Çekirdeği
          </div>
          <div className="text-xs font-semibold text-slate-200 mt-1 truncate">
            Gemini 3.8 Flash
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/60">
          <div className="text-[10px] text-slate-500 flex items-center gap-1">
            <Radio className="w-3 h-3 text-emerald-400" /> Gecikme
          </div>
          <div className="text-xs font-semibold text-emerald-400 mt-1 font-mono">
            {latencyMs > 0 ? `${latencyMs}ms` : '< 120ms'}
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/60">
          <div className="text-[10px] text-slate-500 flex items-center gap-1">
            <Zap className="w-3 h-3 text-amber-400" /> İletişim Döngüsü
          </div>
          <div className="text-xs font-semibold text-slate-200 mt-1 font-mono">
            {messageCount} Emir
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/60">
          <div className="text-[10px] text-slate-500 flex items-center gap-1">
            <Activity className="w-3 h-3 text-cyan-400" /> Ses Matrisi
          </div>
          <div className="text-xs font-semibold text-cyan-300 mt-1">
            Web Audio / TR
          </div>
        </div>
      </div>

      {/* Audio Visualizer Spectrum */}
      <div className="h-8 w-full bg-slate-950/90 rounded-lg p-1 border border-slate-800/60 flex items-center justify-center overflow-hidden">
        <canvas ref={canvasRef} width={280} height={28} className="w-full h-full" />
      </div>
    </div>
  );
};
