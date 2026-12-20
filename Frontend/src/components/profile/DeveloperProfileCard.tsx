// src/components/profile/DeveloperProfileCard.tsx
import React from 'react';
import { FolderGit2, ArrowUpRight, FileText } from 'lucide-react';
import { UserAvatar } from '#/components/ui/userAvatar';

export interface DeveloperProfileCardProps {
  displayName?: string | null;
  username?: string | null;
  headline?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  coverImageUrl?: string | null;
  bannerGradient?: string;
  techStack?: string[];
  projectsCount?: number;
  resumeUrl?: string | null;
  mode?: 'explore' | 'preview';
  onClick?: () => void;
  className?: string;
}

const DEFAULT_BANNER_GRADIENT =
  'from-purple-700/40 via-fuchsia-600/25 to-indigo-700/35';

export const DeveloperProfileCard: React.FC<DeveloperProfileCardProps> = ({
  displayName,
  username,
  headline,
  bio,
  avatarUrl,
  coverImageUrl,
  bannerGradient = DEFAULT_BANNER_GRADIENT,
  techStack = [],
  projectsCount = 0,
  resumeUrl,
  mode = 'explore',
  onClick,
  className = '',
}) => {
  const isExplore = mode === 'explore';
  const cleanUsername = username ? username.replace(/^@+/, '') : '';
  const resolvedName =
    displayName?.trim() || cleanUsername || 'Unnamed Developer';

  const maxVisibleTags = isExplore ? 5 : 6;
  const visibleStack = techStack.slice(0, maxVisibleTags);
  const extraCount = Math.max(techStack.length - maxVisibleTags, 0);

  return (
    <div
      onClick={isExplore ? onClick : undefined}
      role={isExplore && onClick ? 'button' : undefined}
      tabIndex={isExplore && onClick ? 0 : undefined}
      onKeyDown={
        isExplore && onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={`group relative overflow-hidden flex flex-col justify-between border border-white/[0.08] ${
        isExplore
          ? 'rounded-3xl bg-[#0d0b16] hover:border-purple-500/55 transition-[border-color,box-shadow,transform] duration-300 shadow-[0_12px_36px_rgba(0,0,0,0.45)] hover:shadow-[0_0_34px_rgba(139,92,246,0.22)] hover:-translate-y-1 cursor-pointer'
          : 'rounded-2xl bg-[#110e1c]'
      } ${className}`}
    >
      {/* Cover Banner (z-0 keeps it behind the overlapping avatar) */}
      <div
        className={`relative z-0 h-24 bg-gradient-to-r ${bannerGradient} border-b border-white/[0.06]`}
      >
        {coverImageUrl && (
          <img
            src={coverImageUrl}
            alt={`${resolvedName} cover`}
            className="w-full h-full object-cover"
          />
        )}
      </div>

      {/* Card Body */}
      <div
        className={`${
          isExplore ? 'px-6 pb-6' : 'px-5 pb-5'
        } flex-1 flex flex-col justify-between`}
      >
        <div>
          {/* Avatar + Optional Explore Resume Badge */}
          <div className="flex items-end justify-between -mt-8 mb-3">
            <div className="relative z-10 inline-block p-0.5 rounded-full bg-gradient-to-tr from-purple-500 via-fuchsia-500 to-indigo-500 shadow-[0_0_20px_rgba(168,85,247,0.45)]">
              <UserAvatar
                src={avatarUrl}
                name={resolvedName}
                size="md"
                className={`w-14 h-14 text-base ${
                  isExplore ? 'ring-[#0d0b16]' : 'ring-[#110e1c]'
                }`}
              />
            </div>

            {isExplore && resumeUrl && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-purple-500/15 text-purple-200 border border-purple-500/30">
                <FileText className="w-3 h-3 text-purple-400" />
                Resume
              </span>
            )}
          </div>

          <h3
            className={`${
              isExplore ? 'text-base sm:text-lg' : 'text-base'
            } font-bold text-white truncate`}
          >
            {resolvedName}
          </h3>

          {cleanUsername && (
            <p className="text-xs font-mono text-purple-300/90 truncate">
              @{cleanUsername}
            </p>
          )}

          {headline && (
            <p className="text-xs font-medium text-zinc-200 mt-2">{headline}</p>
          )}

          {bio && (
            <p
              className={`${
                isExplore ? 'text-xs line-clamp-2' : 'text-[11px] line-clamp-3'
              } text-zinc-400 mt-1 leading-relaxed`}
            >
              {bio}
            </p>
          )}

          {/* Tech Stack Tags */}
          {visibleStack.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-4">
              {visibleStack.map((skill) => (
                <span
                  key={skill}
                  className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-purple-500/15 text-purple-200 border border-purple-500/25"
                >
                  {skill}
                </span>
              ))}
              {extraCount > 0 && (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white/[0.05] text-zinc-400">
                  +{extraCount}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className={`${
            isExplore ? 'mt-5 pt-4' : 'mt-4 pt-3.5'
          } border-t border-white/[0.06] flex items-center justify-between gap-3 text-xs`}
        >
          {isExplore ? (
            <>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#131020] border border-white/[0.06]">
                <FolderGit2 className="w-3.5 h-3.5 text-purple-400" />
                <span className="text-xs font-bold text-white">
                  {projectsCount}
                </span>
                <span className="text-[11px] text-zinc-400">Projects</span>
              </div>

              <span className="inline-flex items-center gap-1 text-xs font-semibold text-purple-300 group-hover:text-purple-200 transition-colors">
                <span>View Profile</span>
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-200">
                <FolderGit2 className="w-3.5 h-3.5 text-purple-400" />
                <span>{projectsCount} Projects</span>
              </span>

              {resumeUrl ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  <FileText className="w-3 h-3" />
                  Resume Ready
                </span>
              ) : (
                <span className="text-[10px] text-zinc-500">No resume yet</span>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeveloperProfileCard;
