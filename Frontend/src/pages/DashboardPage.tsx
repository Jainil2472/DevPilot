import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import gsap from 'gsap';
import { Plus, ArrowUpRight, ChevronDown, Loader2 } from 'lucide-react';
import { DashboardHero } from '#/components/dashboard/DashboardHero';
import { ProjectFilterBar } from '#/components/dashboard/ProjectFilterBar';
import { ProjectCard } from '#/components/dashboard/ProjectCard';
import { MyTasksWidget } from '#/components/dashboard/MyTasksWidget';
import { JoinRequestsWidget } from '#/components/dashboard/JoinRequestsWidget';
import { PartnerChatsWidget } from '#/components/dashboard/PartnerChatsWidget';
import ProjectCardSkeleton from '#/components/ui/ProjectCardSkeleton';
import CreateProjectModal from '#/components/modals/CreateProjectModal';
import ConfirmDeleteModal from '#/components/ui/ConfirmDeleteModal';
import { useGetUserProjectList } from '#/hooks/project/useProjects';
import {
  useCreateProject,
  useDeleteProject,
  useUpdateProject,
} from '#/hooks/project/useProjectMutations';
import type {
  CreateProjectPayload,
  UpdateProjectPayload,
} from '#/schemas/project.schema';
import type {
  DashboardProject,
  DashboardTask,
  DashboardJoinRequest,
  DashboardPartnerChat,
} from '#/types/dashboard.types';

interface OutletContextType {
  globalSearch?: string;
  openCreateProjectModal?: () => void;
}

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const outletContext = useOutletContext<OutletContextType | undefined>();
  const searchQuery = outletContext?.globalSearch ?? '';

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<DashboardProject | null>(null);
  const [deletingProject, setDeletingProject] = useState<DashboardProject | null>(null);

  const dashboardRef = useRef<HTMLDivElement | null>(null);
  const hasAnimatedCardsRef = useRef(false);

  // =========================================================
  // SERVER DATA HOOKS
  // =========================================================
  const currentUserName = 'Developer';
  const currentUserId = '';

  const {
    data: projectPagesData,
    isPending: isProjectsLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetUserProjectList();

  const pages = projectPagesData?.pages ?? [];

  // Flatten all loaded pages safely
  const projects = useMemo<DashboardProject[]>(
    () =>
      pages.flatMap(
        (page: any) => page?.data?.userProject ?? page?.userProject ?? []
      ),
    [pages]
  );

  // Read total count safely from latest pagination metadata
  const latestPage = pages[pages.length - 1] as any;
  const latestPagination =
    latestPage?.data?.pagination ?? latestPage?.pagination;
  const totalProjectsCount = latestPagination?.totalProject ?? projects.length;

  const tasks: DashboardTask[] = [];
  const isTasksLoading = false;

  const requests: DashboardJoinRequest[] = [];
  const isRequestsLoading = false;

  const chats: DashboardPartnerChat[] = [];
  const isChatsLoading = false;
  // =========================================================

  // Filter only by global search bar (shows all projects regardless of visibility)
  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (project) =>
        (project?.name ?? '').toLowerCase().includes(q) ||
        (project?.description ?? '').toLowerCase().includes(q)
    );
  }, [projects, searchQuery]);

  // Animate static shell once on mount
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.dash-header-item',
        { y: -14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.4,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );
      gsap.fromTo(
        '.right-panel-widget',
        { x: 18, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );
    }, dashboardRef);

    return () => ctx.revert();
  }, []);

  // Animate project cards once when initial API data arrives
  useEffect(() => {
    if (isProjectsLoading || projects.length === 0 || hasAnimatedCardsRef.current) {
      return;
    }
    hasAnimatedCardsRef.current = true;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.bento-project-card',
        { y: 20, opacity: 0, scale: 0.98 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.45,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,scale',
        }
      );
    }, dashboardRef);

    return () => ctx.revert();
  }, [isProjectsLoading, projects.length]);

  const handleToggleTask = (taskId: string) => {
    console.log('Toggle task:', taskId);
  };

  const handleAcceptRequest = (requestId: string) => {
    console.log('Accept request:', requestId);
  };

  const handleDeclineRequest = (requestId: string) => {
    console.log('Decline request:', requestId);
  };

  const activeTasksCount = tasks.filter((t) => !t.completed).length;

  const {
    mutate: createProject,
    isPending: isCreating,
    error: creationError,
    reset: resetCreate,
  } = useCreateProject();

  const {
    mutate: updateProject,
    isPending: isUpdating,
    error: updateError,
    reset: resetUpdate,
  } = useUpdateProject();

  const {
    mutate: deleteProject,
    isPending: isDeleting,
    error: deleteError,
    reset: resetDelete,
  } = useDeleteProject();

  const handleCreateSubmit = (payload: CreateProjectPayload) => {
    createProject(payload, {
      onSuccess: () => {
        setIsCreateModalOpen(false);
      },
    });
  };

  const handleUpdateSubmit = (projectId: string, payload: UpdateProjectPayload) => {
    updateProject(
      { projectId, payload },
      {
        onSuccess: () => {
          setEditingProject(null);
        },
      }
    );
  };

  const handleCloseProjectModal = () => {
    resetCreate();
    resetUpdate();
    setIsCreateModalOpen(false);
    setEditingProject(null);
  };

  const handleConfirmDelete = () => {
    if (!deletingProject) return;
    deleteProject(deletingProject._id, {
      onSuccess: () => {
        setDeletingProject(null);
      },
    });
  };

  return (
    <div
      ref={dashboardRef}
      className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-start"
    >
      {/* LEFT / CENTER WORKSPACE (8 Columns) */}
      <div className="xl:col-span-8 space-y-6">
        <DashboardHero
          userName={currentUserName}
          pendingRequestsCount={requests.length}
          activeTasksCount={activeTasksCount}
          projectsCount={totalProjectsCount}
          openPrsCount={0}
        />

        <ProjectFilterBar
          totalCount={totalProjectsCount}
          onOpenBoard={() => navigate('/tasks')}
        />

        {/* 3-Column Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Card 1: Create New Project */}
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="bento-project-card group relative min-h-[235px] rounded-2xl bg-gradient-to-b from-[#120e22]/80 to-[#0a0812]/90 border-2 border-dashed border-purple-500/40 hover:border-purple-400 p-5 flex flex-col items-center justify-center text-center transition-[border-color,box-shadow,background-color] duration-300 cursor-pointer shadow-[0_10px_30px_rgba(0,0,0,0.4)] hover:shadow-[0_0_30px_rgba(168,85,247,0.2)]"
          >
            <div className="w-12 h-12 rounded-2xl bg-purple-500/15 border border-purple-500/40 flex items-center justify-center text-purple-300 group-hover:scale-110 group-hover:bg-purple-600 group-hover:text-white group-hover:shadow-[0_0_24px_rgba(168,85,247,0.75)] transition-transform duration-300 mb-3.5">
              <Plus className="w-5 h-5 stroke-[2.5]" />
            </div>

            <h3 className="text-sm sm:text-base font-bold text-white">
              Create New Project
            </h3>
            <p className="text-xs text-zinc-400 mt-1.5 max-w-[195px] leading-relaxed">
              Initialize a repository, task board, and encrypted partner room.
            </p>

            <span className="mt-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.07] text-[10px] font-medium text-purple-300 group-hover:border-purple-500/40">
              <span>Launch Wizard</span>
              <ArrowUpRight className="w-3 h-3" />
            </span>
          </button>

          {/* Project Cards */}
          {isProjectsLoading ? (
            <ProjectCardSkeleton count={4} variant="dashboard" />
          ) : (
            filteredProjects.map((project) => (
              <ProjectCard
                key={project._id}
                project={project}
                canManage={!project.ownerId || project.ownerId === currentUserId}
                onOpen={(p) => navigate(`/projects/${p._id}`)}
                onEdit={(p) => setEditingProject(p)}
                onDelete={(p) => setDeletingProject(p)}
              />
            ))
          )}

          {/* My Tasks Card */}
          <MyTasksWidget
            tasks={tasks}
            isLoading={isTasksLoading}
            onToggleTask={handleToggleTask}
            onViewAll={() => navigate('/tasks')}
          />
        </div>

        {/* Pagination Footer ("Load More Projects") */}
        {!isProjectsLoading && (hasNextPage || projects.length > 0) && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1 text-xs text-zinc-400">
            <span>
              Showing <strong className="text-white">{filteredProjects.length}</strong> of{' '}
              <strong className="text-white">{totalProjectsCount}</strong> projects
              {latestPagination && latestPagination.totalPage > 1 && (
                <span className="text-zinc-500 ml-1.5">
                  (Page {latestPagination.currentPage} of {latestPagination.totalPage})
                </span>
              )}
            </span>

            {hasNextPage && (
              <button
                type="button"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                className="px-4 py-2 rounded-xl bg-[#120e22] hover:bg-purple-600/25 border border-purple-500/40 text-purple-200 font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isFetchingNextPage ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Loading more...</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3.5 h-3.5 text-purple-400" />
                    <span>Load More Projects</span>
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* RIGHT COLLABORATION PANEL (4 Columns) */}
      <div className="xl:col-span-4 space-y-5">
        <JoinRequestsWidget
          requests={requests}
          isLoading={isRequestsLoading}
          onAccept={handleAcceptRequest}
          onDecline={handleDeclineRequest}
          onViewAll={() => navigate('/requests')}
        />

        <PartnerChatsWidget
          chats={chats}
          isLoading={isChatsLoading}
          onOpenChat={(chatId) =>
            navigate('/chats', chatId ? { state: { chatId } } : undefined)
          }
        />
      </div>

      {/* CREATE / EDIT PROJECT MODAL */}
      <CreateProjectModal
        isOpen={isCreateModalOpen || Boolean(editingProject)}
        initialProject={editingProject}
        isSubmitting={isCreating || isUpdating}
        serverError={
          (creationError || updateError)?.response?.data?.message ?? null
        }
        onClose={handleCloseProjectModal}
        onCreateSubmit={handleCreateSubmit}
        onUpdateSubmit={handleUpdateSubmit}
      />

      {/* CONFIRM DELETE MODAL */}
      <ConfirmDeleteModal
        isOpen={Boolean(deletingProject)}
        title="Delete Project Workspace"
        itemName={deletingProject?.name}
        requireNameMatch={true}
        description="This will permanently delete the project, all Kanban tasks, and linked workspace settings. This action cannot be undone."
        isLoading={isDeleting}
        errorMessage={deleteError?.response?.data?.message ?? null}
        onClose={() => {
          resetDelete();
          setDeletingProject(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default DashboardPage;