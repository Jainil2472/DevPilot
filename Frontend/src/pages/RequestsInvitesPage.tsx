import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Mail,
  Send,
  Check,
  X,
  Clock,
  Loader2,
  AlertCircle,
  RefreshCw,
  FolderGit2,
  Shield,
  CheckCircle2,
  Ban,
} from "lucide-react";
import {
  useIncomingInvitations,
  useSentJoinRequests,
  useAcceptProjectInvitation,
  useRejectProjectInvitation,
  useCancelJoinRequest,
} from "#/hooks/membership/useMembership";
import { UserAvatar } from "#/components/ui/userAvatar";
import type {
  PopulatedMemberUser,
  PopulatedProjectSummary,
  ProjectJoinRequestItem,
} from "#/types/membership.types";

type ActiveTab = "invitations" | "sent";

const getProjectObj = (
  ref: ProjectJoinRequestItem["projectId"]
): PopulatedProjectSummary | null =>
  typeof ref === "object" && ref !== null ? ref : null;

const getProjectId = (ref: ProjectJoinRequestItem["projectId"]): string =>
  typeof ref === "string" ? ref : ref?._id ?? "";

const getUserObj = (
  ref: ProjectJoinRequestItem["initiatedBy"]
): PopulatedMemberUser | null =>
  typeof ref === "object" && ref !== null ? ref : null;

const formatDate = (iso?: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const STATUS_BADGE: Record<string, string> = {
  PENDING: "bg-amber-500/15 text-amber-300 border-amber-500/35",
  ACCEPTED: "bg-emerald-500/15 text-emerald-300 border-emerald-500/35",
  REJECTED: "bg-rose-500/15 text-rose-300 border-rose-500/35",
  CANCELLED: "bg-zinc-800 text-zinc-400 border-white/10",
};

const RequestsInvitesPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<ActiveTab>("invitations");
  const [actionFeedback, setActionFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // --- Queries ---
  const {
    data: incomingInvitations = [],
    isPending: isInvitesLoading,
    isError: isInvitesError,
    error: invitesError,
    refetch: refetchInvites,
  } = useIncomingInvitations();

  const {
    data: sentRequests = [],
    isPending: isSentLoading,
    isError: isSentError,
    error: sentError,
    refetch: refetchSent,
  } = useSentJoinRequests();

  // --- Mutations ---
  const acceptInviteMutation = useAcceptProjectInvitation();
  const rejectInviteMutation = useRejectProjectInvitation();
  const cancelJoinMutation = useCancelJoinRequest();

  const pendingInvitesCount = useMemo(
    () => incomingInvitations.filter((i) => i.status === "PENDING").length,
    [incomingInvitations]
  );

  const pendingSentCount = useMemo(
    () => sentRequests.filter((r) => r.status === "PENDING").length,
    [sentRequests]
  );

  // --- Handlers ---
  const handleAcceptInvite = (req: ProjectJoinRequestItem) => {
    const projectId = getProjectId(req.projectId);
    if (!projectId) return;

    setActionFeedback(null);
    acceptInviteMutation.mutate(
      { projectId, requestId: req._id },
      {
        onSuccess: (res) => {
          setActionFeedback({
            type: "success",
            text: res.message || "Invitation accepted! Project added to your dashboard.",
          });
        },
        onError: (err) => {
          setActionFeedback({
            type: "error",
            text: err.response?.data?.message || "Could not accept invitation.",
          });
        },
      }
    );
  };

  const handleRejectInvite = (requestId: string) => {
    setActionFeedback(null);
    rejectInviteMutation.mutate(
      { requestId },
      {
        onSuccess: (res) => {
          setActionFeedback({
            type: "success",
            text: res.message || "Invitation declined.",
          });
        },
        onError: (err) => {
          setActionFeedback({
            type: "error",
            text: err.response?.data?.message || "Could not reject invitation.",
          });
        },
      }
    );
  };

  const handleCancelSentRequest = (requestId: string) => {
    setActionFeedback(null);
    cancelJoinMutation.mutate(
      { requestId },
      {
        onSuccess: (res) => {
          setActionFeedback({
            type: "success",
            text: res.message || "Join request cancelled.",
          });
        },
        onError: (err) => {
          setActionFeedback({
            type: "error",
            text: err.response?.data?.message || "Could not cancel join request.",
          });
        },
      }
    );
  };

  return (
    <div className="space-y-6 pb-10 max-w-5xl mx-auto">
      {/* Header */}
      <section className="rounded-3xl bg-gradient-to-br from-[#140f26] via-[#0d0b18] to-[#090812] border border-purple-500/30 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Invitations &amp; Join Requests
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Manage project invitations you received and track join requests you sent.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="inline-flex items-center bg-[#090710] p-1 rounded-2xl border border-white/[0.08] self-start">
          <button
            type="button"
            onClick={() => {
              setActiveTab("invitations");
              setActionFeedback(null);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === "invitations"
                ? "bg-purple-600 text-white shadow-[0_0_16px_rgba(168,85,247,0.45)]"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Incoming Invites</span>
            {pendingInvitesCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/15 text-white">
                {pendingInvitesCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("sent");
              setActionFeedback(null);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === "sent"
                ? "bg-purple-600 text-white shadow-[0_0_16px_rgba(168,85,247,0.45)]"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Sent Requests</span>
            {pendingSentCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/15 text-white">
                {pendingSentCount}
              </span>
            )}
          </button>
        </div>
      </section>

      {/* Action Feedback Banner */}
      {actionFeedback && (
        <div
          role="alert"
          className={`px-4 py-3 rounded-2xl border flex items-center justify-between gap-3 text-xs ${
            actionFeedback.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/35 text-emerald-300"
              : "bg-rose-500/10 border-rose-500/40 text-rose-300"
          }`}
        >
          <div className="flex items-center gap-2">
            {actionFeedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{actionFeedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionFeedback(null)}
            className="font-semibold hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* TAB 1: INCOMING INVITATIONS */}
      {activeTab === "invitations" && (
        <div className="space-y-3.5">
          {isInvitesLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-28 rounded-2xl bg-[#0d0b16] border border-white/[0.06] animate-pulse"
              />
            ))
          ) : isInvitesError ? (
            <div className="rounded-2xl bg-[#0d0b16] border border-rose-500/35 p-8 text-center space-y-3">
              <AlertCircle className="w-7 h-7 text-rose-400 mx-auto" />
              <p className="text-sm text-rose-300">
                {invitesError?.response?.data?.message ||
                  "Failed to load invitations."}
              </p>
              <button
                type="button"
                onClick={() => refetchInvites()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 text-xs font-semibold text-white cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            </div>
          ) : incomingInvitations.length === 0 ? (
            <div className="rounded-3xl bg-[#0d0b16] border border-white/[0.07] py-16 text-center space-y-2">
              <Mail className="w-8 h-8 text-zinc-600 mx-auto" />
              <p className="text-sm font-semibold text-white">
                No incoming project invitations
              </p>
              <p className="text-xs text-zinc-400">
                When a project owner invites you to collaborate, it will appear here.
              </p>
            </div>
          ) : (
            incomingInvitations.map((invite) => {
              const project = getProjectObj(invite.projectId);
              const inviter = getUserObj(invite.initiatedBy);
              const projectId = getProjectId(invite.projectId);
              const isAcceptingRow =
                acceptInviteMutation.isPending &&
                acceptInviteMutation.variables?.requestId === invite._id;
              const isRejectingRow =
                rejectInviteMutation.isPending &&
                rejectInviteMutation.variables?.requestId === invite._id;
              const isRowBusy = isAcceptingRow || isRejectingRow;

              return (
                <div
                  key={invite._id}
                  className="rounded-2xl bg-[#0d0b16] border border-white/[0.08] hover:border-purple-500/40 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-300 shrink-0">
                      <FolderGit2 className="w-5 h-5" />
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-white truncate">
                          {project?.name || "Project Workspace"}
                        </h3>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-500/15 text-purple-300 border border-purple-500/30">
                          <Shield className="w-3 h-3" />
                          {invite.role}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                            STATUS_BADGE[invite.status] ?? STATUS_BADGE.PENDING
                          }`}
                        >
                          {invite.status}
                        </span>
                      </div>

                      {inviter && (
                        <div className="flex items-center gap-2 text-xs text-zinc-400">
                          <UserAvatar
                            src={inviter.avatarUrl}
                            name={inviter.username}
                            size="xs"
                          />
                          <span>
                            Invited by{" "}
                            <strong className="text-zinc-200">
                              @{inviter.username}
                            </strong>
                          </span>
                          {invite.createdAt && (
                            <span className="text-zinc-500 inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatDate(invite.createdAt)}
                            </span>
                          )}
                        </div>
                      )}

                      {invite.message && (
                        <p className="text-xs text-zinc-300 bg-[#131020] border border-white/[0.06] rounded-xl px-3 py-2 mt-2">
                          “{invite.message}”
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Row Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    {invite.status === "PENDING" ? (
                      <>
                        <button
                          type="button"
                          disabled={isRowBusy}
                          onClick={() => handleAcceptInvite(invite)}
                          className="px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-[0_0_16px_rgba(168,85,247,0.45)] hover:brightness-110 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          {isAcceptingRow ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Check className="w-3.5 h-3.5" />
                          )}
                          <span>{isAcceptingRow ? "Accepting..." : "Accept"}</span>
                        </button>

                        <button
                          type="button"
                          disabled={isRowBusy}
                          onClick={() => handleRejectInvite(invite._id)}
                          className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-zinc-900 hover:bg-rose-500/20 text-zinc-300 hover:text-rose-300 border border-white/10 hover:border-rose-500/40 inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {isRejectingRow ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <X className="w-3.5 h-3.5" />
                          )}
                          <span>Decline</span>
                        </button>
                      </>
                    ) : invite.status === "ACCEPTED" && projectId ? (
                      <button
                        type="button"
                        onClick={() => navigate(`/projects/${projectId}/tasks`)}
                        className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-purple-500/15 text-purple-200 border border-purple-500/35 hover:bg-purple-600/30 cursor-pointer"
                      >
                        Open Tasks
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: SENT JOIN REQUESTS */}
      {activeTab === "sent" && (
        <div className="space-y-3.5">
          {isSentLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-24 rounded-2xl bg-[#0d0b16] border border-white/[0.06] animate-pulse"
              />
            ))
          ) : isSentError ? (
            <div className="rounded-2xl bg-[#0d0b16] border border-rose-500/35 p-8 text-center space-y-3">
              <AlertCircle className="w-7 h-7 text-rose-400 mx-auto" />
              <p className="text-sm text-rose-300">
                {sentError?.response?.data?.message ||
                  "Failed to load sent join requests."}
              </p>
              <button
                type="button"
                onClick={() => refetchSent()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 text-xs font-semibold text-white cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            </div>
          ) : sentRequests.length === 0 ? (
            <div className="rounded-3xl bg-[#0d0b16] border border-white/[0.07] py-16 text-center space-y-2">
              <Send className="w-8 h-8 text-zinc-600 mx-auto" />
              <p className="text-sm font-semibold text-white">
                No join requests sent yet
              </p>
              <p className="text-xs text-zinc-400">
                Explore public projects in Project Discovery to request joining a team.
              </p>
              <button
                type="button"
                onClick={() => navigate("/discovery")}
                className="mt-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-semibold text-white cursor-pointer"
              >
                Browse Discovery
              </button>
            </div>
          ) : (
            sentRequests.map((req) => {
              const project = getProjectObj(req.projectId);
              const isCancellingRow =
                cancelJoinMutation.isPending &&
                cancelJoinMutation.variables?.requestId === req._id;

              return (
                <div
                  key={req._id}
                  className="rounded-2xl bg-[#0d0b16] border border-white/[0.08] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm sm:text-base font-bold text-white truncate">
                        {project?.name || "Project Workspace"}
                      </h3>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                          STATUS_BADGE[req.status] ?? STATUS_BADGE.PENDING
                        }`}
                      >
                        {req.status}
                      </span>
                    </div>

                    {req.createdAt && (
                      <p className="text-xs text-zinc-500 inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Requested on {formatDate(req.createdAt)}
                      </p>
                    )}

                    {req.message && (
                      <p className="text-xs text-zinc-400 mt-1">
                        Message: “{req.message}”
                      </p>
                    )}
                  </div>

                  {req.status === "PENDING" && (
                    <button
                      type="button"
                      disabled={isCancellingRow}
                      onClick={() => handleCancelSentRequest(req._id)}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-500/15 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/35 inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                    >
                      {isCancellingRow ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Ban className="w-3.5 h-3.5" />
                      )}
                      <span>{isCancellingRow ? "Cancelling..." : "Cancel Request"}</span>
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default RequestsInvitesPage;