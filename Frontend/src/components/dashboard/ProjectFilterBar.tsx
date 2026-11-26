import React from 'react';
import { FolderGit2, ArrowUpRight } from 'lucide-react';

interface ProjectFilterBarProps {
  totalCount: number;
  onOpenBoard: () => void;
}

export const ProjectFilterBar: React.FC<ProjectFilterBarProps> = ({
  totalCount,
  onOpenBoard,
}) => {
  return (
    <div className="dash-header-item flex flex-wrap items-center justify-between gap-3 pt-1">
      <div className="flex items-center gap-2.5">
        <h2 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
          <FolderGit2 className="w-4 h-4 text-purple-400" />
          <span>My Projects</span>
        </h2>

        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/15 text-purple-300 border border-purple-500/30">
          {totalCount}
        </span>
      </div>

      <button
        type="button"
        onClick={onOpenBoard}
        className="inline-flex items-center gap-1 text-xs font-medium text-purple-300 hover:text-purple-200 transition-colors cursor-pointer"
      >
        <span>Open Task Board</span>
        <ArrowUpRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};