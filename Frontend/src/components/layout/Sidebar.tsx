// src/components/layout/Sidebar.tsx
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  MessageSquare,
  Compass,
  Settings,
  Lock,
  LogOut,
  Loader2,
  X,
  Users,
} from 'lucide-react';
import DevPilotLogo from '../ui/DevPilotLogo';
import { UserAvatar } from '../ui/userAvatar';
import { useLogout } from '#/hooks/Auth/useAuth';
import { useUserProfile } from '#/hooks/user/useProfileMutations';
import type { UserProfileData } from '#/types/user.types';

export interface SidebarProps {
  pendingRequestsCount?: number;
  unreadChatsCount?: number;
  userName?: string;
  userHandle?: string;
  userAvatar?: string | null;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

interface NavItem {
  path: string;
  label: string;
  icon: React.ElementType;
  isEncrypted?: boolean;
  badgeCount?: number;
  hasDot?: boolean;
}

interface SidebarUserRecord extends UserProfileData {
  fullName?: string | null;
  profile?: {
    displayName?: string | null;
    fullName?: string | null;
  } | null;
}

export const Sidebar: React.FC<SidebarProps> = ({
  userName,
  userHandle,
  userAvatar,
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const navigate = useNavigate();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();
  const { data: profileRes, isPending: isProfileLoading } = useUserProfile();

  const userRecord = profileRes?.data as SidebarUserRecord | undefined;

  const cleanUsername = (
    userRecord?.username ??
    userHandle?.replace(/^@+/, '') ??
    ''
  ).trim();

  const resolvedName =
    userRecord?.displayName?.trim() ||
    userRecord?.profile?.displayName?.trim() ||
    userRecord?.fullName?.trim() ||
    userRecord?.profile?.fullName?.trim() ||
    cleanUsername ||
    userName?.trim() ||
    'Developer';

  const resolvedHandle = cleanUsername ? `@${cleanUsername}` : '';
  const resolvedAvatar = userRecord?.avatarUrl ?? userAvatar ?? null;

  const navItems: NavItem[] = [
    { label: 'Projects Dashboard', path: '/dashboard', icon: LayoutGrid },
    { label: 'Explore Developers', path: '/explore', icon: Users },
    { label: 'Project Discovery', path: '/discovery', icon: Compass },
    { label: 'Partner Chats', path: '/chats', icon: MessageSquare },
    { label: 'Settings', path: '/settings', icon: Settings },
  ];

  const handleLogout = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (isLoggingOut) return;
    logout(undefined, {
      onSettled: () => {
        onCloseMobile?.();
      },
    });
  };

  const handleOpenSettings = () => {
    navigate('/settings');
    onCloseMobile?.();
  };

  return (
    <>
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/70 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 w-64 h-screen bg-[#09080f] border-r border-white/[0.07] flex flex-col shrink-0 select-none transition-transform duration-300 ease-out ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Top Brand Logo (Pinned) */}
        <div className="h-16 px-6 flex items-center justify-between border-b border-white/[0.06] shrink-0">
          <div className="flex items-center gap-3">
            <div
              onClick={() => {
                navigate('/dashboard');
                onCloseMobile?.();
              }}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <DevPilotLogo className="h-16 w-auto transition-transform duration-300 group-hover:scale-105" />
            </div>
          </div>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden text-zinc-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Scrollable Middle Navigation */}
        <nav className="flex-1 overflow-y-auto p-3.5 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => {
                  if (onCloseMobile) onCloseMobile();
                }}
                className={({ isActive }) =>
                  `w-full group relative flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-[13px] font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-purple-600/25 via-purple-600/15 to-transparent text-white border border-purple-500/40 shadow-[0_0_20px_rgba(168,85,247,0.18)]'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04] border border-transparent'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-purple-400 shadow-[0_0_10px_#a855f7]" />
                    )}

                    <div className="flex items-center gap-3">
                      <Icon
                        className={`w-4 h-4 transition-colors ${
                          isActive
                            ? 'text-purple-400'
                            : 'text-zinc-400 group-hover:text-zinc-200'
                        }`}
                      />
                      <span>{item.label}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {item.isEncrypted && (
                        <Lock className="w-3.5 h-3.5 text-zinc-500 group-hover:text-purple-400 transition-colors" />
                      )}

                      {item.badgeCount !== undefined && item.badgeCount > 0 && (
                        <span
                          className={`px-1.5 py-0.5 text-[10px] font-semibold rounded-full leading-none ${
                            isActive
                              ? 'bg-purple-500 text-white shadow-[0_0_10px_rgba(168,85,247,0.7)]'
                              : 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                          }`}
                        >
                          {item.badgeCount}
                        </span>
                      )}

                      {item.hasDot && (
                        <span className="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_#fbbf24]" />
                      )}
                    </div>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom User Profile & Logout (Always Pinned to Viewport Bottom) */}
        <div className="p-3.5 border-t border-white/[0.06] shrink-0">
          <div
            onClick={handleOpenSettings}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleOpenSettings();
              }
            }}
            className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#110e1c] border border-white/[0.06] hover:border-purple-500/35 transition-all cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <UserAvatar
                  src={resolvedAvatar}
                  name={resolvedName}
                  size="sm"
                  className="w-9 h-9 ring-[#110e1c]"
                />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#110e1c]" />
              </div>

              <div className="min-w-0">
                {isProfileLoading && !userName ? (
                  <div className="space-y-1.5">
                    <div className="h-3 w-20 rounded bg-white/10 animate-pulse" />
                    <div className="h-2.5 w-14 rounded bg-white/5 animate-pulse" />
                  </div>
                ) : (
                  <>
                    <div className="text-xs font-semibold text-white truncate">
                      {resolvedName}
                    </div>
                    {resolvedHandle && (
                      <div className="text-[11px] text-zinc-400 font-mono truncate">
                        {resolvedHandle}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            <button
              type="button"
              title="Log out"
              aria-label="Log out"
              disabled={isLoggingOut}
              onClick={handleLogout}
              className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoggingOut ? (
                <Loader2 className="w-4 h-4 animate-spin text-rose-400" />
              ) : (
                <LogOut className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
