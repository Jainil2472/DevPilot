import React from 'react';
import {
  Lock,
  Clock,
  KanbanSquare,
  Pencil,
  Trash2,
  Globe,
} from 'lucide-react';
import { UserAvatar } from '#/components/ui/userAvatar';
import type { DashboardProject } from '#/types/dashboard.types';

interface ProjectCardProps {
  project: DashboardProject;
  canManage?: boolean;
  onOpenTasks: (project: DashboardProject) => void;
  onEdit: (project: DashboardProject) => void;
  onDelete: (project: DashboardProject) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  canManage = false,
  onOpenTasks,
  onEdit,
  onDelete,
}) => {
  const techStack = project.techStack ?? [];
  const members = project.members ?? [];
  const visibleMembers = members.slice(0, 5);
  const extraMembersCount = Math.max(members.length - 5, 0);
  const isPublic = project.visibility === 'PUBLIC';
  return (
    <div
      onClick={() => onOpenTasks(project)}
      className="bento-project-card group relative min-h-[290px] rounded-3xl bg-[#0d0b16] border border-white/[0.08] hover:border-purple-500/60 p-6 sm:p-7 flex flex-col justify-between transition-[border-color,box-shadow,transform] duration-300 shadow-[0_12px_36px_rgba(0,0,0,0.45)] hover:shadow-[0_0_38px_rgba(139,92,246,0.26)] hover:-translate-y-1 cursor-pointer overflow-hidden"
    >
      {/* Top Neon Accent Strip */}
      <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-purple-500 via-fuchsia-500 to-indigo-500 opacity-80 group-hover:opacity-100 transition-opacity" />

      {/* Subtle Hover Backlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-14 -top-14 w-44 h-44 rounded-full bg-purple-600/15 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      />

      {/* TOP CONTENT */}
      <div className="relative z-10">
        <div className="flex items-start justify-between gap-3 pt-1">
          <h3 className="text-lg sm:text-xl font-extrabold text-white group-hover:text-purple-200 transition-colors leading-snug line-clamp-1">
            {project.name}
          </h3>

          {isPublic ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 shrink-0">
              <Globe className="w-3 h-3" />
              Public
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-zinc-800/90 text-zinc-300 border border-white/10 shrink-0">
              <Lock className="w-3 h-3 text-amber-400" />
              Private
            </span>
          )}
        </div>

        <p className="text-xs sm:text-sm text-zinc-400 mt-3 line-clamp-3 leading-relaxed">
          {project.description || 'No description provided for this workspace.'}
        </p>

        {/* Tech Stack Tags */}
        <div className="flex flex-wrap items-center gap-2 mt-5">
          {techStack.map((tech) => (
            <span
              key={tech}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-purple-500/15 text-purple-200 border border-purple-500/30"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* BOTTOM FOOTER (Members + Updated Time) */}
      <div className="relative z-10 pt-5 mt-6 border-t border-white/[0.06] flex items-center justify-between">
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

        <span className="text-xs text-zinc-400 flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-zinc-500" />
          {project.updatedAt || 'Recently updated'}
        </span>
      </div>

      {/* HOVER ACTION BAR (3 Options: Tasks, Edit, Delete) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute inset-x-0 bottom-0 z-20 p-4 pt-10 bg-gradient-to-t from-[#080610] via-[#0c0a16]/95 to-transparent opacity-100 sm:opacity-0 sm:translate-y-3 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all duration-250 ease-out"
      >
        <div className="flex items-center gap-2">
          {/* Option 1: Open Project Tasks */}
          <button
            type="button"
            onClick={() => onOpenTasks(project)}
            className="flex-1 py-2.5 px-3.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-purple-500 via-purple-600 to-indigo-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.5)] hover:brightness-110 inline-flex items-center justify-center gap-1.5 transition-[filter] cursor-pointer"
          >
            <KanbanSquare className="w-3.5 h-3.5" />
            <span>Tasks</span>
          </button>

          {canManage && (
            <>
              {/* Option 2: Edit Project */}
              <button
                type="button"
                onClick={() => onEdit(project)}
                className="py-2.5 px-3.5 rounded-xl text-xs font-semibold bg-[#17132a] hover:bg-purple-600/30 text-purple-200 border border-purple-500/40 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                title="Edit Project"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>

              {/* Option 3: Delete Project */}
              <button
                type="button"
                onClick={() => onDelete(project)}
                className="py-2.5 px-3.5 rounded-xl text-xs font-semibold bg-rose-500/15 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/40 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                title="Delete Project"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};