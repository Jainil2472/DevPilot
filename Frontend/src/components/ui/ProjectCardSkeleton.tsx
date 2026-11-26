import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface ProjectCardSkeletonProps {
  /** Number of skeleton cards to render (default: 4) */
  count?: number;
  /** 'dashboard' matches DashboardPage cards; 'discovery' matches ProjectDiscoveryPage cards */
  variant?: 'dashboard' | 'discovery';
  className?: string;
}

export const ProjectCardSkeleton: React.FC<ProjectCardSkeletonProps> = ({
  count = 4,
  variant = 'dashboard',
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Soft staggered entrance for the skeleton cards
      gsap.fromTo(
        '.dp-skeleton-card',
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.06,
          ease: 'power2.out',
          clearProps: 'transform',
        }
      );

      // 2. Diagonal neon-violet shimmer beam sweeping continuously across cards
      gsap.fromTo(
        '.dp-skeleton-shimmer',
        { xPercent: -120 },
        {
          xPercent: 220,
          duration: 1.65,
          stagger: 0.14,
          repeat: -1,
          repeatDelay: 0.35,
          ease: 'power2.inOut',
        }
      );

      // 3. Subtle breathing opacity on inner skeleton blocks
      gsap.to('.dp-skeleton-bar', {
        opacity: 0.45,
        duration: 1.1,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }, containerRef);

    return () => ctx.revert();
  }, [count, variant]);

  return (
    <div ref={containerRef} className={`contents ${className}`} aria-busy="true" aria-label="Loading projects">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="dp-skeleton-card relative min-h-[235px] rounded-2xl bg-[#0d0b16] border border-white/[0.07] p-5 flex flex-col justify-between overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.45)] select-none"
        >
          {/* Dim Purple Top Accent Strip */}
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-purple-600/40 via-indigo-500/30 to-transparent" />

          {/* Sweeping Neon Violet Glass Shimmer Overlay */}
          <div
            aria-hidden="true"
            className="dp-skeleton-shimmer pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-purple-400/[0.09] to-transparent z-10"
          />

          {/* TOP SECTION */}
          <div className="relative z-0 pt-1">
            {variant === 'discovery' && (
              /* Owner Row + Star/Spot Pills for Discovery Variant */
              <div className="flex items-center justify-between gap-2 mb-3.5">
                <div className="flex items-center gap-2">
                  <div className="dp-skeleton-bar w-6 h-6 rounded-full bg-white/[0.08]" />
                  <div className="dp-skeleton-bar w-20 h-2.5 rounded-md bg-white/[0.07]" />
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="dp-skeleton-bar w-10 h-4 rounded-full bg-amber-500/10 border border-amber-500/15" />
                  <div className="dp-skeleton-bar w-16 h-4 rounded-full bg-purple-500/10 border border-purple-500/20" />
                </div>
              </div>
            )}

            {/* Title + Visibility Badge Row */}
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2 flex-1">
                <div className="dp-skeleton-bar h-4 w-3/5 rounded-md bg-white/[0.1]" />
                <div className="dp-skeleton-bar h-2.5 w-full rounded bg-white/[0.06]" />
                <div className="dp-skeleton-bar h-2.5 w-4/5 rounded bg-white/[0.05]" />
              </div>

              {variant === 'dashboard' && (
                <div className="dp-skeleton-bar h-5 w-14 rounded-full bg-purple-500/10 border border-purple-500/20 shrink-0" />
              )}
            </div>

            {variant === 'discovery' && (
              /* "Seeking Partner Role" Box Placeholder */
              <div className="mt-3.5 p-2.5 rounded-xl bg-[#131022]/80 border border-purple-500/15 space-y-1.5">
                <div className="dp-skeleton-bar h-2 w-24 rounded bg-white/[0.06]" />
                <div className="dp-skeleton-bar h-3 w-44 rounded bg-purple-400/15" />
              </div>
            )}

            {/* Tech Stack Badges + Branch Pill */}
            <div className="flex flex-wrap items-center gap-1.5 mt-4">
              <div className="dp-skeleton-bar h-5 w-10 rounded-md bg-blue-500/10 border border-blue-500/15" />
              <div className="dp-skeleton-bar h-5 w-12 rounded-md bg-emerald-500/10 border border-emerald-500/15" />
              <div className="dp-skeleton-bar h-5 w-14 rounded-md bg-purple-500/10 border border-purple-500/15" />
              <div className="dp-skeleton-bar h-5 w-20 rounded-md bg-white/[0.04] border border-white/[0.06]" />
            </div>
          </div>

          {/* BOTTOM SECTION */}
          {variant === 'dashboard' ? (
            <div className="relative z-0 pt-4 mt-2 border-t border-white/[0.05]">
              {/* Activity Label & Percentage */}
              <div className="flex items-center justify-between mb-2">
                <div className="dp-skeleton-bar h-2.5 w-12 rounded bg-white/[0.07]" />
                <div className="dp-skeleton-bar h-2.5 w-7 rounded bg-purple-400/20" />
              </div>

              {/* Progress Bar Track */}
              <div className="w-full h-1.5 rounded-full bg-zinc-800/80 overflow-hidden mb-3.5">
                <div className="dp-skeleton-bar h-full w-2/3 rounded-full bg-purple-500/30" />
              </div>

              {/* Overlapping Avatars + Footer Meta */}
              <div className="flex items-center justify-between">
                <div className="flex items-center -space-x-2">
                  {[0, 1, 2].map((avatarIdx) => (
                    <div
                      key={avatarIdx}
                      className="dp-skeleton-bar w-6 h-6 rounded-full bg-zinc-800 ring-2 ring-[#0d0b16]"
                    />
                  ))}
                </div>
                <div className="dp-skeleton-bar h-2.5 w-16 rounded bg-white/[0.06]" />
              </div>
            </div>
          ) : (
            /* Discovery Footer: Active Time + CTA Button Placeholder */
            <div className="relative z-0 pt-4 mt-4 border-t border-white/[0.06] flex items-center justify-between gap-3">
              <div className="dp-skeleton-bar h-2.5 w-20 rounded bg-white/[0.06]" />
              <div className="dp-skeleton-bar h-8 w-28 rounded-xl bg-purple-500/20 border border-purple-500/25" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default ProjectCardSkeleton;