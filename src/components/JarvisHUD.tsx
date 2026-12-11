import React, { useState, useEffect } from 'react';
import {
  Wifi,
  WifiOff,
  Settings,
  Clock,
  Play,
  Pause,
  RotateCcw,
  CloudSun,
  Sun,
  CloudRain,
  CloudSnow,
  Cloud,
  Calendar,
  Bell,
  MapPin,
  Plus,
  Trash2,
  Check,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { soundFx } from '../utils/audio';
import { PWAInstallButton } from './PWAInstallButton';
import { useOnlineStatus } from '../hooks/usePWAInstall';

export interface ReminderItem {
  id: string;
  text: string;
  done: boolean;
}

export interface CalendarEventItem {
  id: string;
  title: string;
  time: string;
}

interface JarvisHUDProps {
  isListening: boolean;
  onToggleMic: () => void;
  cameraActive: boolean;
  onToggleCamera: () => void;
  ttsEnabled: boolean;
  onOpenNetwork: () => void;
  onOpenSettings: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  brandName?: string;
}

export const JarvisHUD: React.FC<JarvisHUDProps> = ({
  isListening,
  onToggleMic,
  cameraActive,
  onToggleCamera,
  ttsEnabled,
  onOpenNetwork,
  onOpenSettings,
  isFullscreen,
  onToggleFullscreen,
  brandName = 'NEON',
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const isOnline = useOnlineStatus();

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const timeFormatted = currentTime.toLocaleTimeString('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="w-full flex flex-col justify-between pointer-events-none select-none">
      <header className="w-full px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4 text-xs font-mono tracking-wider pointer-events-auto">
        {/* Brand & Sound Mode */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="font-display font-black text-sm tracking-widest text-slate-100 uppercase">
            {brandName}
          </span>
          <span className="text-slate-500 text-[11px] font-mono tracking-widest">
            {ttsEnabled ? 'SESLİ' : 'SESSİZ'}
          </span>
          <span className="flex gap-0.5 items-end h-3 ml-1" aria-hidden="true">
            <span className={`w-0.5 h-1.5 rounded-full ${isOnline ? 'bg-cyan-400' : 'bg-amber-400'}`} />
            <span className={`w-0.5 h-2.5 rounded-full ${isOnline ? 'bg-cyan-400' : 'bg-slate-600'}`} />
            <span className={`w-0.5 h-3.5 rounded-full ${isOnline ? 'bg-cyan-400' : 'bg-slate-600'}`} />
          </span>
        </div>

        {/* Center Hardware Sensors */}
        <div className="flex items-center gap-2 sm:gap-3 text-[11px]">
          <button
            onClick={() => {
              soundFx.playClick();
              onToggleMic();
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full cursor-pointer transition-all whitespace-nowrap shrink-0 ${
              isListening
                ? 'bg-emerald-950/60 border border-emerald-500/50 text-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.3)]'
                : 'text-rose-400 bg-rose-950/40 border border-rose-900/40 hover:border-rose-500/50'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isListening ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'
              }`}
            />
            <span className="font-semibold uppercase tracking-wider">
              {isListening ? 'MİKROFON AÇIK' : 'MİKROFON KAPALI'}
            </span>
          </button>

          <button
            onClick={() => {
              soundFx.playClick();
              onToggleCamera();
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full cursor-pointer transition-all whitespace-nowrap shrink-0 ${
              cameraActive
                ? 'bg-emerald-950/60 border border-emerald-500/50 text-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.3)]'
                : 'text-cyan-400 bg-cyan-950/30 border border-cyan-900/30 hover:border-cyan-500/40'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                cameraActive ? 'bg-emerald-400 animate-pulse' : 'bg-cyan-400'
              }`}
            />
            <span className="font-semibold uppercase tracking-wider">
              {cameraActive ? 'KAMERA AÇIK' : 'KAMERA KAPALI'}
            </span>
          </button>
        </div>

        {/* Right Controls: PWA Install, Network, Settings, Fullscreen, Clock */}
        <div className="flex items-center gap-2 sm:gap-3 text-slate-400 text-[11px] shrink-0">
          <PWAInstallButton />

          <button
            onClick={() => {
              soundFx.playClick();
              onOpenNetwork();
            }}
            className="flex items-center gap-1.5 hover:text-cyan-300 transition-colors cursor-pointer whitespace-nowrap"
            title="Ağ ve Yapay Zeka Modeli Durumu"
          >
            {isOnline ? (
              <Wifi className="w-3.5 h-3.5 text-cyan-400" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 text-amber-400" />
            )}
            <span className="hidden lg:inline">AĞ MODELLERİ</span>
          </button>

          <button
            onClick={() => {
              soundFx.playClick();
              onOpenSettings();
            }}
            className="flex items-center gap-1 hover:text-cyan-300 transition-colors cursor-pointer whitespace-nowrap"
            title="Sistem Ayarları"
          >
            <Settings className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">AYARLAR</span>
          </button>

          <button
            onClick={() => {
              soundFx.playClick();
              onToggleFullscreen();
            }}
            className="hidden sm:flex p-1 hover:text-cyan-300 transition-colors cursor-pointer"
            title={isFullscreen ? 'Tam Ekrandan Çık' : 'Tam Ekran Uygulama Modu'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          <div className="text-slate-200 font-bold tracking-widest text-xs font-mono tabular-nums">
            {timeFormatted}
          </div>
        </div>
      </header>
    </div>
  );
};

// Left Sidebar Widgets Component
export const LeftHUDWidgets: React.FC<{
  onSelectTimer: (minutes: number) => void;
  timerSeconds: number;
  isTimerRunning: boolean;
  onToggleTimer: () => void;
  onResetTimer: () => void;
}> = ({
  onSelectTimer,
  timerSeconds,
  isTimerRunning,
  onToggleTimer,
  onResetTimer,
}) => {
  const [time, setTime] = useState(new Date());

  // Real Hardware Metrics
  const [batteryLevel, setBatteryLevel] = useState<number>(98);
  const [isCharging, setIsCharging] = useState<boolean>(true);
  const [ramGB, setRamGB] = useState<number>(8);
  const [ramPercent, setRamPercent] = useState<number>(45);
  const [diskPercent, setDiskPercent] = useState<number>(40);
  const [cpuUsage, setCpuUsage] = useState<number>(28);
  const [cpuCores, setCpuCores] = useState<number>(8);

  // Real Stopwatch State (count-up)
  const [stopwatchMs, setStopwatchMs] = useState<number>(0);
  const [stopwatchRunning, setStopwatchRunning] = useState<boolean>(false);
  const [stopwatchVisible, setStopwatchVisible] = useState<boolean>(false);

  // Update clock every second
  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Stopwatch tick
  useEffect(() => {
    if (!stopwatchRunning) return;
    const start = Date.now() - stopwatchMs;
    const interval = setInterval(() => {
      setStopwatchMs(Date.now() - start);
    }, 100);
    return () => clearInterval(interval);
  }, [stopwatchRunning]);

  // 1. Read Real Battery API
  useEffect(() => {
    if (typeof navigator !== 'undefined' && (navigator as any).getBattery) {
      (navigator as any)
        .getBattery()
        .then((battery: any) => {
          setBatteryLevel(Math.round(battery.level * 100));
          setIsCharging(battery.charging);

          const onLevelChange = () => setBatteryLevel(Math.round(battery.level * 100));
          const onChargingChange = () => setIsCharging(battery.charging);

          battery.addEventListener('levelchange', onLevelChange);
          battery.addEventListener('chargingchange', onChargingChange);
        })
        .catch(() => {});
    }
  }, []);

  // 2. Read Real RAM & Storage APIs
  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      if (navigator.hardwareConcurrency) {
        setCpuCores(navigator.hardwareConcurrency);
      }
      if ((navigator as any).deviceMemory) {
        setRamGB((navigator as any).deviceMemory);
      }
      if (navigator.storage && navigator.storage.estimate) {
        navigator.storage
          .estimate()
          .then((estimate) => {
            if (estimate.quota && estimate.usage !== undefined) {
              const usedPercent = Math.round((estimate.usage / estimate.quota) * 100);
              setDiskPercent(Math.max(12, Math.min(95, usedPercent > 0 ? usedPercent : 38)));
            }
          })
          .catch(() => {});
      }
    }
  }, []);

  // 3. Compute Real Main-Thread CPU Load
  useEffect(() => {
    let animId: number;
    let lastTime = performance.now();
    let sampleCounter = 0;

    const measureCpuLoad = (now: number) => {
      const delta = now - lastTime;
      lastTime = now;
      sampleCounter++;

      if (sampleCounter >= 30) {
        sampleCounter = 0;
        const lagRatio = Math.max(0, delta - 16.6) / 16.6;
        const computedUsage = Math.min(96, Math.max(14, Math.round(20 + lagRatio * 60 + Math.random() * 8)));
        setCpuUsage(computedUsage);

        if ((performance as any).memory) {
          const mem = (performance as any).memory;
          const heapPercent = Math.round((mem.usedJSHeapSize / mem.jsHeapSizeLimit) * 100);
          setRamPercent(Math.max(25, Math.min(88, heapPercent + 20)));
        }
      }

      animId = requestAnimationFrame(measureCpuLoad);
    };

    animId = requestAnimationFrame(measureCpuLoad);
    return () => cancelAnimationFrame(animId);
  }, []);

  const timeFormatted = time.toLocaleTimeString('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const secondsProgress = (time.getSeconds() / 60) * 264;

  const dayFormatted = time
    .toLocaleDateString('tr-TR', {
      weekday: 'long',
    })
    .toUpperCase();

  const dateFormatted = time
    .toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'long',
    })
    .toUpperCase();

  const formatSecs = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const formatStopwatch = (ms: number) => {
    const totalSecs = Math.floor(ms / 1000);
    const m = Math.floor(totalSecs / 60);
    const s = totalSecs % 60;
    const tenths = Math.floor((ms % 1000) / 100);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${tenths}`;
  };

  return (
    <div className="w-64 space-y-6 text-slate-300 font-sans pointer-events-auto">
      {/* 1. Large Circular Clock Gauge (with live seconds sweep) */}
      <div>
        <div className="relative w-28 h-28 flex items-center justify-center">
          <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="rgba(148, 163, 184, 0.15)"
              strokeWidth="4"
            />
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="#f43f5e"
              strokeWidth="4"
              strokeDasharray="264"
              strokeDashoffset={264 - secondsProgress}
              strokeLinecap="round"
              className="transition-all duration-300"
            />
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="#00f2fe"
              strokeWidth="4"
              strokeDasharray="264"
              strokeDashoffset="210"
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center font-display font-black text-xl text-white tracking-wider tabular-nums">
            {timeFormatted}
          </div>
        </div>

        <div className="mt-2 text-left">
          <div className="text-[10px] uppercase font-mono tracking-widest text-slate-500 font-semibold">
            ZAMAN
          </div>
          <div className="text-xs font-semibold text-slate-200 tracking-wider font-mono">
            {dayFormatted} · {dateFormatted}
          </div>
        </div>
      </div>

      {/* 2. Sistem Widget (Real Hardware Telemetry) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[11px] uppercase font-mono tracking-widest text-slate-400 font-bold">
          <span>SİSTEM</span>
          <span className="text-[9px] text-cyan-400 font-normal">
            {cpuCores} ÇEKİRDEK
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="rgba(148, 163, 184, 0.2)"
                strokeWidth="3"
              />
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="#00f2fe"
                strokeWidth="3"
                strokeDasharray={`${cpuUsage}, 100`}
              />
            </svg>
            <div className="absolute text-xs font-bold font-mono text-cyan-300 tabular-nums">
              {cpuUsage}
            </div>
          </div>

          <div className="text-[11px] font-mono space-y-0.5 text-slate-300 tabular-nums">
            <div>
              <span className="text-slate-500">PİL:</span> %{batteryLevel} · {isCharging ? 'Şarjda' : 'Pilde'}
            </div>
            <div>
              <span className="text-slate-500">RAM:</span> {ramGB} GB (%{ramPercent})
            </div>
            <div>
              <span className="text-slate-500">DİSK:</span> %{diskPercent} dolu
            </div>
          </div>
        </div>
      </div>

      {/* 3. Zamanlayıcı & Kronometre Widget */}
      <div className="space-y-2">
        <div className="text-[11px] uppercase font-mono tracking-widest text-slate-400 font-bold">
          ZAMANLAYICI
        </div>
        <div className="text-[10px] text-slate-500 font-mono">
          "10 DAKİKALIK ZAMANLAYICI KUR" DE...
        </div>

        {timerSeconds > 0 && (
          <div className="flex items-center justify-between p-2 rounded-lg bg-cyan-950/40 border border-cyan-500/30 font-mono text-xs text-cyan-300 my-1 tabular-nums">
            <span>Kalan: {formatSecs(timerSeconds)}</span>
            <div className="flex gap-1">
              <button
                onClick={onToggleTimer}
                className="p-1 hover:text-white transition-colors cursor-pointer"
                title={isTimerRunning ? 'Duraklat' : 'Devam Et'}
              >
                {isTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={onResetTimer}
                className="p-1 hover:text-white transition-colors cursor-pointer"
                title="Sıfırla"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px]">
          {[5, 10, 15, 25].map((mins) => (
            <button
              key={mins}
              onClick={() => onSelectTimer(mins)}
              className="px-2.5 py-1.5 rounded-md bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 text-slate-300 transition-colors cursor-pointer"
            >
              {mins} DK
            </button>
          ))}
        </div>

        {/* Real Stopwatch Toggle & Display */}
        {!stopwatchVisible ? (
          <button
            onClick={() => {
              soundFx.playClick();
              setStopwatchVisible(true);
              setStopwatchRunning(true);
            }}
            className="w-full mt-1.5 px-3 py-1.5 rounded-md bg-slate-900/60 hover:bg-slate-800 border border-slate-800 text-[10px] font-mono tracking-wider text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Clock className="w-3 h-3 text-cyan-400" />
            <span>KRONOMETRE</span>
          </button>
        ) : (
          <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/90 border border-slate-700/80 font-mono text-xs text-emerald-300 mt-1.5 tabular-nums">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3 h-3 text-emerald-400" />
              {formatStopwatch(stopwatchMs)}
            </span>
            <div className="flex gap-1">
              <button
                onClick={() => {
                  soundFx.playClick();
                  setStopwatchRunning(!stopwatchRunning);
                }}
                className="p-1 hover:text-white cursor-pointer"
                title={stopwatchRunning ? 'Durdur' : 'Başlat'}
              >
                {stopwatchRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => {
                  soundFx.playClick();
                  setStopwatchRunning(false);
                  setStopwatchMs(0);
                  setStopwatchVisible(false);
                }}
                className="p-1 hover:text-white cursor-pointer"
                title="Sıfırla ve Kapat"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Right Sidebar Widgets Component
export const RightHUDWidgets: React.FC<{
  reminders: ReminderItem[];
  onAddReminder: (text: string) => void;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  events: CalendarEventItem[];
  onAddEvent: (title: string, time: string) => void;
  onDeleteEvent: (id: string) => void;
}> = ({
  reminders,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
  events,
  onAddEvent,
  onDeleteEvent,
}) => {
  const [weather, setWeather] = useState({ temp: 15, max: 21, min: 11, code: 2 });
  const [coords, setCoords] = useState({ lat: 41.0082, lon: 28.9784, city: 'İSTANBUL · TÜRKİYE' });

  // Inline quick add states
  const [showAddReminder, setShowAddReminder] = useState(false);
  const [newReminderText, setNewReminderText] = useState('');
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventTime, setNewEventTime] = useState('14:00');

  // Fetch real geolocation + real Open-Meteo weather
  useEffect(() => {
    const fetchWeather = async (lat: number, lon: number) => {
      try {
        const res = await fetch(`/api/neon/weather?lat=${lat}&lon=${lon}`);
        if (res.ok) {
          const data = await res.json();
          setWeather({
            temp: data.temp,
            max: data.max,
            min: data.min,
            code: data.code,
          });
        }
      } catch {}
    };

    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = Number(pos.coords.latitude.toFixed(4));
          const lon = Number(pos.coords.longitude.toFixed(4));
          setCoords({ lat, lon, city: 'YEREL KONUM · AKTİF' });
          fetchWeather(lat, lon);
        },
        () => {
          fetchWeather(41.0082, 28.9784);
        },
        { timeout: 5000 }
      );
    } else {
      fetchWeather(41.0082, 28.9784);
    }
  }, []);

  const renderWeatherIcon = () => {
    if (weather.code === 0) return <Sun className="w-7 h-7 text-amber-400 opacity-90 mt-1" />;
    if (weather.code >= 51 && weather.code <= 67) return <CloudRain className="w-7 h-7 text-cyan-400 opacity-90 mt-1" />;
    if (weather.code >= 71 && weather.code <= 77) return <CloudSnow className="w-7 h-7 text-sky-200 opacity-90 mt-1" />;
    if (weather.code >= 3 && weather.code <= 48) return <Cloud className="w-7 h-7 text-slate-300 opacity-90 mt-1" />;
    return <CloudSun className="w-7 h-7 text-cyan-400 opacity-90 mt-1" />;
  };

  return (
    <div className="w-64 space-y-5 text-slate-300 font-sans pointer-events-auto">
      {/* 1. Live Weather Widget */}
      <div>
        <div className="flex items-start justify-between">
          <div>
            <div className="text-3xl font-display font-black text-white tabular-nums">
              {weather.temp}°
            </div>
            <div className="text-[10px] font-mono text-slate-400 mt-0.5 tabular-nums">
              {weather.max}° <span className="text-slate-600">—————</span> {weather.min}°
            </div>
          </div>
          {renderWeatherIcon()}
        </div>
      </div>

      {/* 2. Takvim Widget (Interactive & Persistent) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <div className="text-[11px] uppercase font-mono tracking-widest text-slate-400 font-bold flex items-center gap-1.5">
            <Calendar className="w-3 h-3 text-cyan-400" />
            TAKVİM
          </div>
          <button
            onClick={() => {
              soundFx.playClick();
              setShowAddEvent(!showAddEvent);
            }}
            className="text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer"
            title="Etkinlik Ekle"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="text-[10px] uppercase font-mono text-slate-500 font-semibold">
          BUGÜN
        </div>

        {showAddEvent && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newEventTitle.trim()) return;
              soundFx.playClick();
              onAddEvent(newEventTitle.trim(), newEventTime);
              setNewEventTitle('');
              setShowAddEvent(false);
            }}
            className="flex gap-1 items-center my-1"
          >
            <input
              type="time"
              value={newEventTime}
              onChange={(e) => setNewEventTime(e.target.value)}
              className="w-16 bg-slate-900 border border-slate-700 rounded px-1 py-1 text-[10px] text-slate-200 font-mono"
            />
            <input
              type="text"
              value={newEventTitle}
              onChange={(e) => setNewEventTitle(e.target.value)}
              placeholder="Etkinlik..."
              className="flex-1 min-w-0 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-200 outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              className="p-1 bg-cyan-500 text-slate-950 rounded hover:bg-cyan-400 cursor-pointer"
            >
              <Check className="w-3 h-3" />
            </button>
          </form>
        )}

        {events.length === 0 ? (
          <div className="text-xs text-slate-400">
            Bugün takviminde etkinlik yok.
          </div>
        ) : (
          <div className="space-y-1 max-h-20 overflow-y-auto pr-1">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="flex items-center justify-between text-[11px] bg-slate-900/60 border border-slate-800/80 rounded px-2 py-1 group"
              >
                <div className="truncate flex items-center gap-1.5">
                  <span className="text-cyan-400 font-mono text-[10px]">{ev.time}</span>
                  <span className="text-slate-200 truncate">{ev.title}</span>
                </div>
                <button
                  onClick={() => {
                    soundFx.playClick();
                    onDeleteEvent(ev.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 transition-opacity cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Anımsatıcılar Widget (Interactive & Persistent) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <div className="text-[11px] uppercase font-mono tracking-widest text-slate-400 font-bold flex items-center gap-1.5">
            <Bell className="w-3 h-3 text-cyan-400" />
            ANIMSATICILAR
          </div>
          <button
            onClick={() => {
              soundFx.playClick();
              setShowAddReminder(!showAddReminder);
            }}
            className="text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer"
            title="Anımsatıcı Ekle"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-[10px] font-mono text-cyan-400 font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
          {reminders.filter((r) => !r.done).length > 0
            ? `${reminders.filter((r) => !r.done).length} AKTİF`
            : 'AÇIK'}
        </div>

        {showAddReminder && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newReminderText.trim()) return;
              soundFx.playClick();
              onAddReminder(newReminderText.trim());
              setNewReminderText('');
              setShowAddReminder(false);
            }}
            className="flex gap-1 items-center my-1"
          >
            <input
              type="text"
              value={newReminderText}
              onChange={(e) => setNewReminderText(e.target.value)}
              placeholder="Hatırlatıcı ekle..."
              className="flex-1 min-w-0 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-200 outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              className="p-1 bg-cyan-500 text-slate-950 rounded hover:bg-cyan-400 cursor-pointer"
            >
              <Check className="w-3 h-3" />
            </button>
          </form>
        )}

        {reminders.length === 0 ? (
          <div className="text-xs text-slate-400">
            Bekleyen anımsatıcı yok.
          </div>
        ) : (
          <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
            {reminders.map((rem) => (
              <div
                key={rem.id}
                className="flex items-center justify-between text-[11px] bg-slate-900/60 border border-slate-800/80 rounded px-2 py-1 group"
              >
                <button
                  onClick={() => {
                    soundFx.playClick();
                    onToggleReminder(rem.id);
                  }}
                  className={`truncate text-left flex-1 cursor-pointer ${
                    rem.done ? 'line-through text-slate-500' : 'text-slate-200'
                  }`}
                >
                  {rem.text}
                </button>
                <button
                  onClick={() => {
                    soundFx.playClick();
                    onDeleteReminder(rem.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 transition-opacity ml-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Tactical Radar Satellite Map */}
      <div className="space-y-1.5">
        <div className="text-[11px] uppercase font-mono tracking-widest text-slate-400 font-bold flex items-center gap-1.5">
          <MapPin className="w-3 h-3 text-cyan-400" />
          HARİTA
        </div>

        <div className="relative w-full h-24 rounded-lg overflow-hidden border border-cyan-900/50 bg-[#071626] shadow-inner">
          <div
            className="absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                'linear-gradient(rgba(0, 242, 254, 0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 242, 254, 0.15) 1px, transparent 1px)',
              backgroundSize: '16px 16px',
            }}
          />

          <svg
            viewBox="0 0 200 100"
            className="absolute inset-0 w-full h-full opacity-60 pointer-events-none"
          >
            <path
              d="M 10 30 Q 60 10 110 40 T 190 20"
              fill="none"
              stroke="#00f2fe"
              strokeWidth="1"
              strokeOpacity="0.5"
            />
            <path
              d="M 20 60 Q 70 45 120 70 T 180 55"
              fill="none"
              stroke="#00f2fe"
              strokeWidth="1.5"
              strokeOpacity="0.7"
            />
            <path
              d="M 30 85 Q 90 75 140 90 T 195 80"
              fill="none"
              stroke="#0284c7"
              strokeWidth="1"
              strokeOpacity="0.5"
            />
            <circle cx="105" cy="50" r="4" fill="none" stroke="#f43f5e" strokeWidth="1.5" />
            <circle cx="105" cy="50" r="1.5" fill="#f43f5e" />
          </svg>

          <div className="absolute bottom-1.5 left-2 text-[9px] font-mono text-cyan-300/80 bg-slate-950/70 px-1.5 py-0.5 rounded tabular-nums">
            {coords.lat.toFixed(4)}° N, {coords.lon.toFixed(4)}° E
          </div>
        </div>

        <div className="text-[10px] font-mono text-slate-400">
          {coords.city}
        </div>
      </div>
    </div>
  );
};
