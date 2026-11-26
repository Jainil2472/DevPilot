import React from 'react';
import { MoreHorizontal, Users, CheckCircle2, Loader2 } from 'lucide-react';
import { UserAvatar } from '#/components/ui/userAvatar';
import type { DashboardJoinRequest } from '#/types/dashboard.types';

interface JoinRequestsWidgetProps {
  requests: DashboardJoinRequest[];
  isLoading?: boolean;
  onAccept: (requestId: string) => void;
  onDecline: (requestId: string) => void;
  onViewAll: () => void;
}

export const JoinRequestsWidget: React.FC<JoinRequestsWidgetProps> = ({
  requests,
  isLoading = false,
  onAccept,
  onDecline,
  onViewAll,
}) => {
  return (
    <div className="right-panel-widget rounded-2xl bg-[#0d0b16] border border-white/[0.08] p-5 shadow-[0_10px_30px_rgba(0,0,0,0.45)]">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-sm sm:text-base font-bold text-white">
            Join Requests &amp; Invites
          </h2>
          {requests.length > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
              {requests.length}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="text-zinc-500 hover:text-zinc-300 cursor-pointer"
          title="View all requests"
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>

      {isLoading ? (
        <div className="py-8 flex items-center justify-center gap-2 text-xs text-zinc-400">
          <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
          <span>Loading requests...</span>
        </div>
      ) : requests.length === 0 ? (
        <div className="py-6 text-center text-xs text-zinc-400 flex flex-col items-center gap-2">
          <CheckCircle2 className="w-6 h-6 text-emerald-400" />
          <span>All join requests &amp; project invites handled!</span>
        </div>
      ) : (
        <div className="space-y-3.5">
          {requests.map((req) => (
            <div
              key={req._id}
              className="p-3.5 rounded-xl bg-[#131020] border border-white/[0.06] space-y-3"
            >
              {req.type === 'incoming_request' ? (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <UserAvatar
                        src={req.userAvatar}
                        name={req.userName || 'Developer'}
                        size="sm"
                      />
                      <div className="text-xs text-zinc-300 leading-snug">
                        <span className="font-semibold text-white">
                          {req.userName || 'Developer'}
                        </span>{' '}
                        requested to join
                        <div className="font-bold text-purple-300 mt-0.5">
                          {req.projectName}
                        </div>
                      </div>
                    </div>
                    {req.timeAgo && (
                      <span className="text-[10px] text-zinc-500 shrink-0">
                        {req.timeAgo}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onAccept(req._id)}
                      className="py-1.5 px-3 rounded-lg text-xs font-semibold bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.45)] hover:brightness-110 transition-all cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => onDecline(req._id)}
                      className="py-1.5 px-3 rounded-lg text-xs font-medium bg-zinc-900 text-zinc-300 border border-white/10 hover:border-zinc-600 hover:text-white transition-colors cursor-pointer"
                    >
                      Ignore
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-purple-500/15 border border-purple-500/40 flex items-center justify-center text-purple-300 shrink-0">
                        <Users className="w-4 h-4" />
                      </div>
                      <div className="text-xs text-zinc-300 leading-snug">
                        Invited to collaborate on:
                        <div className="font-bold text-white mt-0.5">
                          {req.projectName}
                        </div>
                      </div>
                    </div>
                    {req.timeAgo && (
                      <span className="text-[10px] text-zinc-500 shrink-0">
                        {req.timeAgo}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onAccept(req._id)}
                      className="py-1.5 px-3 rounded-lg text-xs font-medium bg-zinc-800/90 text-white border border-purple-500/40 hover:bg-purple-600/20 transition-colors cursor-pointer"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => onDecline(req._id)}
                      className="py-1.5 px-3 rounded-lg text-xs font-medium bg-zinc-900 text-zinc-400 border border-white/10 hover:text-white transition-colors cursor-pointer"
                    >
                      Decline
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};