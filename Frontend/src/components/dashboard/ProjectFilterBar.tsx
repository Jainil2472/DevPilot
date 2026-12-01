import React from 'react';
import { FolderGit2 } from 'lucide-react';

interface ProjectFilterBarProps {
  totalCount: number;
}

export const ProjectFilterBar: React.FC<ProjectFilterBarProps> = ({
  totalCount,
}) => {
  return (
    <div className="dash-header-item flex items-center justify-between gap-3 pt-1">
      <div className="flex items-center gap-2.5">
        <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <FolderGit2 className="w-5 h-5 text-purple-400" />
          <span>My Projects</span>
        </h2>

        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/15 text-purple-300 border border-purple-500/30">
          {totalCount}
        </span>
      </div>

      <span className="hidden sm:inline text-xs text-zinc-500">
        Hover any card to manage tasks, edit, or delete
      </span>
    </div>
  );
};