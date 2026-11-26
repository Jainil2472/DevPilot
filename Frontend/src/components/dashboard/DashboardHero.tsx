import React from 'react';
import { Sparkles } from 'lucide-react';

interface DashboardHeroProps {
  userName: string;
  pendingRequestsCount: number;
  activeTasksCount: number;
  projectsCount: number;
  openPrsCount: number;
}

export const DashboardHero: React.FC<DashboardHeroProps> = ({
  userName,
  pendingRequestsCount,
  activeTasksCount,
  projectsCount,
  openPrsCount,
}) => {
  return (
    <div className="dash-header-item relative rounded-2xl bg-gradient-to-br from-[#130f24] via-[#0d0b18] to-[#090812] border border-purple-500/25 p-6 overflow-hidden shadow-[0_15px_40px_rgba(0,0,0,0.5)]">
      <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-purple-600/20 blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-[11px] font-semibold text-purple-300 mb-2.5">
            <Sparkles className="w-3 h-3 text-purple-400" />
            <span>Developer Workspace</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Welcome back, {userName}!
          </h1>

          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            You have{' '}
            <span className="text-purple-300 font-semibold">
              {pendingRequestsCount} pending join requests
            </span>{' '}
            and{' '}
            <span className="text-purple-300 font-semibold">
              {activeTasksCount} active tasks
            </span>{' '}
            in your sprint queue today.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="px-3.5 py-2.5 rounded-xl bg-[#090710]/80 border border-white/[0.07] text-center min-w-[78px]">
            <div className="text-lg font-extrabold text-white leading-none">
              {projectsCount}
            </div>
            <div className="text-[10px] text-zinc-400 mt-1">Repos</div>
          </div>

          <div className="px-3.5 py-2.5 rounded-xl bg-[#090710]/80 border border-purple-500/30 text-center min-w-[78px]">
            <div className="text-lg font-extrabold text-purple-300 leading-none">
              {openPrsCount}
            </div>
            <div className="text-[10px] text-zinc-400 mt-1">Open PRs</div>
          </div>
        </div>
      </div>
    </div>
  );
};