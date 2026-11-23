import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  X,
  GitBranch,
  Calendar,
  Flag,
  Check,
  Plus,
  Trash2,
  MessageSquare,
  Send,
  Copy,
  Layers,
  Save,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

// --- Shared TypeScript Interfaces (Compatible with TaskBoardPage.tsx) ---
export type TaskStatus = 'todo' | 'in_progress' | 'review';
export type TaskPriority = 'High' | 'Medium' | 'Low';

export interface SubtaskItem {
  id: string;
  title: string;
  completed: boolean;
}

export interface TaskComment {
  id: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  timestamp: string;
}

export interface BoardTask {
  id: string;
  code: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  tags: { label: string; color: string }[];
  subtasksDone: number;
  subtasksTotal: number;
  commentsCount: number;
  dueDate: string;
  assigneeAvatar: string;
  assigneeName: string;
  linkedBranch?: string;
  // Optional detailed arrays (auto-hydrated if only counts exist in mock data)
  subtasks?: SubtaskItem[];
  comments?: TaskComment[];
}

interface TaskDetailModalProps {
  task: BoardTask | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (updatedTask: BoardTask) => void;
  onDelete?: (taskId: string) => void;
}

const STATUS_OPTIONS: { id: TaskStatus; label: string; dot: string }[] = [
  { id: 'todo', label: 'Todo', dot: 'bg-purple-400' },
  { id: 'in_progress', label: 'In Progress', dot: 'bg-amber-400' },
  { id: 'review', label: 'Review & Done', dot: 'bg-emerald-400' },
];

const PRIORITY_OPTIONS: { id: TaskPriority; style: string }[] = [
  { id: 'High', style: 'bg-rose-500/15 text-rose-300 border-rose-500/40' },
  { id: 'Medium', style: 'bg-amber-500/15 text-amber-300 border-amber-500/40' },
  { id: 'Low', style: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40' },
];

// Helper to seed realistic subtasks if a board card only passed numeric counts
const hydrateSubtasks = (task: BoardTask): SubtaskItem[] => {
  if (task.subtasks && task.subtasks.length > 0) return task.subtasks;
  const total = Math.max(task.subtasksTotal, 1);
  return Array.from({ length: total }).map((_, idx) => ({
    id: `${task.id}-sub-${idx}`,
    title:
      idx === 0
        ? 'Define TypeScript interfaces & Zod payload schema'
        : idx === 1
        ? 'Implement core handler & edge-case guards'
        : idx === 2
        ? 'Verify API integration & socket state sync'
        : `Complete milestone step #${idx + 1}`,
    completed: idx < task.subtasksDone,
  }));
};

const hydrateComments = (task: BoardTask): TaskComment[] => {
  if (task.comments && task.comments.length > 0) return task.comments;
  if (task.commentsCount === 0) return [];
  return [
    {
      id: `${task.id}-c1`,
      authorName: task.assigneeName,
      authorAvatar: task.assigneeAvatar,
      text: `Pushed initial structure to ${task.linkedBranch || 'feature branch'}. Ready for review once tests pass.`,
      timestamp: '2h ago',
    },
  ];
};

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  task,
  isOpen,
  onClose,
  onUpdate,
  onDelete,
}) => {
  // Editable Draft State
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [dueDate, setDueDate] = useState<string>('');
  const [linkedBranch, setLinkedBranch] = useState<string>('');
  const [subtasks, setSubtasks] = useState<SubtaskItem[]>([]);
  const [comments, setComments] = useState<TaskComment[]>([]);

  // Inline Inputs & UI States
  const [newSubtask, setNewSubtask] = useState<string>('');
  const [newComment, setNewComment] = useState<string>('');
  const [copiedBranch, setCopiedBranch] = useState<boolean>(false);
  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);

  // GSAP Refs
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);

  // Sync draft state whenever a new task is opened
  useEffect(() => {
    if (!task) return;
    setTitle(task.title);
    setDescription(task.description);
    setStatus(task.status);
    setPriority(task.priority);
    setDueDate(task.dueDate);
    setLinkedBranch(task.linkedBranch ?? '');
    setSubtasks(hydrateSubtasks(task));
    setComments(hydrateComments(task));
    setConfirmDelete(false);
    setNewSubtask('');
    setNewComment('');
  }, [task]);

  // 1. GSAP SLIDE-OVER ENTRANCE + ESCAPE KEY HANDLER
  useEffect(() => {
    if (!isOpen || !task) return;

    document.body.style.overflow = 'hidden';

    const ctx = gsap.context(() => {
      gsap.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.25, ease: 'power2.out' }
      );

      gsap.fromTo(
        drawerRef.current,
        { xPercent: 100, opacity: 0.7 },
        {
          xPercent: 0,
          opacity: 1,
          duration: 0.36,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleAnimatedClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
      ctx.revert();
    };
  }, [isOpen, task]);

  // 2. SMOOTH SLIDE-OUT EXIT ANIMATION
  const handleAnimatedClose = () => {
    if (!overlayRef.current || !drawerRef.current) {
      onClose();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setConfirmDelete(false);
        onClose();
      },
    });

    tl.to(drawerRef.current, {
      xPercent: 100,
      opacity: 0.6,
      duration: 0.24,
      ease: 'power2.in',
    }).to(
      overlayRef.current,
      {
        opacity: 0,
        duration: 0.18,
        ease: 'power2.in',
      },
      '-=0.14'
    );
  };

  if (!isOpen || !task) return null;

  // Subtask Progress Calculation
  const completedCount = subtasks.filter((s) => s.completed).length;
  const progressPercent =
    subtasks.length > 0 ? Math.round((completedCount / subtasks.length) * 100) : 0;

  // Subtask Handlers
  const handleToggleSubtask = (id: string) => {
    setSubtasks((prev) =>
      prev.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s))
    );
  };

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtask.trim()) return;
    setSubtasks((prev) => [
      ...prev,
      { id: `sub-${Date.now()}`, title: newSubtask.trim(), completed: false },
    ]);
    setNewSubtask('');
  };

  const handleRemoveSubtask = (id: string) => {
    setSubtasks((prev) => prev.filter((s) => s.id !== id));
  };

  // Comment Handler
  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setComments((prev) => [
      ...prev,
      {
        id: `comment-${Date.now()}`,
        authorName: 'John Carraher',
        authorAvatar:
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
        text: newComment.trim(),
        timestamp: 'Just now',
      },
    ]);
    setNewComment('');
  };

  const handleCopyBranch = () => {
    if (!linkedBranch.trim()) return;
    navigator.clipboard.writeText(`git checkout -b ${linkedBranch.trim()}`);
    setCopiedBranch(true);
    setTimeout(() => setCopiedBranch(false), 1800);
  };

  // Save & Sync Back to Kanban Board
  const handleSave = () => {
    const updatedTask: BoardTask = {
      ...task,
      title: title.trim() || task.title,
      description: description.trim(),
      status,
      priority,
      dueDate: dueDate.trim() || task.dueDate,
      linkedBranch: linkedBranch.trim() || undefined,
      subtasks,
      subtasksDone: completedCount,
      subtasksTotal: subtasks.length,
      comments,
      commentsCount: comments.length,
    };

    onUpdate(updatedTask);
    handleAnimatedClose();
  };

  const handleConfirmDelete = () => {
    if (!onDelete) return;
    onDelete(task.id);
    handleAnimatedClose();
  };

  return (
    <div
      ref={overlayRef}
      onClick={(e) => {
        if (e.target === overlayRef.current) handleAnimatedClose();
      }}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-drawer-title"
    >
      {/* Right-Side Slide-Over Drawer */}
      <div
        ref={drawerRef}
        className="relative w-full max-w-xl h-full bg-[#0c0a14] border-l border-purple-500/40 shadow-[-15px_0_55px_rgba(139,92,246,0.22)] flex flex-col"
      >
        {/* Top Accent Strip */}
        <div className="h-1 w-full bg-gradient-to-r from-purple-500 via-fuchsia-500 to-indigo-500 shrink-0" />

        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-white/[0.07] bg-[#110e1c]/90 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-mono text-xs font-bold text-purple-300 bg-purple-500/15 px-2.5 py-1 rounded-lg border border-purple-500/35 shrink-0">
              {task.code}
            </span>

            {linkedBranch && (
              <button
                type="button"
                onClick={handleCopyBranch}
                title="Copy git checkout command"
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07] text-[11px] font-mono text-zinc-300 transition-colors cursor-pointer truncate"
              >
                <GitBranch className="w-3 h-3 text-purple-400 shrink-0" />
                <span className="truncate max-w-[160px]">{linkedBranch}</span>
                {copiedBranch ? (
                  <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                ) : (
                  <Copy className="w-3 h-3 text-zinc-500 shrink-0" />
                )}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onDelete && !confirmDelete && (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                title="Delete task"
                className="p-2 rounded-xl bg-white/[0.04] hover:bg-rose-500/15 text-zinc-400 hover:text-rose-400 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={handleAnimatedClose}
              aria-label="Close task drawer"
              className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Optional Delete Confirmation Strip */}
        {confirmDelete && (
          <div className="px-6 py-3 bg-rose-500/10 border-b border-rose-500/30 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2 text-xs text-rose-200">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>Delete task {task.code} permanently?</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-2.5 py-1 rounded-lg bg-zinc-900 text-xs text-zinc-300 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        )}

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* 1. Title & Description */}
          <div className="space-y-3">
            <input
              id="task-drawer-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task title"
              className="w-full bg-transparent text-lg sm:text-xl font-extrabold text-white tracking-tight border border-transparent hover:border-white/[0.08] focus:border-purple-500/60 focus:bg-[#131020] rounded-xl px-2.5 py-1.5 -mx-2.5 focus:outline-none transition-colors"
            />

            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add technical specifications, acceptance criteria, or API notes..."
              className="w-full rounded-xl bg-[#131020] border border-white/[0.08] p-3.5 text-xs sm:text-sm text-zinc-300 placeholder-zinc-500 focus:outline-none focus:border-purple-500/60 transition-colors resize-none leading-relaxed"
            />
          </div>

          {/* 2. Status, Priority, Due Date & Branch Metadata Grid */}
          <div className="rounded-2xl bg-[#110e1c] border border-white/[0.07] p-4 space-y-4">
            {/* Status Pill Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-purple-400" />
                Status
              </span>
              <div className="flex items-center gap-1.5 bg-[#090811] p-1 rounded-xl border border-white/[0.06]">
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStatus(opt.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      status === opt.id
                        ? 'bg-purple-600/30 text-white border border-purple-500/50'
                        : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${opt.dot}`} />
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Priority Pill Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-white/[0.05]">
              <span className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
                <Flag className="w-3.5 h-3.5 text-purple-400" />
                Priority
              </span>
              <div className="flex items-center gap-1.5">
                {PRIORITY_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPriority(opt.id)}
                    className={`px-3 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                      priority === opt.id
                        ? opt.style
                        : 'bg-[#090811] text-zinc-400 border-white/[0.07] hover:text-zinc-200'
                    }`}
                  >
                    {opt.id}
                  </button>
                ))}
              </div>
            </div>

            {/* Branch & Due Date Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-white/[0.05]">
              <div>
                <label className="text-[11px] text-zinc-400 flex items-center gap-1.5 mb-1.5">
                  <GitBranch className="w-3 h-3 text-purple-400" />
                  Linked Git Branch
                </label>
                <input
                  type="text"
                  value={linkedBranch}
                  onChange={(e) => setLinkedBranch(e.target.value)}
                  placeholder="feat/task-branch"
                  className="w-full rounded-xl bg-[#090811] border border-white/[0.08] px-3 py-1.5 text-xs font-mono text-purple-200 placeholder-zinc-600 focus:outline-none focus:border-purple-500/60"
                />
              </div>

              <div>
                <label className="text-[11px] text-zinc-400 flex items-center gap-1.5 mb-1.5">
                  <Calendar className="w-3 h-3 text-purple-400" />
                  Due Date
                </label>
                <input
                  type="text"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  placeholder="e.g. Mar 18"
                  className="w-full rounded-xl bg-[#090811] border border-white/[0.08] px-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-purple-500/60"
                />
              </div>
            </div>

            {/* Assignee + Stack Tags */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/[0.05]">
              <div className="flex items-center gap-2">
                <img
                  src={task.assigneeAvatar}
                  alt={task.assigneeName}
                  className="w-6 h-6 rounded-full object-cover ring-1 ring-purple-500/40"
                />
                <span className="text-xs text-zinc-300 font-medium">
                  Assigned to <strong className="text-white">{task.assigneeName}</strong>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {task.tags.map((tag) => (
                  <span
                    key={tag.label}
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${tag.color}`}
                  >
                    {tag.label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Interactive Subtasks Checklist */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-400" />
                <span>Subtasks Checklist</span>
              </h3>
              <span className="text-xs font-semibold text-purple-300">
                {completedCount}/{subtasks.length} ({progressPercent}%)
              </span>
            </div>

            {/* Live Progress Bar */}
            <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
              <div
                style={{ width: `${progressPercent}%` }}
                className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-400 shadow-[0_0_10px_#a855f7] transition-[width] duration-300"
              />
            </div>

            {/* Checklist Items */}
            <div className="space-y-2">
              {subtasks.map((sub) => (
                <div
                  key={sub.id}
                  className="group flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-[#131020] border border-white/[0.05] hover:border-purple-500/30 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => handleToggleSubtask(sub.id)}
                    className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <span
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 transition-colors ${
                        sub.completed
                          ? 'bg-purple-500 text-white shadow-[0_0_8px_#a855f7]'
                          : 'border border-zinc-600'
                      }`}
                    >
                      {sub.completed && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                    <span
                      className={`text-xs truncate ${
                        sub.completed
                          ? 'line-through text-zinc-500'
                          : 'text-zinc-200'
                      }`}
                    >
                      {sub.title}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRemoveSubtask(sub.id)}
                    className="p-1 text-zinc-600 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    aria-label="Remove subtask"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Subtask Form */}
            <form onSubmit={handleAddSubtask} className="flex items-center gap-2">
              <input
                type="text"
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                placeholder="Add a new subtask..."
                className="flex-1 rounded-xl bg-[#131020] border border-white/[0.08] px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/60"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-purple-600 text-xs font-semibold text-white flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </form>
          </div>

          {/* 4. Comments & Activity Thread */}
          <div className="space-y-3 pt-2 border-t border-white/[0.06]">
            <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-purple-400" />
              <span>Discussion ({comments.length})</span>
            </h3>

            {comments.length === 0 ? (
              <p className="text-xs text-zinc-500 py-2">
                No comments yet. Drop a technical note or PR link below.
              </p>
            ) : (
              <div className="space-y-2.5">
                {comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="p-3 rounded-xl bg-[#131020] border border-white/[0.05] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <img
                          src={comment.authorAvatar}
                          alt={comment.authorName}
                          className="w-5 h-5 rounded-full object-cover"
                        />
                        <span className="text-xs font-semibold text-white">
                          {comment.authorName}
                        </span>
                      </div>
                      <span className="text-[10px] text-zinc-500">
                        {comment.timestamp}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed pl-7">
                      {comment.text}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Add Comment Composer */}
            <form onSubmit={handleAddComment} className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a comment or paste a commit hash..."
                className="flex-1 rounded-xl bg-[#131020] border border-white/[0.08] px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/60"
              />
              <button
                type="submit"
                className="p-2 rounded-xl bg-purple-600/25 hover:bg-purple-600 border border-purple-500/40 text-purple-200 hover:text-white transition-colors cursor-pointer"
                title="Post comment"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Sticky Drawer Footer */}
        <div className="px-6 py-4 border-t border-white/[0.07] bg-[#110e1c]/90 flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={handleAnimatedClose}
            className="px-4 py-2 rounded-xl text-xs font-medium bg-zinc-900 text-zinc-300 border border-white/10 hover:text-white hover:border-zinc-600 transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-purple-500 via-purple-600 to-indigo-600 text-white shadow-[0_0_22px_rgba(168,85,247,0.55)] hover:brightness-110 flex items-center gap-2 transition-[filter,box-shadow] cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskDetailModal;