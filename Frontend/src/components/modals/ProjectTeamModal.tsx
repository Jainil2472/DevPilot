import React, { useState, useEffect, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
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
  Search,
} from "lucide-react";
import {
  membershipKeys,
  useProjectMembersList,
  useProjectJoinRequests,
  useApproveJoinRequest,
  useRejectJoinRequest,
  useSendProjectInvitation,
  useCancelProjectInvitation,
} from "#/hooks/membership/useMembership";
import { useSearchUsers } from "#/hooks/user/useSearchUsers";
import {
  INVITABLE_ROLES,
  sendInvitationSchema,
  type InvitableRole,
} from "#/schemas/membership.schema";
import { UserAvatar } from "#/components/ui/userAvatar";
import type { SearchedUser } from "#/types/user.types";

interface ProjectTeamModalProps {
  isOpen: boolean;
  projectId: string;
  canManage: boolean;
  onClose: () => void;
}

type ModalTab = "members" | "requests" | "invite";

interface NormalizedMember {
  key: string;
  userId: string;
  username: string;
  email?: string;
  avatarUrl?: string | null;
  role: string;
  status: string;
}

interface NormalizedRequest {
  key: string;
  requestId: string;
  userId: string;
  username: string;
  avatarUrl?: string | null;
  type: string;
  role: string;
  status: string;
  message?: string;
}

const normalizeMember = (raw: any, index: number): NormalizedMember => {
  const userObj =
    typeof raw?.userId === "object" && raw.userId !== null
      ? raw.userId
      : typeof raw?.user === "object" && raw.user !== null
      ? raw.user
      : raw;

  const userId = String(
    userObj?._id ??
      userObj?.id ??
      (typeof raw?.userId === "string" ? raw.userId : "")
  );

  const username =
    userObj?.username ?? raw?.username ?? userObj?.name ?? "member";

  const key = String(
    raw?._id ?? raw?.id ?? (userId || `${username}-${index}`)
  );

  return {
    key,
    userId,
    username,
    email: userObj?.email ?? raw?.email,
    avatarUrl: userObj?.avatarUrl ?? raw?.avatarUrl ?? null,
    role: String(raw?.role ?? "MEMBER").toUpperCase(),
    status: String(raw?.status ?? "ACTIVE").toUpperCase(),
  };
};

const normalizeRequest = (raw: any, index: number): NormalizedRequest => {
  const userObj =
    typeof raw?.userId === "object" && raw.userId !== null
      ? raw.userId
      : typeof raw?.user === "object" && raw.user !== null
      ? raw.user
      : raw;

  const userId = String(
    userObj?._id ??
      userObj?.id ??
      (typeof raw?.userId === "string" ? raw.userId : "")
  );

  const username =
    userObj?.username ?? raw?.username ?? userObj?.name ?? "developer";

  const requestId = String(raw?._id ?? raw?.id ?? "");

  return {
    key: requestId || `${userId}-${index}`,
    requestId,
    userId,
    username,
    avatarUrl: userObj?.avatarUrl ?? raw?.avatarUrl ?? null,
    type: String(raw?.type ?? "JOIN_REQUEST").toUpperCase(),
    role: String(raw?.role ?? "MEMBER").toUpperCase(),
    status: String(raw?.status ?? "PENDING").toUpperCase(),
    message: raw?.message,
  };
};

export const ProjectTeamModal: React.FC<ProjectTeamModalProps> = ({
  isOpen,
  projectId,
  canManage,
  onClose,
}) => {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<ModalTab>("members");

  // Username search & invite form state
  const [usernameInput, setUsernameInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<SearchedUser | null>(null);
  const [inviteRole, setInviteRole] = useState<InvitableRole>("MEMBER");
  const [inviteMessage, setInviteMessage] = useState("");

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Debounce username prefix input (300ms)
  useEffect(() => {
    const cleaned = usernameInput.trim().replace(/^@+/, "");
    const timer = window.setTimeout(() => {
      setDebouncedQuery(cleaned);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [usernameInput]);

  // Queries
  const { data: rawMembers = [], isPending: isMembersLoading } =
    useProjectMembersList(isOpen ? projectId : undefined);

  const { data: rawRequests = [], isPending: isRequestsLoading } =
    useProjectJoinRequests(isOpen && canManage ? projectId : undefined);

  const {
    data: searchResults = [],
    isFetching: isSearchingUsers,
    isError: isSearchError,
    error: searchError,
  } = useSearchUsers(selectedUser ? "" : debouncedQuery, 8);

  // Mutations
  const approveMutation = useApproveJoinRequest();
  const rejectMutation = useRejectJoinRequest(projectId);
  const cancelInviteMutation = useCancelProjectInvitation(projectId);
  const sendInviteMutation = useSendProjectInvitation();

  const activeMembers = useMemo(
  () => rawMembers.filter((m) => m.status === "ACTIVE"),
  [rawMembers]
);

const activeMemberIds = useMemo(
  () => new Set(activeMembers.map((m) => m.userId)),
  [activeMembers]
);

  const pendingRequests = useMemo(
    () =>
      rawRequests
        .map((r, idx) => normalizeRequest(r, idx))
        .filter((r) => r.status === "PENDING"),
    [rawRequests]
  );

  const pendingUserIds = useMemo(
    () => new Set(pendingRequests.map((r) => r.userId).filter(Boolean)),
    [pendingRequests]
  );

  const normalizedInput = usernameInput.trim().replace(/^@+/, "");
  const isWaitingForDebounce =
    !selectedUser &&
    normalizedInput.length >= 1 &&
    normalizedInput !== debouncedQuery;
  const showDropdown = !selectedUser && normalizedInput.length >= 1;

  const handleSelectUser = (user: SearchedUser) => {
    setSelectedUser(user);
    setUsernameInput(`@${user.username}`);
    setDebouncedQuery("");
    setFeedback(null);
  };

  const handleClearSelectedUser = () => {
    setSelectedUser(null);
    setUsernameInput("");
    setDebouncedQuery("");
  };

  const handleSendInvite = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);

    if (!selectedUser) {
      setFeedback({
        type: "error",
        text: "Search and select a developer by @username first.",
      });
      return;
    }

    const parsed = sendInvitationSchema.safeParse({
      projectId,
      userId: selectedUser._id,
      role: inviteRole,
      message: inviteMessage.trim() || undefined,
    });

    if (!parsed.success) {
      setFeedback({
        type: "error",
        text: parsed.error.issues[0]?.message || "Invalid invitation details.",
      });
      return;
    }

    sendInviteMutation.mutate(parsed.data, {
      onSuccess: (res) => {
        setFeedback({
          type: "success",
          text: res.message || `Invitation sent to @${selectedUser.username}!`,
        });
        handleClearSelectedUser();
        setInviteMessage("");
      },
      onError: (err) => {
        if (err.response?.status === 409) {
          queryClient.invalidateQueries({
            queryKey: [...membershipKeys.all, "project-requests", projectId],
          });
          queryClient.invalidateQueries({
            queryKey: membershipKeys.projectMembers(projectId),
          });
        }
        setFeedback({
          type: "error",
          text:
            err.response?.status === 409
              ? `@${selectedUser.username} is already a member or has a pending request.`
              : err.response?.data?.message || "Failed to send invitation.",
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
                activeMembers.map((member) => (
                  <div
                    key={member._id}
                    className="p-3.5 rounded-xl bg-[#131020] border border-white/[0.06] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <UserAvatar
                        src={member.avatarUrl}
                        name={member.username}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-semibold text-white truncate">
                          @{member.username}
                        </div>
                        {member.email && (
                          <div className="text-[11px] text-zinc-400 truncate">
                            {member.email}
                          </div>
                        )}
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-purple-500/15 text-purple-200 border border-purple-500/30">
                      <Shield className="w-3 h-3" />
                      {member.role}
                    </span>
                  </div>
                ))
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
                  const isApproving =
                    approveMutation.isPending &&
                    approveMutation.variables?.requestId === req.requestId;
                  const isRejecting =
                    rejectMutation.isPending &&
                    rejectMutation.variables?.requestId === req.requestId;
                  const isCancelling =
                    cancelInviteMutation.isPending &&
                    cancelInviteMutation.variables?.requestId === req.requestId;
                  const busy = isApproving || isRejecting || isCancelling;

                  return (
                    <div
                      key={req.key}
                      className="p-4 rounded-xl bg-[#131020] border border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <UserAvatar
                          src={req.avatarUrl}
                          name={req.username}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs sm:text-sm font-semibold text-white truncate">
                              @{req.username}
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
                              disabled={busy || !req.requestId}
                              onClick={() =>
                                approveMutation.mutate(
                                  { projectId, requestId: req.requestId },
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
                              disabled={busy || !req.requestId}
                              onClick={() =>
                                rejectMutation.mutate(
                                  { requestId: req.requestId },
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
                            disabled={busy || !req.requestId}
                            onClick={() =>
                              cancelInviteMutation.mutate(
                                { requestId: req.requestId },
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

          {/* TAB 3: SEARCH BY USERNAME & SEND INVITATION */}
          {tab === "invite" && canManage && (
            <form onSubmit={handleSendInvite} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-zinc-200">
                    Developer Username <span className="text-purple-400">*</span>
                  </label>
                  <span className="text-[11px] text-zinc-500">
                    Prefix search · verified accounts
                  </span>
                </div>

                {selectedUser ? (
                  <div className="flex items-center justify-between gap-3 rounded-xl bg-purple-600/15 border border-purple-500/50 px-3.5 py-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <UserAvatar name={selectedUser.username} size="xs" />
                      <span className="text-xs font-semibold text-white truncate">
                        @{selectedUser.username}
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={sendInviteMutation.isPending}
                      onClick={handleClearSelectedUser}
                      aria-label="Clear selected developer"
                      className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer disabled:opacity-40"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={usernameInput}
                      onChange={(e) => {
                        setUsernameInput(e.target.value);
                        if (feedback) setFeedback(null);
                      }}
                      disabled={sendInviteMutation.isPending}
                      placeholder="Type username prefix (e.g. kaj, raj)..."
                      className="w-full rounded-xl bg-[#131020] border border-white/[0.09] pl-9 pr-9 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/70"
                    />
                    {(isWaitingForDebounce || isSearchingUsers) && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-purple-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                    )}

                    {/* Autocomplete Dropdown */}
                    {showDropdown && (
                      <div className="mt-1.5 rounded-xl bg-[#131020] border border-purple-500/35 shadow-2xl overflow-hidden max-h-52 overflow-y-auto">
                        {isWaitingForDebounce || isSearchingUsers ? (
                          <div className="px-4 py-3 text-xs text-zinc-400 flex items-center gap-2">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-purple-400" />
                            <span>Searching @{normalizedInput}...</span>
                          </div>
                        ) : isSearchError ? (
                          <div className="px-4 py-3 text-xs text-rose-300">
                            {searchError?.response?.data?.message ||
                              "Unable to search users."}
                          </div>
                        ) : searchResults.length === 0 ? (
                          <div className="px-4 py-3 text-xs text-zinc-500">
                            No verified developer starts with “@{normalizedInput}”.
                          </div>
                        ) : (
                          searchResults.map((user) => {
                            const isAlreadyMember = activeMemberIds.has(user._id);
                            const isAlreadyPending = pendingUserIds.has(user._id);
                            const isDisabled =
                              isAlreadyMember || isAlreadyPending;

                            return (
                              <button
                                key={user._id}
                                type="button"
                                disabled={isDisabled}
                                onClick={() => handleSelectUser(user)}
                                className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-purple-600/15 transition-colors border-b border-white/[0.04] last:border-b-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <UserAvatar name={user.username} size="xs" />
                                  <span className="text-xs font-semibold text-white truncate">
                                    @{user.username}
                                  </span>
                                </div>

                                {isAlreadyMember ? (
                                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shrink-0">
                                    Member
                                  </span>
                                ) : isAlreadyPending ? (
                                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30 shrink-0">
                                    Pending
                                  </span>
                                ) : (
                                  <span className="text-[11px] font-semibold text-purple-300 shrink-0">
                                    Select
                                  </span>
                                )}
                              </button>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                )}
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
                  disabled={!selectedUser || sendInviteMutation.isPending}
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.5)] inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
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