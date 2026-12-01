import React, { useState, useMemo } from "react";
import {
  X,
  Users,
  UserPlus,
  Inbox,
  Check,
  Ban,
  Shield,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import {
  useProjectMembersList,
  useProjectJoinRequests,
  useApproveJoinRequest,
  useRejectJoinRequest,
  useSendProjectInvitation,
  useCancelProjectInvitation,
} from "#/hooks/membership/useMembership";
import {
  INVITABLE_ROLES,
  sendInvitationSchema,
  type InvitableRole,
} from "#/schemas/membership.schema";
import { UserAvatar } from "#/components/ui/userAvatar";
import type { PopulatedMemberUser } from "#/types/membership.types";

interface ProjectTeamModalProps {
  isOpen: boolean;
  projectId: string;
  canManage: boolean; // true for OWNER or ADMIN
  onClose: () => void;
}

type ModalTab = "members" | "requests" | "invite";

const getUserObj = (ref: PopulatedMemberUser | string): PopulatedMemberUser | null =>
  typeof ref === "object" && ref !== null ? ref : null;

export const ProjectTeamModal: React.FC<ProjectTeamModalProps> = ({
  isOpen,
  projectId,
  canManage,
  onClose,
}) => {
  const [tab, setTab] = useState<ModalTab>("members");
  const [targetUserId, setTargetUserId] = useState("");
  const [inviteRole, setInviteRole] = useState<InvitableRole>("MEMBER");
  const [inviteMessage, setInviteMessage] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Queries
  const { data: members = [], isPending: isMembersLoading } =
    useProjectMembersList(isOpen ? projectId : undefined);

  const { data: projectRequests = [], isPending: isRequestsLoading } =
    useProjectJoinRequests(isOpen && canManage ? projectId : undefined);

  // Mutations
  const approveMutation = useApproveJoinRequest();
  const rejectMutation = useRejectJoinRequest(projectId);
  const cancelInviteMutation = useCancelProjectInvitation(projectId);
  const sendInviteMutation = useSendProjectInvitation();

  const activeMembers = useMemo(
    () => members.filter((m) => m.status === "ACTIVE"),
    [members]
  );

  const pendingRequests = useMemo(
    () => projectRequests.filter((r) => r.status === "PENDING"),
    [projectRequests]
  );

  const handleSendInvite = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);

    const parsed = sendInvitationSchema.safeParse({
      projectId,
      userId: targetUserId.trim(),
      role: inviteRole,
      message: inviteMessage.trim() || undefined,
    });

    if (!parsed.success) {
      setFeedback({
        type: "error",
        text: parsed.error.issues[0]?.message || "Invalid invitation fields.",
      });
      return;
    }

    sendInviteMutation.mutate(parsed.data, {
      onSuccess: (res) => {
        setFeedback({
          type: "success",
          text: res.message || "Invitation sent!",
        });
        setTargetUserId("");
        setInviteMessage("");
      },
      onError: (err) => {
        setFeedback({
          type: "error",
          text: err.response?.data?.message || "Failed to send invitation.",
        });
      },
    });
  };

  if (!isOpen) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[#0c0a14] border border-purple-500/45 shadow-[0_0_55px_rgba(147,51,234,0.25)] overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-purple-500 via-fuchsia-500 to-indigo-500" />

        {/* Header */}
        <div className="px-6 py-4 border-b border-white/[0.07] bg-[#110e1c]/90 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-600/20 border border-purple-400/50 flex items-center justify-center text-purple-300">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Project Team &amp; Membership
              </h2>
              <p className="text-[11px] text-zinc-400">
                Active collaborators, pending join requests, and invitations.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-4 flex items-center gap-2 border-b border-white/[0.06] pb-3">
          <button
            type="button"
            onClick={() => {
              setTab("members");
              setFeedback(null);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
              tab === "members"
                ? "bg-purple-600 text-white"
                : "text-zinc-400 hover:text-white bg-white/[0.03]"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Members ({activeMembers.length})</span>
          </button>

          {canManage && (
            <>
              <button
                type="button"
                onClick={() => {
                  setTab("requests");
                  setFeedback(null);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                  tab === "requests"
                    ? "bg-purple-600 text-white"
                    : "text-zinc-400 hover:text-white bg-white/[0.03]"
                }`}
              >
                <Inbox className="w-3.5 h-3.5" />
                <span>Pending ({pendingRequests.length})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setTab("invite");
                  setFeedback(null);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                  tab === "invite"
                    ? "bg-purple-600 text-white"
                    : "text-zinc-400 hover:text-white bg-white/[0.03]"
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Invite Developer</span>
              </button>
            </>
          )}
        </div>

        {/* Body */}
        <div className="p-6 max-h-[65vh] overflow-y-auto space-y-4">
          {feedback && (
            <div
              className={`px-3.5 py-2.5 rounded-xl border flex items-center gap-2 text-xs ${
                feedback.type === "success"
                  ? "bg-emerald-500/10 border-emerald-500/35 text-emerald-300"
                  : "bg-rose-500/10 border-rose-500/40 text-rose-300"
              }`}
            >
              {feedback.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {/* TAB 1: MEMBERS */}
          {tab === "members" && (
            <div className="space-y-2.5">
              {isMembersLoading ? (
                <div className="py-10 flex justify-center text-zinc-400 text-xs gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
                  <span>Loading active members...</span>
                </div>
              ) : activeMembers.length === 0 ? (
                <p className="text-center text-xs text-zinc-500 py-8">
                  No active members found.
                </p>
              ) : (
                activeMembers.map((member) => {
                  const user = getUserObj(member.userId);
                  return (
                    <div
                      key={member._id}
                      className="p-3.5 rounded-xl bg-[#131020] border border-white/[0.06] flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <UserAvatar
                          src={user?.avatarUrl}
                          name={user?.username || "Member"}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-semibold text-white truncate">
                            @{user?.username || "member"}
                          </div>
                          {user?.email && (
                            <div className="text-[11px] text-zinc-400 truncate">
                              {user.email}
                            </div>
                          )}
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-purple-500/15 text-purple-200 border border-purple-500/30">
                        <Shield className="w-3 h-3" />
                        {member.role}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* TAB 2: PENDING REQUESTS & OUTGOING INVITES */}
          {tab === "requests" && canManage && (
            <div className="space-y-3">
              {isRequestsLoading ? (
                <div className="py-10 flex justify-center text-zinc-400 text-xs gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
                  <span>Loading requests...</span>
                </div>
              ) : pendingRequests.length === 0 ? (
                <p className="text-center text-xs text-zinc-500 py-10">
                  No pending join requests or invitations for this project.
                </p>
              ) : (
                pendingRequests.map((req) => {
                  const user = getUserObj(req.userId);
                  const isApproving =
                    approveMutation.isPending &&
                    approveMutation.variables?.requestId === req._id;
                  const isRejecting =
                    rejectMutation.isPending &&
                    rejectMutation.variables?.requestId === req._id;
                  const isCancelling =
                    cancelInviteMutation.isPending &&
                    cancelInviteMutation.variables?.requestId === req._id;
                  const busy = isApproving || isRejecting || isCancelling;

                  return (
                    <div
                      key={req._id}
                      className="p-4 rounded-xl bg-[#131020] border border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <UserAvatar
                          src={user?.avatarUrl}
                          name={user?.username || "User"}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs sm:text-sm font-semibold text-white truncate">
                              @{user?.username || "developer"}
                            </span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/[0.06] text-zinc-300">
                              {req.type === "JOIN_REQUEST"
                                ? "Join Request"
                                : `Invited (${req.role})`}
                            </span>
                          </div>
                          {req.message && (
                            <p className="text-xs text-zinc-400 mt-1">
                              “{req.message}”
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {req.type === "JOIN_REQUEST" ? (
                          <>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                approveMutation.mutate(
                                  { projectId, requestId: req._id },
                                  {
                                    onSuccess: () =>
                                      setFeedback({
                                        type: "success",
                                        text: "Member approved and added to project!",
                                      }),
                                    onError: (err) =>
                                      setFeedback({
                                        type: "error",
                                        text:
                                          err.response?.data?.message ||
                                          "Approval failed.",
                                      }),
                                  }
                                )
                              }
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-purple-500 to-indigo-600 text-white inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            >
                              {isApproving ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Check className="w-3.5 h-3.5" />
                              )}
                              <span>Approve</span>
                            </button>

                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                rejectMutation.mutate(
                                  { requestId: req._id },
                                  {
                                    onSuccess: () =>
                                      setFeedback({
                                        type: "success",
                                        text: "Join request rejected.",
                                      }),
                                  }
                                )
                              }
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900 text-zinc-300 hover:text-rose-300 border border-white/10 cursor-pointer disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              cancelInviteMutation.mutate(
                                { requestId: req._id },
                                {
                                  onSuccess: () =>
                                    setFeedback({
                                      type: "success",
                                      text: "Invitation cancelled.",
                                    }),
                                }
                              )
                            }
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/35 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            {isCancelling ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Ban className="w-3.5 h-3.5" />
                            )}
                            <span>Cancel Invite</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* TAB 3: SEND INVITATION */}
          {tab === "invite" && canManage && (
            <form onSubmit={handleSendInvite} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-200 mb-1.5">
                  Developer User ID <span className="text-purple-400">*</span>
                </label>
                <input
                  type="text"
                  value={targetUserId}
                  onChange={(e) => setTargetUserId(e.target.value)}
                  disabled={sendInviteMutation.isPending}
                  placeholder="24-character MongoDB User ID"
                  className="w-full rounded-xl bg-[#131020] border border-white/[0.09] px-3.5 py-2.5 text-xs font-mono text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/70"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-200 mb-1.5">
                  Role
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {INVITABLE_ROLES.map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setInviteRole(role)}
                      className={`py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                        inviteRole === role
                          ? "bg-purple-600/25 text-purple-200 border-purple-500/60"
                          : "bg-[#131020] text-zinc-400 border-white/[0.07]"
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-200 mb-1.5">
                  Message{" "}
                  <span className="text-zinc-500 font-normal">(Optional)</span>
                </label>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={inviteMessage}
                  onChange={(e) => setInviteMessage(e.target.value)}
                  disabled={sendInviteMutation.isPending}
                  placeholder="Hey! Want to collaborate on the backend APIs?"
                  className="w-full rounded-xl bg-[#131020] border border-white/[0.09] px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/70 resize-none"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={sendInviteMutation.isPending}
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.5)] inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {sendInviteMutation.isPending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <UserPlus className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {sendInviteMutation.isPending
                      ? "Sending..."
                      : "Send Invitation"}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectTeamModal;