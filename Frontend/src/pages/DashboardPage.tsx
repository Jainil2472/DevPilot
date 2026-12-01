import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import gsap from 'gsap';
import { Plus, ArrowUpRight, ChevronDown, Loader2 } from 'lucide-react';
import { DashboardHero } from '#/components/dashboard/DashboardHero';
import { ProjectFilterBar } from '#/components/dashboard/ProjectFilterBar';
import { ProjectCard } from '#/components/dashboard/ProjectCard';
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
import type { DashboardProject } from '#/types/dashboard.types';
import { useCurrentUser } from '#/hooks/Auth/useAuth';

interface OutletContextType {
  globalSearch?: string;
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

  // Replace with your useCurrentUser() values
  //user data 
  const { data: currentUserRes } = useCurrentUser();
const currentUser = currentUserRes?.data as
  | { _id?: string; username?: string; fullName?: string }
  | undefined;

const currentUserName =
  currentUser?.fullName || currentUser?.username || 'Developer';
const currentUserId = currentUser?._id ?? '';

  const {
    data: projectPagesData,
    isPending: isProjectsLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetUserProjectList(6);

  const pages = projectPagesData?.pages ?? [];

  const projects = useMemo<DashboardProject[]>(
    () =>
      pages.flatMap(
        (page: any) => page?.data?.userProject ?? page?.userProject ?? []
      ),
    [pages]
  );

  const latestPage = pages[pages.length - 1] as any;
  const latestPagination =
    latestPage?.data?.pagination ?? latestPage?.pagination;
  const totalProjectsCount = latestPagination?.totalProject ?? projects.length;

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (project) =>
        (project?.name ?? '').toLowerCase().includes(q) ||
        (project?.description ?? '').toLowerCase().includes(q)
    );
  }, [projects, searchQuery]);



  const getOwnerId = (project: DashboardProject): string => {
  const owner = (project as any)?.ownerId ?? (project as any)?.owner;
  if (!owner) return '';
  return typeof owner === 'string' ? owner : owner._id ?? '';
};


  // Animate header once on mount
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
    <div ref={dashboardRef} className="space-y-6 pb-10">
      <DashboardHero
        userName={currentUserName}
        pendingRequestsCount={0}
        activeTasksCount={0}
        projectsCount={totalProjectsCount}
        openPrsCount={0}
      />

      <ProjectFilterBar totalCount={totalProjectsCount} />

      {/* Full-Width Large Project Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {/* Card 1: Create New Project */}
        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="bento-project-card group relative min-h-[290px] rounded-3xl bg-gradient-to-b from-[#120e22]/85 to-[#0a0812]/95 border-2 border-dashed border-purple-500/40 hover:border-purple-400 p-7 flex flex-col items-center justify-center text-center transition-[border-color,box-shadow,transform] duration-300 cursor-pointer shadow-[0_12px_36px_rgba(0,0,0,0.45)] hover:shadow-[0_0_34px_rgba(168,85,247,0.22)] hover:-translate-y-1"
        >
          <div className="w-14 h-14 rounded-2xl bg-purple-500/15 border border-purple-500/40 flex items-center justify-center text-purple-300 group-hover:scale-110 group-hover:bg-purple-600 group-hover:text-white group-hover:shadow-[0_0_24px_rgba(168,85,247,0.75)] transition-transform duration-300 mb-4">
            <Plus className="w-6 h-6 stroke-[2.5]" />
          </div>

          <h3 className="text-base sm:text-lg font-bold text-white">
            Create New Project
          </h3>
          <p className="text-xs sm:text-sm text-zinc-400 mt-2 max-w-[240px] leading-relaxed">
            Initialize a workspace, organize tasks, and collaborate with your team.
          </p>

          <span className="mt-5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-xs font-medium text-purple-300 group-hover:border-purple-500/40">
            <span>Launch Wizard</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </button>

        {/* Project Cards */}
        {isProjectsLoading ? (
          <ProjectCardSkeleton count={5} variant="dashboard" />
        ) : (
          filteredProjects.map((project) => (
            <ProjectCard
              key={project._id}
              project={project}
              canManage={Boolean(currentUserId) && getOwnerId(project) === currentUserId}              
              onOpenTasks={(p) => navigate(`/projects/${p._id}/tasks`)}
              onEdit={(p) => setEditingProject(p)}
              onDelete={(p) => setDeletingProject(p)}
            />
          ))
        )}
      </div>

      {/* Pagination Footer */}
      {!isProjectsLoading && (hasNextPage || projects.length > 0) && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-xs text-zinc-400">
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