import React from 'react';
import {
  Users,
  GitBranch,
  Database,
  Workflow,
  Search,
  LayoutDashboard,
  FolderKanban,
  MessageSquare,
  Settings,
} from 'lucide-react';

interface NetworkNode {
  id: string;
  x: number;
  y: number;
  size: 'sm' | 'md' | 'lg';
  variant: 'glow' | 'muted';
}

const FEATURES = [
  { title: 'Discover & Build:', desc: 'Team up with project partners.' },
  { title: 'Collaborate in Real-time:', desc: 'Task board, GIT integration.' },
  { title: 'Secure Chat:', desc: 'WhatsApp-style E2E message platform.' },
];

const SIDEBAR_ITEMS = [
  { Icon: LayoutDashboard, width: 'w-11', active: true },
  { Icon: Workflow, width: 'w-9', active: false },
  { Icon: FolderKanban, width: 'w-10', active: false },
  { Icon: MessageSquare, width: 'w-8', active: false },
  { Icon: Settings, width: 'w-9', active: false, spaced: true },
];

const NETWORK_NODES: NetworkNode[] = [
  { id: 'top', x: 102, y: 24, size: 'lg', variant: 'glow' },
  { id: 'mid-left', x: 34, y: 58, size: 'md', variant: 'glow' },
  { id: 'center', x: 96, y: 74, size: 'sm', variant: 'muted' },
  { id: 'mid-right', x: 165, y: 55, size: 'lg', variant: 'glow' },
  { id: 'bot-left', x: 52, y: 115, size: 'lg', variant: 'glow' },
  { id: 'bot-right', x: 148, y: 112, size: 'lg', variant: 'glow' },
];

const NETWORK_PATHS = [
  'M 34 58 Q 65 34 102 24',
  'M 102 24 Q 136 32 165 55',
  'M 34 58 Q 36 88 52 115',
  'M 52 115 Q 100 122 148 112',
  'M 165 55 Q 162 86 148 112',
  'M 34 58 Q 66 62 96 74',
  'M 102 24 Q 102 49 96 74',
  'M 165 55 Q 130 60 96 74',
  'M 52 115 Q 72 92 96 74',
  'M 148 112 Q 124 90 96 74',
  'M 52 115 Q 102 86 165 55',
];

export const AuthShowcasePanel: React.FC = () => {
  return (
    <div className="lg:col-span-7 lg:pr-10 flex flex-col justify-between space-y-8 lg:border-r lg:border-zinc-900/90">
      <div>
        <div className="left-animate text-xs sm:text-sm font-bold uppercase tracking-[0.18em] text-purple-400 mb-3">
          DEVPILOT
        </div>

        <h1 className="left-animate text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-white">
          The Developer
          <br />
          Collaboration Engine.
        </h1>

        {/* Engine Preview Mockup */}
        <div className="engine-preview-panel relative mt-12 max-w-[530px] sm:mr-6">
          <div className="purple-aura absolute -inset-3 bg-gradient-to-r from-purple-600/30 via-fuchsia-600/20 to-indigo-600/20 rounded-2xl blur-xl opacity-75 pointer-events-none" />

          <div className="relative rounded-xl bg-[#0b0914] border border-purple-500/45 shadow-[0_0_35px_rgba(139,92,246,0.2)]">
            <div className="h-8 px-3 border-b border-white/5 bg-[#120e21] rounded-t-xl flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="w-3.5 h-3.5 rounded bg-purple-600 flex items-center justify-center text-[8px] font-bold">
                  D
                </div>
                <span className="text-[10px] font-semibold text-zinc-200">DevPilot</span>
              </div>
              <div className="hidden sm:flex items-center gap-1.5 bg-[#090710] border border-white/5 rounded-md px-2 py-0.5 w-36">
                <Search className="w-2.5 h-2.5 text-zinc-500" />
                <div className="w-16 h-1.5 rounded bg-zinc-700" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-zinc-700" />
                <span className="w-2 h-2 rounded-full bg-purple-500/60" />
                <span className="w-3.5 h-3.5 rounded-full bg-gradient-to-tr from-purple-500 to-amber-400" />
              </div>
            </div>

            <div className="grid grid-cols-12 min-h-[195px] rounded-b-xl overflow-hidden">
              <div className="col-span-3 sm:col-span-2 border-r border-white/5 bg-[#090710]/95 p-2.5 space-y-2.5">
                {SIDEBAR_ITEMS.map(({ Icon, width, active, spaced }, i) => (
                  <div
                    key={i}
                    className={`flex items-center gap-1.5 ${
                      active ? 'text-purple-400' : 'text-zinc-500'
                    } ${spaced ? 'pt-4' : ''}`}
                  >
                    <Icon className="w-3 h-3 shrink-0" />
                    <div
                      className={`${width} h-1.5 rounded ${
                        active ? 'bg-purple-500/50' : 'bg-zinc-800'
                      }`}
                    />
                  </div>
                ))}
              </div>

              <div className="col-span-9 sm:col-span-10 p-3.5 sm:pr-44 relative bg-gradient-to-b from-[#0e0b1a] to-[#08060f]">
                <div className="text-[10px] font-semibold text-zinc-200 mb-3">Workflow</div>
                <div className="relative space-y-3 pt-1">
                  <div className="relative z-10 w-36 rounded-lg bg-[#151226] border border-zinc-700/80 px-2.5 py-1.5 flex items-center gap-2 shadow-sm">
                    <GitBranch className="w-3 h-3 text-purple-400 shrink-0" />
                    <div className="truncate">
                      <div className="text-[9px] font-medium text-zinc-200">Workflow Timeline</div>
                      <div className="w-12 h-1 rounded bg-zinc-700 mt-0.5" />
                    </div>
                  </div>
                  <div className="w-6 h-4 border-l border-b border-purple-500/50 ml-6 -my-1" />
                  <div className="relative z-10 ml-8 w-40 rounded-lg bg-[#1e1436] border border-purple-500/80 px-2.5 py-1.5 flex items-center gap-2 shadow-[0_0_15px_rgba(168,85,247,0.35)]">
                    <Database className="w-3 h-3 text-purple-300 shrink-0" />
                    <div className="truncate">
                      <div className="text-[9px] font-semibold text-purple-100">Database Migration</div>
                      <div className="w-16 h-1 rounded bg-purple-400/50 mt-0.5" />
                    </div>
                  </div>
                  <div className="w-6 h-4 border-l border-b border-purple-500/50 ml-16 -my-1" />
                  <div className="relative z-10 ml-16 w-36 rounded-lg bg-[#151226] border border-zinc-700/80 px-2.5 py-1.5 flex items-center gap-2">
                    <Workflow className="w-3 h-3 text-emerald-400 shrink-0" />
                    <div className="truncate">
                      <div className="text-[9px] font-medium text-zinc-300">API Integration</div>
                      <div className="w-10 h-1 rounded bg-zinc-700 mt-0.5" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Floating Partner Networks Card */}
          <div className="partner-float-card mt-6 sm:mt-0 sm:absolute sm:-top-8 sm:-right-8 sm:w-[225px] z-20">
            <div className="rounded-xl bg-[#0e0b16]/95 backdrop-blur-md border border-purple-500/30 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.95),0_0_24px_rgba(139,92,246,0.18)] relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_55%,rgba(147,51,234,0.16),transparent_68%)] pointer-events-none" />
              <div className="text-[11px] font-semibold text-zinc-200 tracking-tight relative z-10">
                Partner Networks
              </div>
              <div className="relative w-full aspect-[200/145] mt-1">
                <svg
                  viewBox="0 0 200 145"
                  className="absolute inset-0 w-full h-full stroke-purple-400/30"
                  strokeWidth="1.15"
                  fill="none"
                >
                  {NETWORK_PATHS.map((d, i) => (
                    <path key={i} d={d} />
                  ))}
                </svg>

                {NETWORK_NODES.map(({ id, x, y, size, variant }) => {
                  const sizeClass =
                    size === 'lg' ? 'w-7 h-7' : size === 'md' ? 'w-6 h-6' : 'w-5 h-5';
                  const iconSize =
                    size === 'lg' ? 'w-3.5 h-3.5' : size === 'md' ? 'w-3 h-3' : 'w-2.5 h-2.5';
                  const styleClass =
                    variant === 'glow'
                      ? 'network-node-pulse bg-[#211438] border-purple-500/75 text-purple-300 shadow-[0_0_14px_rgba(168,85,247,0.5)]'
                      : 'bg-[#161321] border-zinc-700/80 text-zinc-400';

                  return (
                    <div
                      key={id}
                      style={{ left: `${(x / 200) * 100}%`, top: `${(y / 145) * 100}%` }}
                      className={`-translate-x-1/2 -translate-y-1/2 absolute rounded-full border flex items-center justify-center ${sizeClass} ${styleClass}`}
                    >
                      <Users className={iconSize} />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <ul className="left-animate mt-12 space-y-3 text-xs sm:text-sm text-zinc-300">
          {FEATURES.map(({ title, desc }) => (
            <li key={title} className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-purple-400 shadow-[0_0_8px_rgba(168,85,247,0.9)] shrink-0" />
              <span>
                <strong className="font-bold text-white">{title}</strong> {desc}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className="left-animate text-[11px] sm:text-xs text-zinc-400 max-w-md leading-relaxed pt-4">
        <strong className="text-zinc-300 font-medium">Verification:</strong> A token expires in
        exactly 1 hour. Active verification required to access the Developer Homepage.
      </p>
    </div>
  );
};