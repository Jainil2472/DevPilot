import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import DevPilotLogo from './DevPilotLogo';

interface DevPilotLoaderProps {
  /** Main status text shown below the spinner */
  message?: string;
  /** Optional secondary mono/technical subtext */
  subMessage?: string;
  /** If true, covers the entire viewport with a blurred backdrop. If false, fills its parent container. */
  fullScreen?: boolean;
  className?: string;
}

export const DevPilotLoader: React.FC<DevPilotLoaderProps> = ({
  message = 'Syncing workspace...',
  subMessage = 'Fetching latest data from DevPilot Engine',
  fullScreen = false,
  className = '',
}) => {
  const loaderRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Smooth entrance
      gsap.fromTo(
        '.loader-card',
        { opacity: 0, scale: 0.94, y: 10 },
        { opacity: 1, scale: 1, y: 0, duration: 0.35, ease: 'power3.out' }
      );

      // 2. Outer glowing ring rotates clockwise continuously
      gsap.to('.loader-ring-outer', {
        rotation: 360,
        duration: 2.2,
        repeat: -1,
        ease: 'none',
        transformOrigin: '50% 50%',
      });

      // 3. Inner dashed ring rotates counter-clockwise for depth
      gsap.to('.loader-ring-inner', {
        rotation: -360,
        duration: 3.4,
        repeat: -1,
        ease: 'none',
        transformOrigin: '50% 50%',
      });

      // 4. Gentle breathing pulse on the center logo & aura
      gsap.to('.loader-logo-pulse', {
        scale: 1.07,
        duration: 1.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      // 5. Indeterminate neon scanner bar sweeping left-to-right
      gsap.fromTo(
        '.loader-progress-beam',
        { xPercent: -120 },
        {
          xPercent: 280,
          duration: 1.4,
          repeat: -1,
          ease: 'power2.inOut',
        }
      );
    }, loaderRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={loaderRef}
      role="status"
      aria-live="polite"
      className={`${
        fullScreen
          ? 'fixed inset-0 z-50 bg-[#050508]/85 backdrop-blur-md'
          : 'relative w-full min-h-[360px] rounded-2xl bg-[#090811]/70 border border-white/[0.06]'
      } flex items-center justify-center p-6 select-none overflow-hidden ${className}`}
    >
      {/* Subtle Ambient Purple Backlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-72 h-72 rounded-full bg-purple-600/20 blur-3xl"
      />

      {/* Center Glassmorphic Loader Core */}
      <div className="loader-card relative z-10 flex flex-col items-center text-center max-w-xs w-full">
        {/* Orbital Rings + Center DevPilot Logo */}
        <div className="relative w-24 h-24 flex items-center justify-center mb-6">
          {/* Outer Gradient Arc Ring */}
          <svg
            viewBox="0 0 100 100"
            className="loader-ring-outer absolute inset-0 w-full h-full drop-shadow-[0_0_12px_rgba(168,85,247,0.65)]"
            fill="none"
          >
            <defs>
              <linearGradient id="loader-arc-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#E9D5FF" />
                <stop offset="50%" stopColor="#A855F7" />
                <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
              </linearGradient>
            </defs>
            <circle
              cx="50"
              cy="50"
              r="44"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="2.5"
            />
            <circle
              cx="50"
              cy="50"
              r="44"
              stroke="url(#loader-arc-grad)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="110 170"
            />
          </svg>

          {/* Inner Counter-Rotating Dashed Ring */}
          <svg
            viewBox="0 0 100 100"
            className="loader-ring-inner absolute inset-2 w-[calc(100%-16px)] h-[calc(100%-16px)]"
            fill="none"
          >
            <circle
              cx="50"
              cy="50"
              r="42"
              stroke="rgba(192,132,252,0.35)"
              strokeWidth="1.5"
              strokeDasharray="6 10"
            />
          </svg>

          {/* Center Icon-Only DevPilot Logo */}
          <div className="loader-logo-pulse relative z-10">
            <DevPilotLogo size={28} showText={false} autoPlayInterval={0} />
          </div>
        </div>

        {/* Status Message */}
        <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
          {message}
        </h3>

        {subMessage && (
          <p className="text-[11px] font-mono text-zinc-400 mt-1">
            {subMessage}
          </p>
        )}

        {/* Indeterminate Neon Scanner Bar */}
        <div className="mt-5 w-48 h-1 rounded-full bg-white/[0.07] overflow-hidden relative">
          <div className="loader-progress-beam h-full w-2/5 rounded-full bg-gradient-to-r from-transparent via-purple-400 to-indigo-400 shadow-[0_0_12px_#a855f7]" />
        </div>
      </div>
    </div>
  );
};

export default DevPilotLoader;