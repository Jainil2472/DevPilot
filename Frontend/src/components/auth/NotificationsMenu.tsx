import React, { useState, useRef, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Check,
  X,
  Loader2,
  FolderGit2,
  Shield,
  ArrowUpRight,
  MailOpen,
} from "lucide-react";
import {
  useIncomingInvitations,
  useAcceptProjectInvitation,
  useRejectProjectInvitation,
} from "#/hooks/membership/useMembership";
import { UserAvatar } from "#/components/ui/userAvatar";
import type {
  PopulatedMemberUser,
  PopulatedProjectSummary,
  ProjectJoinRequestItem,
} from "#/types/membership.types";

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

export const NotificationsMenu: React.FC = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const { data: invitations = [], isPending } = useIncomingInvitations();
  const acceptMutation = useAcceptProjectInvitation();
  const rejectMutation = useRejectProjectInvitation();

  const pendingInvites = useMemo(
    () => invitations.filter((inv) => inv.status === "PENDING"),
    [invitations]
  );

  // Close dropdown on outside click or Escape
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleAccept = (invite: ProjectJoinRequestItem) => {
    const projectId = getProjectId(invite.projectId);
    if (!projectId) return;

    setErrorMsg(null);
    acceptMutation.mutate(
      { projectId, requestId: invite._id },
      {
        onError: (err) => {
          setErrorMsg(
            err.response?.data?.message || "Could not accept invitation."
          );
        },
      }
    );
  };

  const handleReject = (requestId: string) => {
    setErrorMsg(null);
    rejectMutation.mutate(
      { requestId },
      {
        onError: (err) => {
          setErrorMsg(
            err.response?.data?.message || "Could not decline invitation."
          );
        },
      }
    );
  };

  return (
    <div ref={menuRef} className="relative">
      {/* Bell Trigger */}
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          setErrorMsg(null);
        }}
        aria-label="Project Invitations"
        className="relative p-2.5 rounded-xl bg-[#131020] border border-white/[0.08] hover:border-purple-500/50 text-zinc-300 hover:text-white transition-colors cursor-pointer"
      >
        <Bell className="w-4 h-4" />
        {pendingInvites.length > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-purple-500 text-[10px] font-bold text-white flex items-center justify-center shadow-[0_0_10px_#a855f7]">
            {pendingInvites.length > 9 ? "9+" : pendingInvites.length}
          </span>
        )}
      </button>

      {/* Dropdown Popover */}
      {open && (
        <div className="absolute right-0 mt-2.5 w-80 sm:w-96 rounded-2xl bg-[#0c0a14] border border-purple-500/40 shadow-[0_18px_55px_rgba(0,0,0,0.75)] overflow-hidden z-50">
          <div className="px-4 py-3 border-b border-white/[0.07] bg-[#120e22] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white">
                Project Invitations
              </span>
              {pendingInvites.length > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/35">
                  {pendingInvites.length} pending
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate("/requests");
              }}
              className="text-[11px] font-semibold text-purple-300 hover:text-purple-200 inline-flex items-center gap-0.5 cursor-pointer"
            >
              <span>View all</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          {errorMsg && (
            <div className="px-4 py-2 bg-rose-500/10 border-b border-rose-500/30 text-[11px] text-rose-300">
              {errorMsg}
            </div>
          )}

          {/* Invitations List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-white/[0.06]">
            {isPending ? (
              <div className="py-8 flex items-center justify-center gap-2 text-xs text-zinc-400">
                <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
                <span>Checking invitations...</span>
              </div>
            ) : pendingInvites.length === 0 ? (
              <div className="py-10 px-4 text-center space-y-1.5">
                <MailOpen className="w-6 h-6 text-zinc-600 mx-auto" />
                <p className="text-xs font-semibold text-zinc-300">
                  All caught up
                </p>
                <p className="text-[11px] text-zinc-500">
                  No pending project invitations right now.
                </p>
              </div>
            ) : (
              pendingInvites.map((invite) => {
                const project = getProjectObj(invite.projectId);
                const inviter = getUserObj(invite.initiatedBy);
                const isAccepting =
                  acceptMutation.isPending &&
                  acceptMutation.variables?.requestId === invite._id;
                const isRejecting =
                  rejectMutation.isPending &&
                  rejectMutation.variables?.requestId === invite._id;
                const busy = isAccepting || isRejecting;

                return (
                  <div key={invite._id} className="p-4 space-y-3 hover:bg-white/[0.02]">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-xl bg-purple-600/20 border border-purple-500/35 flex items-center justify-center text-purple-300 shrink-0 mt-0.5">
                        <FolderGit2 className="w-4 h-4" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-bold text-white truncate">
                            {project?.name || "Project Workspace"}
                          </p>
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-purple-500/15 text-purple-300 border border-purple-500/30 shrink-0">
                            <Shield className="w-2.5 h-2.5" />
                            {invite.role}
                          </span>
                        </div>

                        {inviter && (
                          <div className="flex items-center gap-1.5 mt-1 text-[11px] text-zinc-400">
                            <UserAvatar
                              src={inviter.avatarUrl}
                              name={inviter.username}
                              size="xs"
                            />
                            <span className="truncate">
                              Invited by{" "}
                              <strong className="text-zinc-200">
                                @{inviter.username}
                              </strong>
                            </span>
                          </div>
                        )}

                        {invite.message && (
                          <p className="text-[11px] text-zinc-400 mt-1.5 line-clamp-2 italic">
                            “{invite.message}”
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pl-11">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleAccept(invite)}
                        className="flex-1 py-1.5 px-3 rounded-lg text-[11px] font-semibold bg-gradient-to-r from-purple-500 to-indigo-600 text-white hover:brightness-110 inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        {isAccepting ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Check className="w-3 h-3" />
                        )}
                        <span>{isAccepting ? "Accepting..." : "Accept"}</span>
                      </button>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleReject(invite._id)}
                        className="py-1.5 px-3 rounded-lg text-[11px] font-semibold bg-zinc-900 hover:bg-rose-500/20 text-zinc-300 hover:text-rose-300 border border-white/10 inline-flex items-center justify-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {isRejecting ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <X className="w-3 h-3" />
                        )}
                        <span>Decline</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Link */}
          <div className="p-2.5 border-t border-white/[0.06] bg-[#100d1b]">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate("/requests");
              }}
              className="w-full py-2 rounded-xl text-xs font-semibold text-zinc-300 hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer"
            >
              Manage All Invitations &amp; Sent Requests
            </button>
          </div>
        </div>
      )}
    </div>
  );
};