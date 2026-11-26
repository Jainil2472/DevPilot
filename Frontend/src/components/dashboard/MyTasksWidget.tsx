import React from 'react';
import { MoreHorizontal, Check, Loader2 } from 'lucide-react';
import type { DashboardTask } from '#/types/dashboard.types';

interface MyTasksWidgetProps {
  tasks: DashboardTask[];
  isLoading?: boolean;
  onToggleTask: (taskId: string) => void;
  onViewAll: () => void;
}

export const MyTasksWidget: React.FC<MyTasksWidgetProps> = ({
  tasks,
  isLoading = false,
  onToggleTask,
  onViewAll,
}) => {
  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <div className="bento-project-card min-h-[235px] rounded-2xl bg-[#0d0b16] border border-white/[0.08] p-5 flex flex-col justify-between shadow-[0_10px_30px_rgba(0,0,0,0.45)]">
      <div>
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-white">My Tasks</h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-500/15 text-purple-300 border border-purple-500/30">
              {completedCount}/{tasks.length}
            </span>
          </div>

          <button
            type="button"
            onClick={onViewAll}
            className="text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
            title="Open full Task Board"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>

        {isLoading ? (
          <div className="py-10 flex items-center justify-center text-zinc-400 gap-2 text-xs">
            <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
            <span>Loading tasks...</span>
          </div>
        ) : tasks.length === 0 ? (
          <div className="py-10 text-center text-xs text-zinc-500">
            No tasks assigned yet.
          </div>
        ) : (
          <div className="space-y-2">
            {tasks.map((task) => (
              <div
                key={task._id}
                onClick={() => onToggleTask(task._id)}
                className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#131020]/90 hover:bg-[#19152b] border border-white/[0.05] cursor-pointer transition-colors"
              >
                <span
                  className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center shrink-0 transition-colors ${
                    task.completed
                      ? 'bg-purple-500 text-white shadow-[0_0_8px_#a855f7]'
                      : 'border border-zinc-600 bg-transparent hover:border-purple-400'
                  }`}
                >
                  {task.completed && <Check className="w-3 h-3 stroke-[3]" />}
                </span>

                <div className="min-w-0 flex-1">
                  <div
                    className={`text-xs font-medium truncate ${
                      task.completed
                        ? 'line-through text-zinc-500'
                        : 'text-zinc-100'
                    }`}
                  >
                    {task.title}
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-zinc-400 mt-1">
                    <span className="text-purple-300/80">
                      {task.projectName || 'General'}
                    </span>
                    {task.meta && <span>{task.meta}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};