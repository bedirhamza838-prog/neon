import React, { useEffect, useRef, useState } from 'react';
import { OrbState, NeonTheme } from './NeonOrb';

interface JarvisCoreProps {
  state: OrbState;
  theme?: NeonTheme;
  activeSpeechText: string;
  lastUserText: string;
  onClick: () => void;
  isListening: boolean;
  isSpeaking: boolean;
}

const themeColors: Record<NeonTheme, { primary: string; secondary: string }> = {
  cyan: { primary: '#00f2fe', secondary: '#0072ff' },
  matrix: { primary: '#34d399', secondary: '#059669' },
  synthwave: { primary: '#e879f9', secondary: '#8b5cf6' },
  solar: { primary: '#fbbf24', secondary: '#ea580c' },
};

export const JarvisCore: React.FC<JarvisCoreProps> = ({
  state,
  theme = 'cyan',
  activeSpeechText,
  lastUserText,
  onClick,
  isListening,
  isSpeaking,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  // Planetary Geometry
  const width = 380;
  const height = 300;
  const cx = width / 2;
  const cy = height / 2 - 10;
  const planetRadius = 66; // 132px diameter globe

  // Saturn Ring Dimensions (flattened 3D elliptical projection)
  const ringOuterX = 175;
  const ringOuterY = 60;
  const ringCassiniOutX = 146;
  const ringCassiniOutY = 50;
  const ringCassiniInX = 138;
  const ringCassiniInY = 47;
  const ringInnerX = 96;
  const ringInnerY = 33;
  const ringTiltDeg = -17; // Tilted angle of Saturn's rings

  const activePalette = isListening
    ? { primary: '#34d399', secondary: '#059669' }
    : themeColors[theme];

  // Parallax mouse tilt
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: x * 15, y: -y * 15 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  // Ring dust & orbital ice particles (rotating continuously)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const pCount = 38;
    const particles: Array<{
      angle: number;
      semiMajor: number;
      speed: number;
      size: number;
      alpha: number;
    }> = [];

    for (let i = 0; i < pCount; i++) {
      particles.push({
        angle: Math.random() * Math.PI * 2,
        semiMajor: 98 + Math.random() * 78,
        speed: (0.012 + Math.random() * 0.018),
        size: 0.9 + Math.random() * 2,
        alpha: 0.35 + Math.random() * 0.65,
      });
    }

    const tiltRad = (ringTiltDeg * Math.PI) / 180;
    const cosTilt = Math.cos(tiltRad);
    const sinTilt = Math.sin(tiltRad);

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const speedMult = state === 'thinking' ? 3.0 : state === 'speaking' ? 1.6 : 1.1;

      for (const p of particles) {
        p.angle += p.speed * speedMult * 0.7;
        const rx = p.semiMajor;
        const ry = p.semiMajor * 0.34;
        const rawX = Math.cos(p.angle) * rx;
        const rawY = Math.sin(p.angle) * ry;

        const rotX = rawX * cosTilt - rawY * sinTilt;
        const rotY = rawX * sinTilt + rawY * cosTilt;

        const px = cx + rotX;
        const py = cy + rotY;

        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fillStyle = activePalette.primary;
        ctx.globalAlpha = p.alpha;
        ctx.shadowBlur = 6;
        ctx.shadowColor = activePalette.primary;
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [state, isListening, theme, cx, cy, activePalette.primary]);

  const primaryColor = activePalette.primary;
  const secondaryColor = activePalette.secondary;

  // Dynamic ring rotation speed class
  const ringSpinDuration = state === 'thinking' ? '5s' : state === 'speaking' ? '10s' : '18s';

  return (
    <div className="relative flex flex-col items-center justify-center w-full max-w-xl mx-auto py-1 select-none">
      {/* 3D Interactive Rotating Saturn Container */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={onClick}
        className="relative flex items-center justify-center cursor-pointer group transition-transform duration-300 ease-out"
        style={{
          width,
          height,
          transform: `perspective(900px) rotateY(${tilt.x}deg) rotateX(${tilt.y}deg)`,
        }}
        title="Konuşmak için Satürn'e tıkla"
      >
        {/* Orbital Ice & Dust Canvas */}
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          className="absolute inset-0 pointer-events-none z-0"
        />

        {/* Ambient Atmospheric Deep Bloom */}
        <div
          className="absolute rounded-full pointer-events-none transition-all duration-700"
          style={{
            width: planetRadius * 3,
            height: planetRadius * 3,
            background: isListening
              ? 'radial-gradient(circle, rgba(52,211,153,0.3) 0%, rgba(16,185,129,0.1) 50%, transparent 70%)'
              : 'radial-gradient(circle, rgba(0,242,254,0.3) 0%, rgba(0,114,255,0.12) 50%, transparent 70%)',
            filter: 'blur(30px)',
            transform: isSpeaking ? 'scale(1.25)' : 'scale(1)',
          }}
        />

        {/* ========================================================
            SVG SATURN: REAR RINGS + ROTATING PLANET GLOBE + FRONT RINGS
           ======================================================== */}
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full overflow-visible z-10 pointer-events-none"
        >
          <defs>
            {/* Soft Neon Glow Filter */}
            <filter id="saturnGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="6" result="blur1" />
              <feGaussianBlur stdDeviation="14" result="blur2" />
              <feMerge>
                <feMergeNode in="blur2" />
                <feMergeNode in="blur1" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* 3D Planet Shading: Light source at top-left, deep shadow at bottom-right */}
            <radialGradient id="saturnGlobeGrad" cx="35%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="22%" stopColor={primaryColor} stopOpacity="1" />
              <stop offset="55%" stopColor={secondaryColor} stopOpacity="1" />
              <stop offset="85%" stopColor="#082f49" stopOpacity="1" />
              <stop offset="100%" stopColor="#020617" stopOpacity="1" />
            </radialGradient>

            {/* Saturn Ring Gradients */}
            <linearGradient id="saturnRingA" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={secondaryColor} stopOpacity="0.25" />
              <stop offset="20%" stopColor={primaryColor} stopOpacity="0.85" />
              <stop offset="50%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="80%" stopColor={primaryColor} stopOpacity="0.85" />
              <stop offset="100%" stopColor={secondaryColor} stopOpacity="0.25" />
            </linearGradient>

            <linearGradient id="saturnRingB" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={primaryColor} stopOpacity="0.9" />
              <stop offset="40%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="70%" stopColor={secondaryColor} stopOpacity="0.95" />
              <stop offset="100%" stopColor={primaryColor} stopOpacity="0.8" />
            </linearGradient>

            {/* Planet Globe Clip to keep cloud rotation strictly inside the sphere */}
            <clipPath id="planetGlobeClip">
              <circle cx={cx} cy={cy} r={planetRadius} />
            </clipPath>

            {/* Cut-off clips: Rear rings pass BEHIND planet, Front rings pass IN FRONT */}
            <clipPath id="saturnRearRingsClip">
              <rect x="0" y="0" width={width} height={cy + 4} />
            </clipPath>

            <clipPath id="saturnFrontRingsClip">
              <rect x="0" y={cy - 2} width={width} height={height} />
            </clipPath>

            {/* Planet shadow cast onto rear rings */}
            <radialGradient id="saturnPlanetShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#020617" stopOpacity="0.95" />
              <stop offset="70%" stopColor="#020617" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#020617" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* ======================================================
              1. REAR RINGS (Behind the Planet)
             ====================================================== */}
          <g
            transform={`rotate(${ringTiltDeg} ${cx} ${cy})`}
            clipPath="url(#saturnRearRingsClip)"
            filter="url(#saturnGlow)"
          >
            {/* Crepe Ring C (Inner) */}
            <ellipse
              cx={cx}
              cy={cy}
              rx={ringInnerX + 14}
              ry={ringInnerY + 5}
              fill="none"
              stroke={primaryColor}
              strokeWidth="7"
              strokeOpacity="0.25"
            />

            {/* Dense Bright B-Ring */}
            <ellipse
              cx={cx}
              cy={cy}
              rx={(ringCassiniInX + ringInnerX) / 2}
              ry={(ringCassiniInY + ringInnerY) / 2}
              fill="none"
              stroke="url(#saturnRingB)"
              strokeWidth={ringCassiniInX - ringInnerX}
              strokeOpacity="0.85"
            />

            {/* Rotating Ring Micro-Spokes (giving clear visible spinning motion) */}
            <g
              className="animate-spin"
              style={{
                transformOrigin: `${cx}px ${cy}px`,
                animationDuration: ringSpinDuration,
              }}
            >
              <ellipse
                cx={cx}
                cy={cy}
                rx={(ringCassiniInX + ringInnerX) / 2}
                ry={(ringCassiniInY + ringInnerY) / 2}
                fill="none"
                stroke="#ffffff"
                strokeWidth={ringCassiniInX - ringInnerX - 4}
                strokeDasharray="14 32 8 40"
                strokeOpacity="0.45"
              />
            </g>

            {/* Cassini Division Gap */}
            <ellipse
              cx={cx}
              cy={cy}
              rx={(ringCassiniOutX + ringCassiniInX) / 2}
              ry={(ringCassiniOutY + ringCassiniInY) / 2}
              fill="none"
              stroke="#080d16"
              strokeWidth="5"
              strokeOpacity="0.95"
            />

            {/* Outer A-Ring */}
            <ellipse
              cx={cx}
              cy={cy}
              rx={(ringOuterX + ringCassiniOutX) / 2}
              ry={(ringOuterY + ringCassiniOutY) / 2}
              fill="none"
              stroke="url(#saturnRingA)"
              strokeWidth={ringOuterX - ringCassiniOutX}
              strokeOpacity="0.8"
            />

            {/* Outer A-Ring Spinning Texture Dashes */}
            <g
              className="animate-spin"
              style={{
                transformOrigin: `${cx}px ${cy}px`,
                animationDuration: ringSpinDuration,
              }}
            >
              <ellipse
                cx={cx}
                cy={cy}
                rx={(ringOuterX + ringCassiniOutX) / 2}
                ry={(ringOuterY + ringCassiniOutY) / 2}
                fill="none"
                stroke="#ffffff"
                strokeWidth="2"
                strokeDasharray="20 45 10 35"
                strokeOpacity="0.4"
              />
            </g>

            {/* Planet shadow cast on rear rings */}
            <ellipse
              cx={cx + 8}
              cy={cy - 18}
              rx={planetRadius * 0.9}
              ry={planetRadius * 0.65}
              fill="url(#saturnPlanetShadow)"
            />
          </g>

          {/* ======================================================
              2. SATURN PLANET GLOBE (Middle Layer with Spinning Clouds)
             ====================================================== */}
          <g>
            {/* Atmosphere Halo Glow */}
            <circle
              cx={cx}
              cy={cy}
              r={planetRadius + 5}
              fill="none"
              stroke={primaryColor}
              strokeWidth="5"
              strokeOpacity={isSpeaking ? '0.7' : '0.4'}
              filter="url(#saturnGlow)"
              className={isSpeaking ? 'animate-pulse' : ''}
            />

            {/* Planet Base Spherical Body */}
            <circle
              cx={cx}
              cy={cy}
              r={planetRadius}
              fill="url(#saturnGlobeGrad)"
              filter="drop-shadow(0 0 25px rgba(0, 242, 254, 0.5))"
            />

            {/* Active Rotating Atmospheric Gas Cloud Bands */}
            <g clipPath="url(#planetGlobeClip)">
              <g className="animate-saturn-clouds">
                {/* Flowing Equatorial Band 1 */}
                <path
                  d={`M ${cx - planetRadius - 40} ${cy - 8} Q ${cx} ${cy - 2} ${cx + planetRadius + 40} ${cy - 8}`}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="6"
                  strokeOpacity="0.45"
                />
                {/* Southern Dark Storm Band */}
                <path
                  d={`M ${cx - planetRadius - 40} ${cy + 15} Q ${cx} ${cy + 22} ${cx + planetRadius + 40} ${cy + 15}`}
                  fill="none"
                  stroke={secondaryColor}
                  strokeWidth="9"
                  strokeOpacity="0.55"
                />
                {/* Northern Temperate Cloud Stream */}
                <path
                  d={`M ${cx - planetRadius - 40} ${cy - 25} Q ${cx} ${cy - 19} ${cx + planetRadius + 40} ${cy - 25}`}
                  fill="none"
                  stroke={primaryColor}
                  strokeWidth="6"
                  strokeOpacity="0.4"
                />
                {/* Southern Sub-polar Current */}
                <path
                  d={`M ${cx - planetRadius - 40} ${cy + 36} Q ${cx} ${cy + 42} ${cx + planetRadius + 40} ${cy + 36}`}
                  fill="none"
                  stroke={primaryColor}
                  strokeWidth="4"
                  strokeOpacity="0.35"
                />
                {/* High-speed white cloud swirl */}
                <ellipse
                  cx={cx - 15}
                  cy={cy + 8}
                  rx="16"
                  ry="4"
                  fill="#ffffff"
                  fillOpacity="0.4"
                />
              </g>
            </g>

            {/* Saturn's Iconic North Polar Hexagon Vortex (Rotating) */}
            <polygon
              points={`
                ${cx},${cy - planetRadius + 5}
                ${cx + 7},${cy - planetRadius + 9}
                ${cx + 7},${cy - planetRadius + 16}
                ${cx},${cy - planetRadius + 20}
                ${cx - 7},${cy - planetRadius + 16}
                ${cx - 7},${cy - planetRadius + 9}
              `}
              fill={primaryColor}
              fillOpacity={state === 'thinking' ? '0.9' : '0.6'}
              stroke="#ffffff"
              strokeWidth="1"
              className="animate-spin"
              style={{
                transformOrigin: `${cx}px ${cy - planetRadius + 13}px`,
                animationDuration: state === 'thinking' ? '2s' : '8s',
              }}
            />

            {/* Curved Ring Shadow Cast ONTO the Planet Globe */}
            <path
              d={`M ${cx - planetRadius + 5} ${cy + 3} Q ${cx} ${cy + 10} ${cx + planetRadius - 5} ${cy + 3} Q ${cx} ${cy + 17} ${cx - planetRadius + 5} ${cy + 3}`}
              fill="#020617"
              fillOpacity="0.65"
            />

            {/* Specular Highlight on Top-Left */}
            <ellipse
              cx={cx - planetRadius * 0.4}
              cy={cy - planetRadius * 0.45}
              rx={planetRadius * 0.3}
              ry={planetRadius * 0.22}
              fill="#ffffff"
              fillOpacity="0.55"
              transform={`rotate(-22 ${cx - planetRadius * 0.4} ${cy - planetRadius * 0.45})`}
            />

            {/* Thinking / Neural Resonance Pulse */}
            {state === 'thinking' && (
              <circle
                cx={cx}
                cy={cy}
                r={planetRadius * 0.85}
                fill="none"
                stroke="#ffffff"
                strokeWidth="2"
                strokeDasharray="6 8"
                className="animate-spin"
                style={{ transformOrigin: `${cx}px ${cy}px`, animationDuration: '3s' }}
              />
            )}
          </g>

          {/* ======================================================
              3. FRONT RINGS (Pass in Front of the Planet - Rotating)
             ====================================================== */}
          <g
            transform={`rotate(${ringTiltDeg} ${cx} ${cy})`}
            clipPath="url(#saturnFrontRingsClip)"
            filter="url(#saturnGlow)"
          >
            {/* Crepe Ring C (Inner) */}
            <ellipse
              cx={cx}
              cy={cy}
              rx={ringInnerX + 14}
              ry={ringInnerY + 5}
              fill="none"
              stroke={primaryColor}
              strokeWidth="7"
              strokeOpacity="0.35"
            />

            {/* Dense Bright B-Ring */}
            <ellipse
              cx={cx}
              cy={cy}
              rx={(ringCassiniInX + ringInnerX) / 2}
              ry={(ringCassiniInY + ringInnerY) / 2}
              fill="none"
              stroke="url(#saturnRingB)"
              strokeWidth={ringCassiniInX - ringInnerX}
              strokeOpacity="0.95"
            />

            {/* Rotating Ring Micro-Spokes on Front Half */}
            <g
              className="animate-spin"
              style={{
                transformOrigin: `${cx}px ${cy}px`,
                animationDuration: ringSpinDuration,
              }}
            >
              <ellipse
                cx={cx}
                cy={cy}
                rx={(ringCassiniInX + ringInnerX) / 2}
                ry={(ringCassiniInY + ringInnerY) / 2}
                fill="none"
                stroke="#ffffff"
                strokeWidth={ringCassiniInX - ringInnerX - 4}
                strokeDasharray="14 32 8 40"
                strokeOpacity="0.5"
              />
            </g>

            {/* Cassini Division Gap */}
            <ellipse
              cx={cx}
              cy={cy}
              rx={(ringCassiniOutX + ringCassiniInX) / 2}
              ry={(ringCassiniOutY + ringCassiniInY) / 2}
              fill="none"
              stroke="#080d16"
              strokeWidth="5"
              strokeOpacity="0.95"
            />

            {/* Outer A-Ring */}
            <ellipse
              cx={cx}
              cy={cy}
              rx={(ringOuterX + ringCassiniOutX) / 2}
              ry={(ringOuterY + ringCassiniOutY) / 2}
              fill="none"
              stroke="url(#saturnRingA)"
              strokeWidth={ringOuterX - ringCassiniOutX}
              strokeOpacity="0.85"
            />

            {/* Outer A-Ring Rotating Dashes */}
            <g
              className="animate-spin"
              style={{
                transformOrigin: `${cx}px ${cy}px`,
                animationDuration: ringSpinDuration,
              }}
            >
              <ellipse
                cx={cx}
                cy={cy}
                rx={(ringOuterX + ringCassiniOutX) / 2}
                ry={(ringOuterY + ringCassiniOutY) / 2}
                fill="none"
                stroke="#ffffff"
                strokeWidth="2"
                strokeDasharray="20 45 10 35"
                strokeOpacity="0.45"
              />
            </g>
          </g>

          {/* ======================================================
              4. CONTINUOUSLY ORBITING CYBER-MOON (Titan)
             ====================================================== */}
          <g
            className="animate-spin"
            style={{
              transformOrigin: `${cx}px ${cy}px`,
              animationDuration: state === 'thinking' ? '5s' : '14s',
            }}
          >
            <circle
              cx={cx + ringOuterX + 14}
              cy={cy - 10}
              r="4.5"
              fill={primaryColor}
              filter="drop-shadow(0 0 6px #ffffff)"
            />
            <circle
              cx={cx + ringOuterX + 14}
              cy={cy - 10}
              r="8"
              fill="none"
              stroke={primaryColor}
              strokeWidth="1"
              strokeOpacity="0.6"
              className="animate-ping"
              style={{ animationDuration: '2.5s' }}
            />
          </g>
        </svg>

        {/* Hover Hint */}
        <div className="absolute -bottom-1 opacity-0 group-hover:opacity-100 transition-opacity text-[11px] text-cyan-300 font-mono tracking-wider pointer-events-none bg-slate-900/80 px-2.5 py-0.5 rounded-full border border-cyan-500/30">
          {isSpeaking ? 'Susturmak için tıkla' : 'Konuşmak için Satürn’e tıkla'}
        </div>
      </div>

      {/* Center Dialogue Transcript ("Efendim Hamza bey?") */}
      <div className="text-center mt-1 px-4 max-w-lg min-h-[65px] flex flex-col items-center justify-center">
        {lastUserText && (
          <div className="text-xs text-slate-500 mb-0.5 font-mono tracking-wide">
            › {lastUserText}
          </div>
        )}

        <div className="text-base sm:text-lg font-medium text-slate-100 tracking-wide drop-shadow-md leading-relaxed transition-all">
          {activeSpeechText || 'Efendim Hamza bey?'}
        </div>

        <div className="text-xs text-slate-400 mt-1 font-mono tracking-wider">
          {isListening
            ? '● Sizi dinliyorum Hamza bey, konuşun...'
            : isSpeaking
            ? '● NEON konuşuyor...'
            : 'sohbetinizi bekliyorum'}
        </div>
      </div>
    </div>
  );
};
