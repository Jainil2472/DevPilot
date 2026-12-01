import React from "react";
import { Calendar, Pencil, Trash2, Loader2, Flame, User } from "lucide-react";
import { UserAvatar } from "#/components/ui/userAvatar";
import {
  TASK_STATUS,
  type TaskPriority,
  type TaskStatus,
} from "#/schemas/task.schema";
import type { TaskItem } from "#/types/task.types";

interface TaskCardProps {
  task: TaskItem;
  canEdit: boolean;
  canDelete: boolean;
  isUpdatingStatus?: boolean;
  onStatusChange: (taskId: string, nextStatus: TaskStatus) => void;
  onEdit: (task: TaskItem) => void;
  onDelete: (task: TaskItem) => void;
}

const PRIORITY_BADGE: Record<TaskPriority, string> = {
  LOW: "bg-sky-500/15 text-sky-300 border-sky-500/35",
  MEDIUM: "bg-amber-500/15 text-amber-300 border-amber-500/35",
  HIGH: "bg-orange-500/15 text-orange-300 border-orange-500/35",
  URGENT: "bg-rose-500/20 text-rose-300 border-rose-500/50",
};

const STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  IN_REVIEW: "In Review",
  DONE: "Done",
};

const formatShortDate = (iso?: string | null) => {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  canEdit,
  canDelete,
  isUpdatingStatus = false,
  onStatusChange,
  onEdit,
  onDelete,
}) => {
  const assignee =
    task.assigneeId && typeof task.assigneeId === "object"
      ? task.assigneeId
      : null;

  const creator =
    task.createdBy && typeof task.createdBy === "object"
      ? task.createdBy
      : null;

  const formattedDue = formatShortDate(task.dueDate);

  return (
    <div className="task-card group rounded-2xl bg-[#110e1c] border border-white/[0.07] hover:border-purple-500/45 p-4 space-y-3 transition-[border-color,box-shadow] shadow-[0_8px_24px_rgba(0,0,0,0.35)] hover:shadow-[0_0_24px_rgba(147,51,234,0.16)]">
      {/* Top Row: Priority + RBAC Actions */}
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide border ${
            PRIORITY_BADGE[task.priority] ?? PRIORITY_BADGE.MEDIUM
          }`}
        >
          {task.priority === "URGENT" && <Flame className="w-3 h-3" />}
          {task.priority}
        </span>

        {(canEdit || canDelete) && (
          <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
            {canEdit && (
              <button
                type="button"
                onClick={() => onEdit(task)}
                aria-label="Edit task"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-purple-200 hover:bg-purple-500/15 transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                onClick={() => onDelete(task)}
                aria-label="Delete task"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-300 hover:bg-rose-500/15 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Title & Description */}
      <div>
        <h3 className="text-sm font-bold text-white leading-snug">
          {task.title}
        </h3>
        {task.description && (
          <p className="text-xs text-zinc-400 mt-1.5 line-clamp-2 leading-relaxed">
            {task.description}
          </p>
        )}
      </div>

      {/* Assignee & Creator Meta */}
      <div className="flex items-center justify-between gap-2 text-[11px]">
        {assignee ? (
          <div
            className="inline-flex items-center gap-1.5 min-w-0"
            title={`Assigned to @${assignee.username} (${assignee.email})`}
          >
            <UserAvatar
              src={assignee.avatarUrl}
              name={assignee.username}
              size="xs"
            />
            <span className="text-purple-200 font-medium truncate">
              @{assignee.username}
            </span>
          </div>
        ) : (
          <span className="inline-flex items-center gap-1 text-zinc-500">
            <User className="w-3 h-3" />
            Unassigned
          </span>
        )}

        {creator && (
          <span className="text-[10px] text-zinc-500 truncate">
            by @{creator.username}
          </span>
        )}
      </div>

      {/* Bottom Row: Due Date + Status Move */}
      <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between gap-2">
        <div>
          {formattedDue ? (
            <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
              <Calendar className="w-3 h-3 text-purple-400" />
              {formattedDue}
            </span>
          ) : (
            <span className="text-[11px] text-zinc-600">No due date</span>
          )}
        </div>

        {canEdit ? (
          <div className="relative flex items-center">
            {isUpdatingStatus && (
              <Loader2 className="w-3 h-3 animate-spin text-purple-400 mr-1.5" />
            )}
            <select
              aria-label="Move task status"
              disabled={isUpdatingStatus}
              value={task.status}
              onChange={(e) =>
                onStatusChange(task._id, e.target.value as TaskStatus)
              }
              className="rounded-lg bg-[#090710] border border-white/[0.08] hover:border-purple-500/45 px-2 py-1 text-[11px] font-medium text-zinc-300 focus:outline-none focus:border-purple-500 cursor-pointer disabled:opacity-50"
            >
              {TASK_STATUS.map((st) => (
                <option key={st} value={st} className="bg-[#0c0a14]">
                  {STATUS_LABELS[st]}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <span className="px-2 py-0.5 rounded-md bg-white/[0.04] text-[10px] text-zinc-400">
            {STATUS_LABELS[task.status]}
          </span>
        )}
      </div>
    </div>
  );
};