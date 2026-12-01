import React, { useState, useEffect, useRef } from "react";
import gsap from "gsap";
import {
  X,
  KanbanSquare,
  Sparkles,
  Save,
  Loader2,
  AlertCircle,
  Calendar,
  Flag,
  Layers,
  UserCheck,
} from "lucide-react";
import {
  createTaskSchema,
  updateTaskSchema,
  TASK_PRIORITY,
  TASK_STATUS,
  type CreateTaskPayload,
  type UpdateTaskPayload,
  type TaskPriority,
  type TaskStatus,
} from "#/schemas/task.schema";
import type { ProjectMemberOption, TaskItem } from "#/types/task.types";

interface TaskModalProps {
  isOpen: boolean;
  initialTask?: TaskItem | null;
  defaultStatus?: TaskStatus;
  members: ProjectMemberOption[];
  isMembersLoading?: boolean;
  isSubmitting?: boolean;
  serverError?: string | null;
  onClose: () => void;
  onCreateSubmit: (payload: CreateTaskPayload) => void;
  onUpdateSubmit: (taskId: string, payload: UpdateTaskPayload) => void;
}

const STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  IN_REVIEW: "In Review",
  DONE: "Done",
};

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  LOW: "bg-sky-500/15 text-sky-300 border-sky-500/40",
  MEDIUM: "bg-amber-500/15 text-amber-300 border-amber-500/40",
  HIGH: "bg-orange-500/15 text-orange-300 border-orange-500/40",
  URGENT: "bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-[0_0_12px_rgba(244,63,94,0.25)]",
};

const formatDateInput = (iso?: string | null) => {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().split("T")[0];
};

const extractUserId = (ref: TaskItem["assigneeId"]): string => {
  if (!ref) return "";
  return typeof ref === "string" ? ref : ref._id;
};

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  initialTask = null,
  defaultStatus = "TODO",
  members,
  isMembersLoading = false,
  isSubmitting = false,
  serverError = null,
  onClose,
  onCreateSubmit,
  onUpdateSubmit,
}) => {
  const isEditMode = Boolean(initialTask);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);
  const [priority, setPriority] = useState<TaskPriority>("MEDIUM");
  const [dueDate, setDueDate] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const overlayRef = useRef<HTMLDivElement | null>(null);
  const modalBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (initialTask) {
      setTitle(initialTask.title ?? "");
      setDescription(initialTask.description ?? "");
      setAssigneeId(extractUserId(initialTask.assigneeId));
      setStatus(initialTask.status ?? "TODO");
      setPriority(initialTask.priority ?? "MEDIUM");
      setDueDate(formatDateInput(initialTask.dueDate));
    } else {
      setTitle("");
      setDescription("");
      setAssigneeId("");
      setStatus(defaultStatus);
      setPriority("MEDIUM");
      setDueDate("");
    }
    setValidationError(null);
  }, [isOpen, initialTask, defaultStatus]);

  useEffect(() => {
    if (!isOpen) return;

    document.body.style.overflow = "hidden";

    const ctx = gsap.context(() => {
      gsap.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.22, ease: "power2.out" }
      );
      gsap.fromTo(
        modalBoxRef.current,
        { opacity: 0, y: 20, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.3,
          ease: "power3.out",
          clearProps: "transform",
        }
      );
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) handleAnimatedClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
      ctx.revert();
    };
  }, [isOpen, isSubmitting]);

  const handleAnimatedClose = () => {
    if (isSubmitting) return;
    if (!overlayRef.current || !modalBoxRef.current) {
      onClose();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setValidationError(null);
        onClose();
      },
    });

    tl.to(modalBoxRef.current, {
      opacity: 0,
      y: 12,
      scale: 0.96,
      duration: 0.18,
      ease: "power2.in",
    }).to(
      overlayRef.current,
      { opacity: 0, duration: 0.15, ease: "power2.in" },
      "-=0.1"
    );
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    const trimmedDesc = description.trim();
    const isoDueDate = dueDate ? new Date(dueDate).toISOString() : undefined;

    // EDIT MODE: Diff strictly against initialTask
    if (isEditMode && initialTask) {
      const diff: UpdateTaskPayload = {};

      if (trimmedTitle !== (initialTask.title ?? "").trim()) {
        diff.title = trimmedTitle;
      }
      if (trimmedDesc !== (initialTask.description ?? "").trim()) {
        diff.description = trimmedDesc;
      }
      if (status !== initialTask.status) {
        diff.status = status;
      }
      if (priority !== initialTask.priority) {
        diff.priority = priority;
      }

      const prevAssignee = extractUserId(initialTask.assigneeId);
      if (assigneeId !== prevAssignee) {
        diff.assigneeId = assigneeId ? assigneeId : null;
      }

      const prevDueDate = formatDateInput(initialTask.dueDate);
      if (dueDate !== prevDueDate) {
        diff.dueDate = isoDueDate ?? null;
      }

      const parsed = updateTaskSchema.safeParse(diff);
      if (!parsed.success) {
        setValidationError(parsed.error.issues[0]?.message ?? "Invalid task data");
        return;
      }

      setValidationError(null);
      onUpdateSubmit(initialTask._id, parsed.data);
      return;
    }

    // CREATE MODE
    const createBody: Record<string, unknown> = {
      title: trimmedTitle,
      status,
      priority,
    };

    if (trimmedDesc) createBody.description = trimmedDesc;
    if (assigneeId) createBody.assigneeId = assigneeId;
    if (isoDueDate) createBody.dueDate = isoDueDate;

    const parsed = createTaskSchema.safeParse(createBody);
    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message ?? "Invalid task data");
      return;
    }

    setValidationError(null);
    onCreateSubmit(parsed.data);
  };

  if (!isOpen) return null;

  const displayError = validationError || serverError;

  return (
    <div
      ref={overlayRef}
      onClick={(e) => {
        if (e.target === overlayRef.current) handleAnimatedClose();
      }}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div
        ref={modalBoxRef}
        className="relative w-full max-w-lg rounded-2xl bg-[#0c0a14] border border-purple-500/45 shadow-[0_0_55px_rgba(147,51,234,0.28)] overflow-hidden my-auto"
      >
        <div className="h-1 w-full bg-gradient-to-r from-purple-500 via-fuchsia-500 to-indigo-500" />

        {/* Header */}
        <div className="px-6 py-4 border-b border-white/[0.07] bg-[#110e1c]/90 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-600/20 border border-purple-400/50 flex items-center justify-center text-purple-300 shadow-[0_0_16px_rgba(168,85,247,0.4)]">
              <KanbanSquare className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="task-modal-title"
                className="text-base sm:text-lg font-bold text-white tracking-tight"
              >
                {isEditMode ? "Edit Task" : "Create New Task"}
              </h2>
              <p className="text-[11px] text-zinc-400">
                {isEditMode
                  ? "Update details, priority, status, or assigned member."
                  : "Create a task and assign it to an active project member."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAnimatedClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] text-zinc-400 hover:text-white transition-colors cursor-pointer disabled:opacity-40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-5 max-h-[80vh] overflow-y-auto"
        >
          {displayError && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/40 flex items-center gap-2 text-xs text-rose-300"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{displayError}</span>
            </div>
          )}

          {/* Title */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-zinc-200">
                Task Title <span className="text-purple-400">*</span>
              </label>
              <span className="text-[11px] text-zinc-500">{title.length}/150</span>
            </div>
            <input
              type="text"
              autoFocus
              maxLength={150}
              disabled={isSubmitting}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="e.g. Implement task role authorization middleware"
              className="w-full rounded-xl bg-[#131020] border border-white/[0.09] px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/70 transition-colors disabled:opacity-50"
            />
          </div>

          {/* Description */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-zinc-200">
                Description{" "}
                <span className="text-zinc-500 font-normal">(Optional)</span>
              </label>
              <span className="text-[11px] text-zinc-500">
                {description.length}/2000
              </span>
            </div>
            <textarea
              rows={3}
              maxLength={2000}
              disabled={isSubmitting}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Acceptance criteria, edge cases, or links..."
              className="w-full rounded-xl bg-[#131020] border border-white/[0.09] px-3.5 py-2.5 text-xs sm:text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-purple-500/70 transition-colors resize-none disabled:opacity-50"
            />
          </div>

          {/* Assignee Dropdown (Active Project Members) */}
          <div>
            <label className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5 mb-1.5">
              <UserCheck className="w-3.5 h-3.5 text-purple-400" />
              <span>Assign To</span>
              <span className="text-[11px] font-normal text-zinc-500">
                ({members.length} active {members.length === 1 ? "member" : "members"})
              </span>
            </label>
            <select
              disabled={isSubmitting || isMembersLoading}
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              className="w-full rounded-xl bg-[#131020] border border-white/[0.09] px-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-purple-500/70 cursor-pointer disabled:opacity-50"
            >
              <option value="" className="bg-[#0c0a14] text-zinc-400">
                {isMembersLoading ? "Loading project members..." : "Unassigned"}
              </option>
              {members.map((member) => (
                <option
                  key={member.userId}
                  value={member.userId}
                  className="bg-[#0c0a14]"
                >
                  @{member.username} ({member.role})
                  {member.email ? ` — ${member.email}` : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Status & Due Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5 mb-1.5">
                <Layers className="w-3.5 h-3.5 text-purple-400" />
                <span>Status</span>
              </label>
              <select
                disabled={isSubmitting}
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full rounded-xl bg-[#131020] border border-white/[0.09] px-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-purple-500/70 cursor-pointer disabled:opacity-50"
              >
                {TASK_STATUS.map((s) => (
                  <option key={s} value={s} className="bg-[#0c0a14]">
                    {STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5 mb-1.5">
                <Calendar className="w-3.5 h-3.5 text-purple-400" />
                <span>Due Date</span>
              </label>
              <input
                type="date"
                disabled={isSubmitting}
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-xl bg-[#131020] border border-white/[0.09] px-3 py-2 text-xs sm:text-sm text-zinc-200 focus:outline-none focus:border-purple-500/70 disabled:opacity-50 [color-scheme:dark]"
              />
            </div>
          </div>

          {/* Priority Pills (LOW, MEDIUM, HIGH, URGENT) */}
          <div>
            <label className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5 mb-2">
              <Flag className="w-3.5 h-3.5 text-purple-400" />
              <span>Priority</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {TASK_PRIORITY.map((lvl) => {
                const isSelected = priority === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setPriority(lvl)}
                    className={`py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer disabled:opacity-50 ${
                      isSelected
                        ? PRIORITY_STYLES[lvl]
                        : "bg-[#131020] text-zinc-400 border-white/[0.07] hover:text-zinc-200"
                    }`}
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="pt-3 flex items-center justify-end gap-3 border-t border-white/[0.06]">
            <button
              type="button"
              onClick={handleAnimatedClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-xs font-medium bg-zinc-900 text-zinc-300 border border-white/10 hover:text-white hover:border-zinc-600 transition-colors cursor-pointer disabled:opacity-40"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-purple-500 via-purple-600 to-indigo-600 text-white shadow-[0_0_24px_rgba(168,85,247,0.6)] hover:brightness-110 flex items-center gap-2 transition-[filter,box-shadow] cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isEditMode ? (
                <Save className="w-4 h-4" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>
                {isSubmitting
                  ? isEditMode
                    ? "Saving..."
                    : "Creating..."
                  : isEditMode
                  ? "Save Changes"
                  : "Create Task"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;