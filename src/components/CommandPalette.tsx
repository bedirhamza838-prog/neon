import React from 'react';
import {
  Sparkles,
  Code2,
  CalendarCheck,
  ShieldAlert,
  Lightbulb,
  Laugh,
  Flame,
  HelpCircle,
} from 'lucide-react';

interface CommandPaletteProps {
  onSelectCommand: (prompt: string) => void;
  disabled?: boolean;
}

interface CommandItem {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
  prompt: string;
}

const commands: CommandItem[] = [
  {
    id: 'motive',
    icon: Flame,
    title: 'Motive Et Kanka',
    desc: 'Enerjiyi ve motivasyonu zirveye çıkar',
    prompt: 'Kanka bugün biraz düşüğüm, beni öyle bir motive et ki hemen işe koyulayım!',
  },
  {
    id: 'code',
    icon: Code2,
    title: 'Kod Asistanı',
    desc: 'Python ile güçlü rastgele şifre üretici',
    prompt: 'Bana Python ile modern, güvenli ve parametrik bir şifre üretici betiği yazar mısın kanka?',
  },
  {
    id: 'plan',
    icon: CalendarCheck,
    title: 'Günün Taktik Planı',
    desc: 'Odaklı ve verimli bir çalışma rutini',
    prompt: 'Bugün yazılım ve kişisel gelişim için 3 aşamalı süper verimli bir günlük çalışma planı çıkar kanka.',
  },
  {
    id: 'security',
    icon: ShieldAlert,
    title: 'Siber Güvenlik İpuçları',
    desc: 'Kişisel verilerini ve ağını koruma rehberi',
    prompt: 'Evdeki Wi-Fi ağımı ve kişisel hesaplarımı siber korsanlardan korumak için en kritik 5 kural nedir?',
  },
  {
    id: 'ideas',
    icon: Lightbulb,
    title: 'Girişim / Fikir Fabrikası',
    desc: 'Yapay zeka çağında 3 taze proje fikri',
    prompt: 'Kanka 2026 yılında yapılabilecek, yapay zeka destekli 3 yenilikçi mikro SaaS veya araç fikri öner.',
  },
  {
    id: 'joke',
    icon: Laugh,
    title: 'Espri / Fıkra Patlat',
    desc: 'Günün stresini dağıtacak zeki bir espri',
    prompt: 'Kanka yazılımcılar veya teknoloji dünyasıyla ilgili komik ve zeki bir espri veya fıkra anlat.',
  },
  {
    id: 'neon-info',
    icon: HelpCircle,
    title: 'NEON Yetenekleri',
    desc: 'Neler yapabildiğini sistemden öğren',
    prompt: 'Kanka senin tüm yeteneklerin ve özelliklerin neler? Bana nasıl yardımcı olabilirsin?',
  },
];

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  onSelectCommand,
  disabled = false,
}) => {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3 px-1">
        <span className="text-xs uppercase tracking-wider text-slate-400 font-medium flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          Hızlı Emir Matrisi
        </span>
        <span className="text-xs text-slate-500">Tek tıkla çalıştır</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {commands.map((cmd) => {
          const Icon = cmd.icon;
          return (
            <button
              key={cmd.id}
              onClick={() => onSelectCommand(cmd.prompt)}
              disabled={disabled}
              className="group text-left p-3 rounded-xl bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800/80 hover:border-cyan-500/50 transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-start gap-3"
            >
              <div className="p-2 rounded-lg bg-cyan-950/50 text-cyan-400 group-hover:text-cyan-300 group-hover:scale-105 transition-all shrink-0">
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-slate-200 group-hover:text-cyan-300 transition-colors truncate">
                  {cmd.title}
                </div>
                <div className="text-[11px] text-slate-400 truncate mt-0.5">
                  {cmd.desc}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
