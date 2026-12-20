import React, { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import gsap from "gsap";
import {
  Compass,
  Search,
  Globe,
  Clock,
  Send,
  ChevronDown,
  Loader2,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  Ban,
  Crown,
  X,
  FolderGit2,
} from "lucide-react";
import { useUserProfile } from "#/hooks/user/useProfileMutations";
import { useProjectDiscoveryList } from "#/hooks/discovery/useProjectDiscovery";
import {
  useSentJoinRequests,
  useSendJoinRequest,
  useCancelJoinRequest,
} from "#/hooks/membership/useMembership";
import { UserAvatar } from "#/components/ui/userAvatar";
import ProjectCardSkeleton from "#/components/ui/ProjectCardSkeleton";
import type {
  DiscoveryProjectItem,
  DiscoveryProjectOwner,
} from "#/types/projectDiscovery.types";

interface OutletContextType {
  globalSearch?: string;
}

interface ExtendedOwner extends DiscoveryProjectOwner {
  displayName?: string | null;
  fullName?: string | null;
}

const POPULAR_STACK_FILTERS = [
  "All",
  "TypeScript",
  "React",
  "Node.js",
  "Next.js",
  "Docker",
  "MongoDB",
  "Python",
  "Java",
];

const STATUS_STYLES: Record<string, string> = {
  PLANNING: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  ACTIVE: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  IN_PROGRESS: "bg-purple-500/15 text-purple-300 border-purple-500/30",
  COMPLETED: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
};

const getOwnerObj = (
  owner: DiscoveryProjectItem["ownerId"]
): ExtendedOwner | null =>
  typeof owner === "object" && owner !== null ? (owner as ExtendedOwner) : null;

const getOwnerId = (owner: DiscoveryProjectItem["ownerId"]): string =>
  typeof owner === "string" ? owner : owner?._id ?? "";

const formatShortDate = (iso?: string) => {
  if (!iso) return "Recently updated";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Recently updated";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const ProjectDiscoveryPage: React.FC = () => {
  const navigate = useNavigate();
  const outletContext = useOutletContext<OutletContextType | undefined>();
  const globalSearch = outletContext?.globalSearch ?? "";

  const [localSearch, setLocalSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedTech, setSelectedTech] = useState("All");
  const [joinTarget, setJoinTarget] = useState<DiscoveryProjectItem | null>(null);
  const [joinMessage, setJoinMessage] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const pageRef = useRef<HTMLDivElement | null>(null);
  const hasAnimatedRef = useRef(false);

  const rawSearch = (localSearch || globalSearch).trim();

  // Debounce search query before triggering backend fetch
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(rawSearch);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [rawSearch]);

  // --- Current User Profile (GET /userProfile/profile) ---
  const { data: userProfileRes } = useUserProfile();
  const currentUserProfile = userProfileRes?.data;
  const currentUserId = currentUserProfile?._id ?? "";

  // --- Discovery Infinite Query ---
  const {
    data: discoveryData,
    isPending: isDiscoveryLoading,
    isError: isDiscoveryError,
    error: discoveryError,
    refetch: refetchDiscovery,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useProjectDiscoveryList(10, debouncedSearch);

  // --- Membership Request Hooks ---
  const { data: sentRequests = [] } = useSentJoinRequests();
  const sendJoinMutation = useSendJoinRequest();
  const cancelJoinMutation = useCancelJoinRequest();

  // Map projectId -> pending requestId so cards know exact pending status
  const pendingRequestByProjectId = useMemo(() => {
    const map = new Map<string, string>();
    for (const req of sentRequests) {
      if (req.status !== "PENDING") continue;
      const pid =
        typeof req.projectId === "string" ? req.projectId : req.projectId?._id;
      if (pid) map.set(pid, req._id);
    }
    return map;
  }, [sentRequests]);

  // Flatten paginated discovery projects
  const projects = useMemo<DiscoveryProjectItem[]>(() => {
    const pages = discoveryData?.pages ?? [];
    return pages.flatMap((page: any) => page?.projects ?? []);
  }, [discoveryData]);

  const latestPagination = useMemo(() => {
    const pages = discoveryData?.pages ?? [];
    return pages[pages.length - 1]?.pagination;
  }, [discoveryData]);

  const totalProjects = latestPagination?.totalProjects ?? projects.length;

  // Case-insensitive client filter for tech stack pills
  const filteredProjects = useMemo(() => {
    if (selectedTech === "All") return projects;
    const needle = selectedTech.toLowerCase();
    return projects.filter((project) =>
      (project.techStack ?? []).some(
        (tech: string) => tech.toLowerCase() === needle
      )
    );
  }, [projects, selectedTech]);

  // One-time entrance animation
  useEffect(() => {
    if (isDiscoveryLoading || projects.length === 0 || hasAnimatedRef.current) {
      return;
    }
    hasAnimatedRef.current = true;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".discovery-card",
        { y: 20, opacity: 0, scale: 0.98 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.45,
          stagger: 0.05,
          ease: "power3.out",
          clearProps: "transform,scale",
        }
      );
    }, pageRef);

    return () => ctx.revert();
  }, [isDiscoveryLoading, projects.length]);

  // --- Handlers ---
  const handleConfirmSendRequest = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!joinTarget) return;

    setFeedback(null);
    sendJoinMutation.mutate(
      {
        projectId: joinTarget._id,
        message: joinMessage.trim() || undefined,
      },
      {
        onSuccess: (res) => {
          setFeedback({
            type: "success",
            text:
              res.message || `Join request sent for "${joinTarget.name}".`,
          });
          setJoinTarget(null);
          setJoinMessage("");
        },
        onError: (err) => {
          setFeedback({
            type: "error",
            text:
              err.response?.data?.message || "Failed to send join request.",
          });
        },
      }
    );
  };

  const handleCancelRequest = (requestId: string, projectName: string) => {
    setFeedback(null);
    cancelJoinMutation.mutate(
      { requestId },
      {
        onSuccess: (res) => {
          setFeedback({
            type: "success",
            text:
              res.message || `Cancelled join request for "${projectName}".`,
          });
        },
        onError: (err) => {
          setFeedback({
            type: "error",
            text:
              err.response?.data?.message || "Could not cancel join request.",
          });
        },
      }
    );
  };

  return (
    <div ref={pageRef} className="space-y-6 pb-12">
      {/* HERO HEADER + SEARCH + TECH STACK FILTERS */}
      <section className="relative rounded-3xl bg-gradient-to-br from-[#140f26] via-[#0d0b18] to-[#090812] border border-purple-500/30 p-6 sm:p-7 overflow-hidden shadow-[0_14px_40px_rgba(0,0,0,0.45)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 w-64 h-64 rounded-full bg-purple-600/20 blur-3xl"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-[11px] font-semibold text-purple-300 mb-2">
              <Compass className="w-3.5 h-3.5 text-purple-400" />
              <span>Public Workspaces</span>
            </div>

            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Project Discovery
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/15 text-purple-300 border border-purple-500/30">
                {totalProjects}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-zinc-400 mt-1">
              Explore open developer builds, inspect their public boards, and request to join a team.
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search public projects..."
              className="w-full rounded-2xl bg-[#090710]/90 border border-white/[0.09] pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/60 transition-colors"
            />
          </div>
        </div>

        {/* Tech Stack Filter Pills */}
        <div className="relative z-10 flex flex-wrap items-center gap-2 mt-5 pt-4 border-t border-white/[0.06]">
          {POPULAR_STACK_FILTERS.map((tech) => (
            <button
              key={tech}
              type="button"
              onClick={() => setSelectedTech(tech)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                selectedTech === tech
                  ? "bg-purple-600 text-white border-purple-400 shadow-[0_0_16px_rgba(168,85,247,0.45)]"
                  : "bg-[#110e1c] text-zinc-400 border-white/[0.07] hover:text-white hover:border-purple-500/40"
              }`}
            >
              {tech}
            </button>
          ))}
        </div>
      </section>

      {/* FEEDBACK BANNER */}
      {feedback && (
        <div
          role="alert"
          className={`px-4 py-3 rounded-2xl border flex items-center justify-between gap-3 text-xs ${
            feedback.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/35 text-emerald-300"
              : "bg-rose-500/10 border-rose-500/40 text-rose-300"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="font-semibold hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* PROJECTS GRID */}
      {isDiscoveryError ? (
        <div className="rounded-3xl bg-[#0d0b16] border border-rose-500/35 p-10 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
          <p className="text-sm font-semibold text-white">
            {discoveryError?.response?.data?.message ||
              "Failed to load public projects."}
          </p>
          <button
            type="button"
            onClick={() => refetchDiscovery()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-semibold text-white cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      ) : isDiscoveryLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          <ProjectCardSkeleton count={6} variant="dashboard" />
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="rounded-3xl bg-[#0d0b16] border border-white/[0.07] py-16 text-center space-y-2">
          <FolderGit2 className="w-8 h-8 text-zinc-600 mx-auto" />
          <p className="text-sm font-semibold text-white">
            No matching public projects found
          </p>
          <p className="text-xs text-zinc-400">
            Try clearing your search or selecting another tech stack filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredProjects.map((project) => {
            const owner = getOwnerObj(project.ownerId);
            const ownerId = getOwnerId(project.ownerId);
            const isOwner = Boolean(currentUserId) && ownerId === currentUserId;

            // Use live userProfile data when the project belongs to the signed-in user
            const ownerUsername =
              owner?.username ||
              (isOwner ? currentUserProfile?.username : "") ||
              "developer";
            const ownerDisplayName =
              owner?.displayName ||
              owner?.fullName ||
              (isOwner ? currentUserProfile?.displayName : "") ||
              ownerUsername;
            const ownerAvatarUrl = isOwner
              ? currentUserProfile?.avatarUrl ?? owner?.avatarUrl ?? null
              : owner?.avatarUrl ?? null;

            const pendingRequestId = pendingRequestByProjectId.get(project._id);
            const isCancellingThis =
              cancelJoinMutation.isPending &&
              cancelJoinMutation.variables?.requestId === pendingRequestId;

            const techStack = project.techStack ?? [];
            const visibleTech = techStack.slice(0, 6);
            const extraTechCount = Math.max(techStack.length - 6, 0);
            const statusKey = (project.status ?? "PLANNING").toUpperCase();

            return (
              <div
                key={project._id}
                className="discovery-card group relative min-h-[300px] rounded-3xl bg-[#0d0b16] border border-white/[0.08] hover:border-purple-500/55 p-6 flex flex-col justify-between transition-[border-color,box-shadow,transform] duration-300 shadow-[0_12px_36px_rgba(0,0,0,0.45)] hover:shadow-[0_0_36px_rgba(139,92,246,0.22)] hover:-translate-y-1 overflow-hidden"
              >
                {/* Top Gradient Strip */}
                <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-purple-500 via-fuchsia-500 to-indigo-500 opacity-75 group-hover:opacity-100 transition-opacity" />

                {/* TOP BODY */}
                <div className="space-y-3.5 pt-1">
                  {/* Badges Row */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border ${
                        STATUS_STYLES[statusKey] ??
                        "bg-zinc-800 text-zinc-300 border-white/10"
                      }`}
                    >
                      {statusKey.replace("_", " ")}
                    </span>

                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                      <Globe className="w-3 h-3" />
                      Public
                    </span>
                  </div>

                  {/* Name & Description */}
                  <div>
                    <h2 className="text-lg font-extrabold text-white group-hover:text-purple-200 transition-colors line-clamp-1">
                      {project.name}
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-400 mt-1.5 line-clamp-3 leading-relaxed">
                      {project.description}
                    </p>
                  </div>

                  {/* Tech Stack Tags */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {visibleTech.map((tech: string) => (
                      <span
                        key={tech}
                        className="px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-purple-500/15 text-purple-200 border border-purple-500/30"
                      >
                        {tech}
                      </span>
                    ))}
                    {extraTechCount > 0 && (
                      <span className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-white/[0.05] text-zinc-400 border border-white/[0.08]">
                        +{extraTechCount} more
                      </span>
                    )}
                  </div>
                </div>

                {/* FOOTER: OWNER + DATE + ACTIONS */}
                <div className="pt-5 mt-5 border-t border-white/[0.06] space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (isOwner) {
                          navigate("/settings");
                        } else if (owner?.username) {
                          navigate(`/u/${owner.username}`);
                        }
                      }}
                      className="flex items-center gap-2 min-w-0 hover:opacity-90 cursor-pointer text-left"
                    >
                      <UserAvatar
                        src={ownerAvatarUrl}
                        name={ownerDisplayName}
                        size="xs"
                      />
                      <span className="text-xs font-semibold text-zinc-200 truncate">
                        @{ownerUsername}
                      </span>
                    </button>

                    <span className="text-[11px] text-zinc-500 inline-flex items-center gap-1 shrink-0">
                      <Clock className="w-3 h-3" />
                      {formatShortDate(project.updatedAt ?? project.createdAt)}
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2">
                    {isOwner ? (
                      <span className="flex-1 py-2 px-3 rounded-xl text-xs font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/30 inline-flex items-center justify-center gap-1.5">
                        <Crown className="w-3.5 h-3.5" />
                        <span>Your Project</span>
                      </span>
                    ) : pendingRequestId ? (
                      <button
                        type="button"
                        disabled={isCancellingThis}
                        onClick={() =>
                          handleCancelRequest(pendingRequestId, project.name)
                        }
                        className="flex-1 py-2 px-3 rounded-xl text-xs font-semibold bg-amber-500/15 hover:bg-rose-500/20 text-amber-300 hover:text-rose-300 border border-amber-500/35 hover:border-rose-500/40 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {isCancellingThis ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Ban className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {isCancellingThis
                            ? "Cancelling..."
                            : "Pending · Cancel"}
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setJoinTarget(project);
                          setJoinMessage("");
                        }}
                        className="flex-1 py-2 px-3.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-purple-500 via-purple-600 to-indigo-600 text-white shadow-[0_0_18px_rgba(168,85,247,0.45)] hover:brightness-110 inline-flex items-center justify-center gap-1.5 transition-[filter] cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Request to Join</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* INFINITE PAGINATION FOOTER */}
      {!isDiscoveryLoading && !isDiscoveryError && projects.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-xs text-zinc-400">
          <span>
            Showing{" "}
            <strong className="text-white">{filteredProjects.length}</strong> of{" "}
            <strong className="text-white">{totalProjects}</strong> public
            projects
            {latestPagination && latestPagination.totalPages > 1 && (
              <span className="text-zinc-500 ml-1.5">
                (Page {latestPagination.currentPage} of{" "}
                {latestPagination.totalPages})
              </span>
            )}
          </span>

          {hasNextPage && (
            <button
              type="button"
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
              className="px-4 py-2 rounded-xl bg-[#120e22] hover:bg-purple-600/25 border border-purple-500/40 text-purple-200 font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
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

      {/* JOIN REQUEST MESSAGE MODAL */}
      {joinTarget && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget && !sendJoinMutation.isPending) {
              setJoinTarget(null);
            }
          }}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#0c0a14] border border-purple-500/45 shadow-[0_0_50px_rgba(147,51,234,0.28)] overflow-hidden">
            <div className="h-1 w-full bg-gradient-to-r from-purple-500 via-fuchsia-500 to-indigo-500" />

            <div className="px-6 py-4 border-b border-white/[0.07] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-white truncate">
                  Request to Join
                </h2>
                <p className="text-xs text-purple-300 truncate mt-0.5">
                  {joinTarget.name}
                </p>
              </div>
              <button
                type="button"
                disabled={sendJoinMutation.isPending}
                onClick={() => setJoinTarget(null)}
                className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] text-zinc-400 hover:text-white cursor-pointer disabled:opacity-40"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmSendRequest} className="p-6 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-zinc-200">
                    Intro Message{" "}
                    <span className="text-zinc-500 font-normal">(Optional)</span>
                  </label>
                  <span className="text-[11px] text-zinc-500">
                    {joinMessage.length}/500
                  </span>
                </div>
                <textarea
                  rows={3}
                  maxLength={500}
                  autoFocus
                  disabled={sendJoinMutation.isPending}
                  value={joinMessage}
                  onChange={(e) => setJoinMessage(e.target.value)}
                  placeholder="Share your stack or how you'd like to contribute..."
                  className="w-full rounded-xl bg-[#131020] border border-white/[0.09] px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/70 resize-none disabled:opacity-50"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-white/[0.06]">
                <button
                  type="button"
                  disabled={sendJoinMutation.isPending}
                  onClick={() => setJoinTarget(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium bg-zinc-900 text-zinc-300 border border-white/10 hover:text-white cursor-pointer disabled:opacity-40"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendJoinMutation.isPending}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.5)] hover:brightness-110 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {sendJoinMutation.isPending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {sendJoinMutation.isPending ? "Sending..." : "Send Request"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDiscoveryPage;
