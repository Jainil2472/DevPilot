import React, { useState, useEffect, useRef, useMemo } from "react";
import { useParams, useNavigate, useOutletContext } from "react-router-dom";
import gsap from "gsap";
import {
  ArrowLeft,
  Plus,
  Search,
  AlertCircle,
  RefreshCw,
  KanbanSquare,
  Users,
  ChevronLeft,
  ChevronRight,
  UserCheck,
} from "lucide-react";
import { useCurrentUser } from "#/hooks/Auth/useAuth";
import {
  useProjectTasks,
  useProjectMembers,
  useCreateTask,
  useUpdateTask,
  useDeleteTask,
  type TaskScope,
} from "#/hooks/task/useTasks";
import { TaskCard } from "#/components/task/TaskCard";
import { UserAvatar } from "#/components/ui/userAvatar";
import TaskModal from "#/components/modals/TaskModal";
import ConfirmDeleteModal from "#/components/ui/ConfirmDeleteModal";
import type {
  CreateTaskPayload,
  TaskPriority,
  TaskStatus,
  UpdateTaskPayload,
} from "#/schemas/task.schema";
import type { TaskItem } from "#/types/task.types";
import ProjectTeamModal from "#/components/modals/ProjectTeamModal";

interface OutletContextType {
  globalSearch?: string;
}

const COLUMNS: {
  id: TaskStatus;
  label: string;
  dotClass: string;
  accentBorder: string;
}[] = [
  {
    id: "TODO",
    label: "To Do",
    dotClass: "bg-zinc-400",
    accentBorder: "border-zinc-700/60",
  },
  {
    id: "IN_PROGRESS",
    label: "In Progress",
    dotClass: "bg-purple-400 shadow-[0_0_8px_#a855f7]",
    accentBorder: "border-purple-500/35",
  },
  {
    id: "IN_REVIEW",
    label: "In Review",
    dotClass: "bg-amber-400 shadow-[0_0_8px_#fbbf24]",
    accentBorder: "border-amber-500/35",
  },
  {
    id: "DONE",
    label: "Done",
    dotClass: "bg-emerald-400 shadow-[0_0_8px_#34d399]",
    accentBorder: "border-emerald-500/35",
  },
];

const getRefId = (ref: TaskItem["createdBy"] | TaskItem["assigneeId"]): string => {
  if (!ref) return "";
  return typeof ref === "string" ? ref : ref._id;
};

const TaskBoardPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const outletContext = useOutletContext<OutletContextType | undefined>();
  const globalSearch = outletContext?.globalSearch ?? "";

  const [taskScope, setTaskScope] = useState<TaskScope>("all");
  const [page, setPage] = useState<number>(1);
  const [priorityFilter, setPriorityFilter] = useState<"ALL" | TaskPriority>("ALL");
  const [assigneeFilter, setAssigneeFilter] = useState<string>("ALL");
  const [localSearch, setLocalSearch] = useState("");

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createDefaultStatus, setCreateDefaultStatus] = useState<TaskStatus>("TODO");
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [deletingTask, setDeletingTask] = useState<TaskItem | null>(null);
  const [movingTaskId, setMovingTaskId] = useState<string | null>(null);
  const [inlineActionError, setInlineActionError] = useState<string | null>(null);

  const pageRef = useRef<HTMLDivElement | null>(null);
  const hasAnimatedRef = useRef(false);

  // --- Current User & Active Project Members ---
  const { data: currentUserRes } = useCurrentUser();
  const currentUserId =
    (currentUserRes?.data as { _id?: string } | undefined)?._id ?? "";

  const {
    data: members = [],
    isPending: isMembersLoading,
  } = useProjectMembers(projectId);

  const currentMember = useMemo(
    () => members.find((m) => m.userId === currentUserId) ?? null,
    [members, currentUserId]
  );

  const isActiveMember = Boolean(currentMember);
  const isPrivileged =
    currentMember?.role === "OWNER" || currentMember?.role === "ADMIN";

  // --- Server-Side Paginated & Filtered Tasks Query ---
  const queryParams = useMemo(
    () => ({
      page,
      limit: 20,
      ...(priorityFilter !== "ALL" ? { priority: priorityFilter } : {}),
    }),
    [page, priorityFilter]
  );

  const {
    data: tasksResponse,
    isPending: isTasksLoading,
    isError: isTasksError,
    error: tasksError,
    refetch,
  } = useProjectTasks(projectId, taskScope, queryParams);

  const {
    mutate: createTask,
    isPending: isCreating,
    error: createError,
    reset: resetCreate,
  } = useCreateTask(projectId);

  const {
    mutate: updateTask,
    isPending: isUpdating,
    error: updateError,
    reset: resetUpdate,
  } = useUpdateTask(projectId);

  const {
    mutate: deleteTask,
    isPending: isDeleting,
    error: deleteError,
    reset: resetDelete,
  } = useDeleteTask(projectId);

  // Unwrap `{ tasks, pagination }` safely
  const tasks = useMemo<TaskItem[]>(() => {
    const raw = tasksResponse as any;
    if (Array.isArray(raw?.data?.tasks)) return raw.data.tasks;
    if (Array.isArray(raw?.tasks)) return raw.tasks;
    return [];
  }, [tasksResponse]);

  const pagination =
    (tasksResponse as any)?.data?.pagination ??
    (tasksResponse as any)?.pagination;

  const queryText = (localSearch || globalSearch).trim().toLowerCase();

  // Client-side filter for instant search + member avatar filter
  const visibleTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesAssignee =
        assigneeFilter === "ALL"
          ? true
          : assigneeFilter === "UNASSIGNED"
          ? !getRefId(task.assigneeId)
          : getRefId(task.assigneeId) === assigneeFilter;

      const matchesQuery =
        !queryText ||
        (task.title ?? "").toLowerCase().includes(queryText) ||
        (task.description ?? "").toLowerCase().includes(queryText);

      return matchesAssignee && matchesQuery;
    });
  }, [tasks, assigneeFilter, queryText]);

  const tasksByStatus = useMemo(() => {
    const grouped: Record<TaskStatus, TaskItem[]> = {
      TODO: [],
      IN_PROGRESS: [],
      IN_REVIEW: [],
      DONE: [],
    };
    for (const task of visibleTasks) {
      const bucket = grouped[task.status] ?? grouped.TODO;
      bucket.push(task);
    }
    return grouped;
  }, [visibleTasks]);

  // Reset to page 1 when switching scope or priority filter
  const handleScopeChange = (nextScope: TaskScope) => {
    setTaskScope(nextScope);
    setPage(1);
    if (nextScope === "mine") setAssigneeFilter("ALL");
  };

  const handlePriorityChange = (nextPriority: "ALL" | TaskPriority) => {
    setPriorityFilter(nextPriority);
    setPage(1);
  };

  useEffect(() => {
    if (isTasksLoading || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".kanban-col",
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.42,
          stagger: 0.07,
          ease: "power3.out",
          clearProps: "transform",
        }
      );
    }, pageRef);

    return () => ctx.revert();
  }, [isTasksLoading]);

  // --- Permission Checks Mirroring Your Backend Service ---
  const canEditTask = (task: TaskItem) => {
    if (!isActiveMember) return false;
    const isCreator = getRefId(task.createdBy) === currentUserId;
    const isAssignee = getRefId(task.assigneeId) === currentUserId;
    return isPrivileged || isCreator || isAssignee;
  };

  const canDeleteTask = (task: TaskItem) => {
    if (!isActiveMember) return false;
    const isCreator = getRefId(task.createdBy) === currentUserId;
    return isPrivileged || isCreator;
  };

  // --- Handlers ---
  const handleOpenCreateForColumn = (status: TaskStatus = "TODO") => {
    setCreateDefaultStatus(status);
    setEditingTask(null);
    setIsCreateOpen(true);
  };

  const handleCreateSubmit = (payload: CreateTaskPayload) => {
    createTask(payload, {
      onSuccess: () => setIsCreateOpen(false),
    });
  };

  const handleUpdateSubmit = (taskId: string, payload: UpdateTaskPayload) => {
    updateTask(
      { taskId, payload },
      {
        onSuccess: () => setEditingTask(null),
      }
    );
  };

  const handleQuickStatusChange = (taskId: string, nextStatus: TaskStatus) => {
    setInlineActionError(null);
    setMovingTaskId(taskId);
    updateTask(
      { taskId, payload: { status: nextStatus } },
      {
        onError: (err) => {
          setInlineActionError(
            err.response?.data?.message || "Unable to update task status."
          );
        },
        onSettled: () => setMovingTaskId(null),
      }
    );
  };

  const handleConfirmDelete = () => {
    if (!deletingTask) return;
    deleteTask(deletingTask._id, {
      onSuccess: () => setDeletingTask(null),
    });
  };

  const handleCloseTaskModal = () => {
    resetCreate();
    resetUpdate();
    setIsCreateOpen(false);
    setEditingTask(null);
  };

  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);

  if (!projectId) {
    return (
      <div className="py-20 text-center space-y-3">
        <p className="text-sm text-zinc-400">No project selected.</p>
        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          className="px-4 py-2 rounded-xl bg-purple-600 text-xs font-semibold text-white cursor-pointer"
        >
          Back to Projects
        </button>
      </div>
    );
  }

  return (
    <div ref={pageRef} className="space-y-6 pb-10">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#0d0b16] border border-white/[0.08] text-xs font-medium text-zinc-300 hover:text-white hover:border-purple-500/45 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-purple-400" />
          <span>Back to Projects</span>
        </button>

        <div className="flex items-center gap-3">
          {/* Active Project Members Strip */}
          {members.length > 0 && (
            <div
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0d0b16] border border-white/[0.08]"
              title="Active project members"
            >
              <Users className="w-3.5 h-3.5 text-purple-400" />
              <div className="flex items-center -space-x-2">
                {members.slice(0, 5).map((member) => (
                  <button
                    key={member.userId}
                    type="button"
                    onClick={() =>
                      setAssigneeFilter((prev) =>
                        prev === member.userId ? "ALL" : member.userId
                      )
                    }
                    title={`Filter by @${member.username} (${member.role})`}
                    className={`rounded-full transition-transform hover:scale-110 cursor-pointer ${
                      assigneeFilter === member.userId
                        ? "ring-2 ring-purple-400 z-10"
                        : ""
                    }`}
                  >
                    <UserAvatar
                      src={member.avatarUrl}
                      name={member.username}
                      size="xs"
                    />
                  </button>
                ))}
              </div>
              <span className="text-[11px] text-zinc-400 ml-1">
                {members.length}
              </span>
            </div>
          )}

          {isActiveMember && (
            <button
              type="button"
              onClick={() => setIsTeamModalOpen(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#131020] hover:bg-purple-600/20 text-purple-200 border border-purple-500/35 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Users className="w-3.5 h-3.5 text-purple-400" />
              <span>{isPrivileged ? "Team & Requests" : "Team"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Header, Scope Toggle & Filters */}
      <section className="rounded-3xl bg-[#0c0a14] border border-purple-500/30 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
              <KanbanSquare className="w-5 h-5 text-purple-400" />
              <span>Project Task Board</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/15 text-purple-300 border border-purple-500/30">
                {pagination?.totalTasks ?? tasks.length}
              </span>
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              {isActiveMember
                ? "Assign tasks to active project members, track priorities, and move items across stages."
                : "Read-only public view — join this project to create or update tasks."}
            </p>
          </div>

          {/* All Tasks vs My Assigned Tasks Switcher */}
          {isActiveMember && (
            <div className="inline-flex items-center bg-[#131020] p-1 rounded-xl border border-white/[0.08] self-start">
              <button
                type="button"
                onClick={() => handleScopeChange("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  taskScope === "all"
                    ? "bg-purple-600 text-white shadow-[0_0_12px_rgba(168,85,247,0.45)]"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                All Tasks
              </button>
              <button
                type="button"
                onClick={() => handleScopeChange("mine")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  taskScope === "mine"
                    ? "bg-purple-600 text-white shadow-[0_0_12px_rgba(168,85,247,0.45)]"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Assigned to Me</span>
              </button>
            </div>
          )}
        </div>

        {/* Search + Member Dropdown Filter + Priority Filter */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/[0.06]">
          <div className="relative flex-1 min-w-[200px] sm:max-w-xs">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search tasks by title..."
              className="w-full rounded-xl bg-[#131020] border border-white/[0.08] pl-8 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/60"
            />
          </div>

          {taskScope === "all" && (
            <select
              aria-label="Filter by assignee"
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              className="rounded-xl bg-[#131020] border border-white/[0.08] px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-purple-500/60 cursor-pointer"
            >
              <option value="ALL" className="bg-[#0c0a14]">
                All Assignees
              </option>
              <option value="UNASSIGNED" className="bg-[#0c0a14]">
                Unassigned
              </option>
              {members.map((m) => (
                <option key={m.userId} value={m.userId} className="bg-[#0c0a14]">
                  @{m.username}
                </option>
              ))}
            </select>
          )}

          {/* Priority Filter (Hits Backend Query) */}
          <div className="flex flex-wrap items-center bg-[#131020] p-1 rounded-xl border border-white/[0.07] text-[11px]">
            {(["ALL", "URGENT", "HIGH", "MEDIUM", "LOW"] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => handlePriorityChange(lvl)}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                  priorityFilter === lvl
                    ? "bg-purple-600 text-white shadow-[0_0_10px_rgba(168,85,247,0.45)]"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {lvl === "ALL" ? "All" : lvl}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Inline Action Error */}
      {inlineActionError && (
        <div
          role="alert"
          className="px-4 py-3 rounded-2xl bg-rose-500/10 border border-rose-500/40 flex items-center justify-between gap-3 text-xs text-rose-300"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{inlineActionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setInlineActionError(null)}
            className="text-rose-200 hover:text-white font-semibold cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Fetch Error or 4-Column Kanban Grid */}
      {isTasksError ? (
        <div className="rounded-3xl bg-[#0c0a14] border border-rose-500/35 p-10 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
          <p className="text-sm font-semibold text-white">
            {tasksError?.response?.data?.message || "Failed to load project tasks."}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-semibold text-white cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-start">
            {COLUMNS.map((col) => {
              const colTasks = tasksByStatus[col.id];

              return (
                <div
                  key={col.id}
                  className={`kanban-col rounded-2xl bg-[#0c0a14] border ${col.accentBorder} p-4 space-y-3.5 min-h-[420px] flex flex-col`}
                >
                  <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${col.dotClass}`} />
                      <h2 className="text-sm font-bold text-white">{col.label}</h2>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/[0.06] text-zinc-300">
                        {colTasks.length}
                      </span>
                    </div>

                    {isActiveMember && (
                      <button
                        type="button"
                        onClick={() => handleOpenCreateForColumn(col.id)}
                        title={`Add task to ${col.label}`}
                        className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-3 flex-1">
                    {isTasksLoading ? (
                      Array.from({ length: 2 }).map((_, idx) => (
                        <div
                          key={idx}
                          className="h-32 rounded-2xl bg-white/[0.04] border border-white/[0.05] animate-pulse"
                        />
                      ))
                    ) : colTasks.length === 0 ? (
                      <div className="h-32 rounded-2xl border border-dashed border-white/[0.07] flex flex-col items-center justify-center text-center p-4">
                        <p className="text-xs text-zinc-500">No tasks here</p>
                        {isActiveMember && (
                          <button
                            type="button"
                            onClick={() => handleOpenCreateForColumn(col.id)}
                            className="mt-2 text-[11px] font-semibold text-purple-300 hover:text-purple-200 cursor-pointer"
                          >
                            + Add task
                          </button>
                        )}
                      </div>
                    ) : (
                      colTasks.map((task) => (
                        <TaskCard
                          key={task._id}
                          task={task}
                          canEdit={canEditTask(task)}
                          canDelete={canDeleteTask(task)}
                          isUpdatingStatus={movingTaskId === task._id}
                          onStatusChange={handleQuickStatusChange}
                          onEdit={(t:any) => setEditingTask(t)}
                          onDelete={(t:any) => setDeletingTask(t)}
                        />
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Server-Side Pagination Footer */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 text-xs text-zinc-400">
              <span>
                Page <strong className="text-white">{pagination.currentPage}</strong>{" "}
                of <strong className="text-white">{pagination.totalPages}</strong> (
                {pagination.totalTasks} tasks)
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!pagination.hasPreviousPage}
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  className="px-3 py-1.5 rounded-xl bg-[#0d0b16] border border-white/[0.08] hover:border-purple-500/45 text-zinc-200 inline-flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  disabled={!pagination.hasNextPage}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1.5 rounded-xl bg-[#0d0b16] border border-white/[0.08] hover:border-purple-500/45 text-zinc-200 inline-flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* CREATE / EDIT TASK MODAL */}
      <TaskModal
        isOpen={isCreateOpen || Boolean(editingTask)}
        initialTask={editingTask}
        defaultStatus={createDefaultStatus}
        members={members}
        isMembersLoading={isMembersLoading}
        isSubmitting={isCreating || isUpdating}
        serverError={
          (createError || updateError)?.response?.data?.message ?? null
        }
        onClose={handleCloseTaskModal}
        onCreateSubmit={handleCreateSubmit}
        onUpdateSubmit={handleUpdateSubmit}
      />

      {/* CONFIRM DELETE TASK MODAL */}
      <ConfirmDeleteModal
        isOpen={Boolean(deletingTask)}
        title="Delete Task"
        itemName={deletingTask?.title}
        requireNameMatch={false}
        description="This task will be permanently removed from the project board."
        isLoading={isDeleting}
        errorMessage={deleteError?.response?.data?.message ?? null}
        onClose={() => {
          resetDelete();
          setDeletingTask(null);
        }}
        onConfirm={handleConfirmDelete}
      />
      <ProjectTeamModal
        isOpen={isTeamModalOpen}
        projectId={projectId}
        canManage={isPrivileged}
        onClose={() => setIsTeamModalOpen(false)}
      />
    </div>
  );
};

export default TaskBoardPage;