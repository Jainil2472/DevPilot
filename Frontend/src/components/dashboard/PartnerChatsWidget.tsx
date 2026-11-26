import React from 'react';
import {
  MoreHorizontal,
  ShieldCheck,
  MessageCircle,
  Lock,
  Loader2,
} from 'lucide-react';
import { UserAvatar } from '#/components/ui/userAvatar';
import type { DashboardPartnerChat } from '#/types/dashboard.types';

interface PartnerChatsWidgetProps {
  chats: DashboardPartnerChat[];
  isLoading?: boolean;
  onOpenChat: (chatId?: string) => void;
}

export const PartnerChatsWidget: React.FC<PartnerChatsWidgetProps> = ({
  chats,
  isLoading = false,
  onOpenChat,
}) => {
  return (
    <div className="right-panel-widget rounded-2xl bg-[#0d0b16] border border-white/[0.08] p-5 shadow-[0_10px_30px_rgba(0,0,0,0.45)]">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <h2 className="text-sm sm:text-base font-bold text-white">
            Encrypted Partner Chats
          </h2>
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
        </div>

        <button
          type="button"
          onClick={() => onOpenChat()}
          className="text-zinc-500 hover:text-zinc-300 cursor-pointer"
          title="Open Partner Chats"
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>

      <p className="text-xs text-zinc-400 mb-4">
        End-to-end encrypted direct &amp; project threads
      </p>

      {isLoading ? (
        <div className="py-8 flex items-center justify-center gap-2 text-xs text-zinc-400">
          <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
          <span>Loading threads...</span>
        </div>
      ) : chats.length === 0 ? (
        <div className="py-6 text-center text-xs text-zinc-500">
          No active chat threads yet.
        </div>
      ) : (
        <div className="space-y-2.5">
          {chats.map((chat) => (
            <div
              key={chat._id}
              onClick={() => onOpenChat(chat._id)}
              className="p-3 rounded-xl bg-[#131020] hover:bg-[#181429] border border-white/[0.05] hover:border-purple-500/30 flex items-center justify-between gap-3 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                {chat.isGroupE2E ? (
                  <div className="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-emerald-300 shrink-0 shadow-[0_0_15px_rgba(16,185,129,0.25)]">
                    <MessageCircle className="w-4 h-4" />
                  </div>
                ) : (
                  <div className="relative shrink-0">
                    <UserAvatar src={chat.avatar} name={chat.name} size="sm" />
                    {chat.online && (
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#131020]" />
                    )}
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-white truncate">
                      {chat.name}
                    </span>
                    {chat.isGroupE2E && (
                      <Lock className="w-3 h-3 text-emerald-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                    {chat.preview}
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1.5 shrink-0">
                {chat.isGroupE2E ? (
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    E2E
                  </span>
                ) : (
                  chat.time && (
                    <span className="text-[10px] text-zinc-500">{chat.time}</span>
                  )
                )}

                {chat.unreadCount && chat.unreadCount > 0 ? (
                  <span className="w-4 h-4 rounded-full bg-purple-500 text-[10px] font-bold text-white flex items-center justify-center shadow-[0_0_8px_#a855f7]">
                    {chat.unreadCount}
                  </span>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};