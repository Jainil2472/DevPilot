import React, { useState, useEffect, useRef } from 'react';
import {
  Lock,
  Clock,
  ArrowUpRight,
  MoreHorizontal,
  Pencil,
  Trash2,
} from 'lucide-react';
import { UserAvatar } from '#/components/ui/userAvatar';
import type { DashboardProject } from '#/types/dashboard.types';

interface ProjectCardProps {
  project: DashboardProject;
  canManage?: boolean;
  onOpen: (project: DashboardProject) => void;
  onEdit: (project: DashboardProject) => void;
  onDelete: (project: DashboardProject) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  canManage = false,
  onOpen,
  onEdit,
  onDelete,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [menuOpen]);

  const techStack = project.techStack ?? [];
  const members = project.members ?? [];
  const visibleMembers = members.slice(0, 4);
  const extraMembersCount = Math.max(members.length - 4, 0);
  // const progress = Math.min(Math.max(project.progress ?? 0, 0), 100);
  const isPublic = project.visibility === 'PUBLIC';

  return (
    <div
      onClick={() => onOpen(project)}
      className="bento-project-card group relative min-h-[235px] rounded-2xl bg-[#0d0b16] border border-white/[0.08] hover:border-purple-500/55 p-5 flex flex-col justify-between transition-[border-color,box-shadow,background-color] duration-300 shadow-[0_10px_30px_rgba(0,0,0,0.45)] hover:shadow-[0_0_32px_rgba(139,92,246,0.22)] cursor-pointer overflow-hidden"
    >
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-purple-500 via-fuchsia-500 to-indigo-500 opacity-80 group-hover:opacity-100" />

      <div>
        <div className="flex items-start justify-between gap-2 pt-1">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="text-base font-bold text-white group-hover:text-purple-300 transition-colors truncate">
                {project.name}
              </h3>
              <ArrowUpRight className="w-3.5 h-3.5 text-zinc-500 opacity-0 group-hover:opacity-100 group-hover:text-purple-400 transition-opacity shrink-0" />
            </div>
            <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
              {project.description || 'No description provided.'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isPublic ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" />
                Public
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-zinc-800/90 text-zinc-300 border border-white/10">
                <Lock className="w-2.5 h-2.5 text-amber-400" />
                Private
              </span>
            )}

            {canManage && (
              <div
                ref={menuRef}
                className="relative"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-label="Project options"
                  className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-1.5 w-36 rounded-xl bg-[#131020] border border-purple-500/35 shadow-xl py-1 z-30">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onEdit(project);
                      }}
                      className="w-full px-3 py-1.5 text-left text-xs text-zinc-200 hover:bg-purple-500/15 flex items-center gap-2 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5 text-purple-400" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onDelete(project);
                      }}
                      className="w-full px-3 py-1.5 text-left text-xs text-rose-400 hover:bg-rose-500/15 flex items-center gap-2 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Tech Stack & Optional Branch */}
        <div className="flex flex-wrap items-center gap-1.5 mt-3.5">
          {techStack.map((tech) => (
            <span
              key={tech}
              className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-purple-500/15 text-purple-200 border border-purple-500/30"
            >
              {tech}
            </span>
          ))}

          {/* {project.branch && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono bg-white/[0.04] text-zinc-300 border border-white/[0.07]">
              <GitBranch className="w-2.5 h-2.5 text-purple-400" />
              {project.branch}
            </span>
          )} */}
        </div>
      </div>

      <div className="pt-4 mt-2 border-t border-white/[0.05]">
        <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1.5">
          <span className="flex items-center gap-1.5">
            <span>Activity</span>
            {/* {project.isActiveSprint && (
              <span className="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                Active
              </span>
            )} */}
          </span>
          {/* <span className="text-purple-300 font-semibold">{progress}%</span> */}
        </div>

        <div className="w-full h-1.5 rounded-full bg-zinc-800/90 overflow-hidden mb-3.5">
          {/* <div
            style={{ width: `${progress}%` }}
            className="h-full rounded-full bg-gradient-to-r from-purple-500 via-fuchsia-500 to-indigo-500 shadow-[0_0_10px_#a855f7] transition-[width] duration-500"
          /> */}
        </div>

        <div className="pt-4 mt-3 border-t border-white/[0.05] flex items-center justify-between">
          <div className="flex items-center -space-x-2">
            {visibleMembers.map((member) => (
              <UserAvatar
                key={member._id}
                src={member.avatarUrl}
                name={member.name}
                size="xs"
              />
            ))}
            {extraMembersCount > 0 && (
              <span className="w-6 h-6 rounded-full bg-zinc-800 border border-white/10 text-[10px] font-semibold text-zinc-300 flex items-center justify-center ring-2 ring-[#0d0b16]">
                +{extraMembersCount}
              </span>
            )}
          </div>

          <span className="text-[11px] text-zinc-400 flex items-center gap-1">
            <Clock className="w-3 h-3 text-zinc-500" />
            {project.updatedAt || 'Recently updated'}
          </span>
        </div>
      </div>
    </div>
  );
};