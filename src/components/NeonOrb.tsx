import React, { useEffect, useRef, useState } from 'react';

export type OrbState = 'idle' | 'listening' | 'thinking' | 'speaking';
export type NeonTheme = 'cyan' | 'matrix' | 'synthwave' | 'solar';

interface NeonOrbProps {
  state: OrbState;
  theme?: NeonTheme;
  onClick?: () => void;
  size?: number; // Planet sphere diameter (default ~150-160px)
  interactive?: boolean;
}

const themeConfigs: Record<
  NeonTheme,
  {
    primary: string;
    secondary: string;
    glowColor: string;
    ringColorA: string;
    ringColorB: string;
    planetGradient: string;
    bandColor: string;
    moonColor: string;
    shadow: string;
  }
> = {
  cyan: {
    primary: '#00f2fe',
    secondary: '#0072ff',
    glowColor: 'rgba(0, 242, 254, 0.8)',
    ringColorA: '#00f2fe',
    ringColorB: '#0072ff',
    planetGradient: 'radial-gradient(circle at 35% 30%, #a5f3fc 0%, #00f2fe 30%, #0284c7 65%, #082f49 100%)',
    bandColor: 'rgba(0, 242, 254, 0.25)',
    moonColor: '#67e8f9',
    shadow: '0 0 60px rgba(0, 242, 254, 0.65), 0 0 120px rgba(0, 114, 255, 0.45)',
  },
  matrix: {
    primary: '#34d399',
    secondary: '#059669',
    glowColor: 'rgba(52, 211, 153, 0.8)',
    ringColorA: '#6ee7b7',
    ringColorB: '#047857',
    planetGradient: 'radial-gradient(circle at 35% 30%, #d1fae5 0%, #34d399 30%, #059669 65%, #022c22 100%)',
    bandColor: 'rgba(52, 211, 153, 0.25)',
    moonColor: '#a7f3d0',
    shadow: '0 0 60px rgba(52, 211, 153, 0.65), 0 0 120px rgba(5, 150, 105, 0.45)',
  },
  synthwave: {
    primary: '#e879f9',
    secondary: '#8b5cf6',
    glowColor: 'rgba(232, 121, 249, 0.8)',
    ringColorA: '#f472b6',
    ringColorB: '#7c3aed',
    planetGradient: 'radial-gradient(circle at 35% 30%, #fdf2f8 0%, #e879f9 30%, #9333ea 65%, #2e1065 100%)',
    bandColor: 'rgba(232, 121, 249, 0.25)',
    moonColor: '#fbcfe8',
    shadow: '0 0 60px rgba(232, 121, 249, 0.65), 0 0 120px rgba(139, 92, 246, 0.45)',
  },
  solar: {
    primary: '#fbbf24',
    secondary: '#ea580c',
    glowColor: 'rgba(251, 191, 36, 0.8)',
    ringColorA: '#fde047',
    ringColorB: '#c2410c',
    planetGradient: 'radial-gradient(circle at 35% 30%, #fef3c7 0%, #fbbf24 30%, #d97706 65%, #451a03 100%)',
    bandColor: 'rgba(251, 191, 36, 0.25)',
    moonColor: '#fef08a',
    shadow: '0 0 60px rgba(251, 191, 36, 0.65), 0 0 120px rgba(234, 88, 12, 0.45)',
  },
};

export const NeonOrb: React.FC<NeonOrbProps> = ({
  state = 'idle',
  theme = 'cyan',
  onClick,
  size = 150,
  interactive = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const cfg = themeConfigs[theme];

  // Overall viewport bounds for Saturn + Rings
  const totalWidth = 380;
  const totalHeight = 280;
  const planetRadius = size / 2;

  // Ring dimensions (elliptical projection)
  const ringOuterX = 180;
  const ringOuterY = 62;
  const ringCassiniOutX = 152;
  const ringCassiniOutY = 52;
  const ringCassiniInX = 144;
  const ringCassiniInY = 49;
  const ringInnerX = 105;
  const ringInnerY = 36;

  // Interactive mouse tilt parallax
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: x * 14, y: -y * 14 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  // Canvas particle field: orbital dust particles drifting along Saturn's ring plane
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const particlesCount = 36;
    const dustParticles: Array<{
      angle: number;
      semiMajor: number;
      speed: number;
      size: number;
      alpha: number;
    }> = [];

    // Initialize particles along the ring plane ellipse
    for (let i = 0; i < particlesCount; i++) {
      dustParticles.push({
        angle: Math.random() * Math.PI * 2,
        semiMajor: 105 + Math.random() * 75,
        speed: (0.008 + Math.random() * 0.014) * (Math.random() > 0.4 ? 1 : 1),
        size: 0.8 + Math.random() * 2,
        alpha: 0.3 + Math.random() * 0.7,
      });
    }

    const centerX = totalWidth / 2;
    const centerY = totalHeight / 2;
    const tiltAngle = (-18 * Math.PI) / 180; // Ring plane tilt in 2D
    const cosTilt = Math.cos(tiltAngle);
    const sinTilt = Math.sin(tiltAngle);

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const speedMultiplier =
        state === 'thinking' ? 2.6 : state === 'speaking' ? 1.5 : 1.0;

      for (const p of dustParticles) {
        p.angle += p.speed * speedMultiplier;

        // Position on flattened ellipse (eccentricity)
        const rx = p.semiMajor;
        const ry = p.semiMajor * 0.34; // Tilted aspect
        const rawX = Math.cos(p.angle) * rx;
        const rawY = Math.sin(p.angle) * ry;

        // Rotate by tilt angle
        const rotX = rawX * cosTilt - rawY * sinTilt;
        const rotY = rawX * sinTilt + rawY * cosTilt;

        const px = centerX + rotX;
        const py = centerY + rotY;

        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fillStyle = cfg.primary;
        ctx.globalAlpha = p.alpha;
        ctx.shadowBlur = 6;
        ctx.shadowColor = cfg.primary;
        ctx.fill();
      }

      ctx.globalAlpha = 1.0;
      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [state, theme, cfg]);

  const cx = totalWidth / 2;
  const cy = totalHeight / 2;

  // Unique SVG clip-paths for 3D occlusion:
  // Rear rings pass BEHIND the planet (drawn first)
  // Front rings pass IN FRONT OF the planet (drawn last, clipped to bottom half)
  const ringTiltDeg = -16;

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={interactive ? onClick : undefined}
      role={interactive ? 'button' : 'presentation'}
      tabIndex={interactive ? 0 : -1}
      aria-label={`NEON Satürn - Durum: ${state}`}
      className="relative flex items-center justify-center select-none cursor-pointer group transition-transform duration-300 ease-out"
      style={{
        width: totalWidth,
        height: totalHeight,
        transform: `perspective(800px) rotateY(${tilt.x}deg) rotateX(${tilt.y}deg)`,
      }}
    >
      {/* Background Canvas: Dust and Ice Particles along Ring Plane */}
      <canvas
        ref={canvasRef}
        width={totalWidth}
        height={totalHeight}
        className="absolute inset-0 pointer-events-none z-0"
      />

      {/* SVG Layer: Saturn and 3D Layered Rings */}
      <svg
        viewBox={`0 0 ${totalWidth} ${totalHeight}`}
        className="w-full h-full overflow-visible z-10"
      >
        <defs>
          {/* Radial glow filter */}
          <filter id="neonGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="8" result="blur1" />
            <feGaussianBlur stdDeviation="18" result="blur2" />
            <feMerge>
              <feMergeNode in="blur2" />
              <feMergeNode in="blur1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Planet shading gradient */}
          <radialGradient id="saturnSphere" cx="35%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="25%" stopColor={cfg.primary} stopOpacity="1" />
            <stop offset="60%" stopColor={cfg.secondary} stopOpacity="1" />
            <stop offset="90%" stopColor="#082f49" stopOpacity="1" />
            <stop offset="100%" stopColor="#020617" stopOpacity="1" />
          </radialGradient>

          {/* Planetary rings linear/conic neon gradients */}
          <linearGradient id="ringGradA" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={cfg.ringColorB} stopOpacity="0.2" />
            <stop offset="20%" stopColor={cfg.ringColorA} stopOpacity="0.85" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="80%" stopColor={cfg.ringColorA} stopOpacity="0.85" />
            <stop offset="100%" stopColor={cfg.ringColorB} stopOpacity="0.2" />
          </linearGradient>

          <linearGradient id="ringGradB" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={cfg.ringColorA} stopOpacity="0.9" />
            <stop offset="40%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="70%" stopColor={cfg.ringColorB} stopOpacity="0.95" />
            <stop offset="100%" stopColor={cfg.ringColorA} stopOpacity="0.8" />
          </linearGradient>

          {/* Clip path for the FRONT half of the rings (y >= cy) */}
          <clipPath id="frontRingsClip">
            <rect x="0" y={cy - 2} width={totalWidth} height={totalHeight} />
          </clipPath>

          {/* Clip path for the REAR half of the rings (y <= cy + 4) */}
          <clipPath id="rearRingsClip">
            <rect x="0" y="0" width={totalWidth} height={cy + 4} />
          </clipPath>

          {/* Shadow of Saturn cast onto the rear rings */}
          <radialGradient id="planetShadowOnRings" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#020617" stopOpacity="0.95" />
            <stop offset="70%" stopColor="#020617" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#020617" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* ========================================================
            LAYER 1: REAR HALF OF SATURN'S RINGS (Passes Behind Planet)
           ======================================================== */}
        <g
          transform={`rotate(${ringTiltDeg} ${cx} ${cy})`}
          clipPath="url(#rearRingsClip)"
          filter="url(#neonGlow)"
        >
          {/* Ring C (Crepe Ring - Inner) */}
          <ellipse
            cx={cx}
            cy={cy}
            rx={ringInnerX + 16}
            ry={ringInnerY + 5}
            fill="none"
            stroke={cfg.ringColorA}
            strokeWidth="8"
            strokeOpacity="0.2"
          />

          {/* Ring B (Dense Brilliant Main Ring) */}
          <ellipse
            cx={cx}
            cy={cy}
            rx={(ringCassiniInX + ringInnerX) / 2}
            ry={(ringCassiniInY + ringInnerY) / 2}
            fill="none"
            stroke="url(#ringGradB)"
            strokeWidth={ringCassiniInX - ringInnerX}
            strokeOpacity="0.85"
          />

          {/* Cassini Division Gap (Visual boundary) */}
          <ellipse
            cx={cx}
            cy={cy}
            rx={(ringCassiniOutX + ringCassiniInX) / 2}
            ry={(ringCassiniOutY + ringCassiniInY) / 2}
            fill="none"
            stroke="#0b0f19"
            strokeWidth="5"
            strokeOpacity="0.9"
          />

          {/* Ring A (Outer Ring) */}
          <ellipse
            cx={cx}
            cy={cy}
            rx={(ringOuterX + ringCassiniOutX) / 2}
            ry={(ringOuterY + ringCassiniOutY) / 2}
            fill="none"
            stroke="url(#ringGradA)"
            strokeWidth={ringOuterX - ringCassiniOutX}
            strokeOpacity="0.75"
          />

          {/* Encke Division fine line */}
          <ellipse
            cx={cx}
            cy={cy}
            rx={ringOuterX - 7}
            ry={ringOuterY - 2.5}
            fill="none"
            stroke="#0b0f19"
            strokeWidth="1.2"
            strokeOpacity="0.7"
          />

          {/* Planet's shadow cast onto the back rings */}
          <ellipse
            cx={cx + 10}
            cy={cy - 20}
            rx={planetRadius * 0.9}
            ry={planetRadius * 0.65}
            fill="url(#planetShadowOnRings)"
          />
        </g>

        {/* ========================================================
            LAYER 2: SATURN'S PLANETARY SPHERE (Globe in Center)
           ======================================================== */}
        <g>
          {/* Outer Atmospheric Aura Glow */}
          <circle
            cx={cx}
            cy={cy}
            r={planetRadius + 6}
            fill="none"
            stroke={cfg.primary}
            strokeWidth="6"
            strokeOpacity={state === 'speaking' ? '0.7' : '0.4'}
            filter="url(#neonGlow)"
            className={state === 'speaking' ? 'animate-pulse' : ''}
          />

          {/* Planet Spherical Body */}
          <circle
            cx={cx}
            cy={cy}
            r={planetRadius}
            fill="url(#saturnSphere)"
            filter="drop-shadow(0 0 25px rgba(0, 242, 254, 0.5))"
          />

          {/* Atmospheric Latitudinal Cloud Bands (Curved along equator) */}
          <g opacity={state === 'speaking' ? '0.85' : '0.55'}>
            {/* Equatorial Bright Band */}
            <path
              d={`M ${cx - planetRadius + 4} ${cy - 8} Q ${cx} ${cy - 2} ${cx + planetRadius - 4} ${cy - 8}`}
              fill="none"
              stroke="#ffffff"
              strokeWidth="5"
              strokeOpacity="0.4"
            />
            {/* Southern Dark Band */}
            <path
              d={`M ${cx - planetRadius + 14} ${cy + 16} Q ${cx} ${cy + 22} ${cx + planetRadius - 14} ${cy + 16}`}
              fill="none"
              stroke={cfg.secondary}
              strokeWidth="9"
              strokeOpacity="0.5"
            />
            {/* Northern Temperate Band */}
            <path
              d={`M ${cx - planetRadius + 16} ${cy - 28} Q ${cx} ${cy - 22} ${cx + planetRadius - 16} ${cy - 28}`}
              fill="none"
              stroke={cfg.primary}
              strokeWidth="6"
              strokeOpacity="0.35"
            />
            {/* Deep South Sub-polar Band */}
            <path
              d={`M ${cx - planetRadius + 32} ${cy + 38} Q ${cx} ${cy + 43} ${cx + planetRadius - 32} ${cy + 38}`}
              fill="none"
              stroke={cfg.primary}
              strokeWidth="4"
              strokeOpacity="0.3"
            />
          </g>

          {/* Saturn's Iconic North Polar Hexagonal Storm Vortex */}
          <polygon
            points={`
              ${cx},${cy - planetRadius + 6}
              ${cx + 8},${cy - planetRadius + 10}
              ${cx + 8},${cy - planetRadius + 18}
              ${cx},${cy - planetRadius + 22}
              ${cx - 8},${cy - planetRadius + 18}
              ${cx - 8},${cy - planetRadius + 10}
            `}
            fill={cfg.primary}
            fillOpacity={state === 'thinking' ? '0.9' : '0.45'}
            stroke="#ffffff"
            strokeWidth="1"
            className={state === 'thinking' ? 'animate-spin' : ''}
            style={{ transformOrigin: `${cx}px ${cy - planetRadius + 14}px` }}
          />

          {/* Curved Ring Shadow cast ONTO the planet surface */}
          <path
            d={`M ${cx - planetRadius + 6} ${cy + 4} Q ${cx} ${cy + 12} ${cx + planetRadius - 6} ${cy + 4} Q ${cx} ${cy + 19} ${cx - planetRadius + 6} ${cy + 4}`}
            fill="#020617"
            fillOpacity="0.65"
          />

          {/* Specular Spherical Highlight on Top-Left */}
          <ellipse
            cx={cx - planetRadius * 0.4}
            cy={cy - planetRadius * 0.45}
            rx={planetRadius * 0.3}
            ry={planetRadius * 0.22}
            fill="#ffffff"
            fillOpacity="0.55"
            transform={`rotate(-22 ${cx - planetRadius * 0.4} ${cy - planetRadius * 0.45})`}
          />

          {/* Dynamic Core Glow for Thinking / Speaking states */}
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
              style={{ transformOrigin: `${cx}px ${cy}px`, animationDuration: '4s' }}
            />
          )}
        </g>

        {/* ========================================================
            LAYER 3: FRONT HALF OF SATURN'S RINGS (Passes in Front)
           ======================================================== */}
        <g
          transform={`rotate(${ringTiltDeg} ${cx} ${cy})`}
          clipPath="url(#frontRingsClip)"
          filter="url(#neonGlow)"
        >
          {/* Ring C (Crepe Ring - Inner) */}
          <ellipse
            cx={cx}
            cy={cy}
            rx={ringInnerX + 16}
            ry={ringInnerY + 5}
            fill="none"
            stroke={cfg.ringColorA}
            strokeWidth="8"
            strokeOpacity="0.35"
          />

          {/* Ring B (Dense Brilliant Main Ring) */}
          <ellipse
            cx={cx}
            cy={cy}
            rx={(ringCassiniInX + ringInnerX) / 2}
            ry={(ringCassiniInY + ringInnerY) / 2}
            fill="none"
            stroke="url(#ringGradB)"
            strokeWidth={ringCassiniInX - ringInnerX}
            strokeOpacity="0.95"
          />

          {/* Cassini Division Gap (Visual boundary) */}
          <ellipse
            cx={cx}
            cy={cy}
            rx={(ringCassiniOutX + ringCassiniInX) / 2}
            ry={(ringCassiniOutY + ringCassiniInY) / 2}
            fill="none"
            stroke="#0b0f19"
            strokeWidth="5"
            strokeOpacity="0.9"
          />

          {/* Ring A (Outer Ring) */}
          <ellipse
            cx={cx}
            cy={cy}
            rx={(ringOuterX + ringCassiniOutX) / 2}
            ry={(ringOuterY + ringCassiniOutY) / 2}
            fill="none"
            stroke="url(#ringGradA)"
            strokeWidth={ringOuterX - ringCassiniOutX}
            strokeOpacity="0.85"
          />

          {/* Encke Division fine line */}
          <ellipse
            cx={cx}
            cy={cy}
            rx={ringOuterX - 7}
            ry={ringOuterY - 2.5}
            fill="none"
            stroke="#0b0f19"
            strokeWidth="1.2"
            strokeOpacity="0.7"
          />
        </g>

        {/* ========================================================
            LAYER 4: ORBITING CYBER-MOON (Titan / Cyber Satellite)
           ======================================================== */}
        <g className="animate-spin" style={{ transformOrigin: `${cx}px ${cy}px`, animationDuration: '14s' }}>
          <circle
            cx={cx + ringOuterX + 16}
            cy={cy - 12}
            r="4.5"
            fill={cfg.moonColor}
            filter="drop-shadow(0 0 6px #00f2fe)"
          />
          <circle
            cx={cx + ringOuterX + 16}
            cy={cy - 12}
            r="8"
            fill="none"
            stroke={cfg.moonColor}
            strokeWidth="1"
            strokeOpacity="0.5"
            className="animate-ping"
            style={{ animationDuration: '3s' }}
          />
        </g>
      </svg>

      {/* Floating State Hint */}
      {interactive && (
        <div className="absolute -bottom-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-xs text-cyan-300/80 pointer-events-none whitespace-nowrap bg-slate-900/80 px-2.5 py-1 rounded-full border border-slate-800">
          {state === 'speaking' ? 'Durdurmak için tıkla' : 'Konuşmak için Satürn’e tıkla'}
        </div>
      )}
    </div>
  );
};
