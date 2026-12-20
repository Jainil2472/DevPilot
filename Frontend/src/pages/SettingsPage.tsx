// src/pages/SettingsPage.tsx
import React, { useState, useEffect, useRef, useMemo } from 'react';
import axios from 'axios';
import gsap from 'gsap';
import {
  User,
  Camera,
  ImagePlus,
  FileText,
  Upload,
  ExternalLink,
  Plus,
  X,
  Code2,
  Save,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  FolderGit2,
  Loader2,
  Lock,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  useUserProfile,
  useUpdateProfile,
  useDeleteAccount,
} from '#/hooks/user/useProfileMutations';
import { useUploadFile } from '#/hooks/user/useUploadFile';
import { UserAvatar } from '#/components/ui/userAvatar';
import type { UserProfileData } from '#/types/user.types';
import DeveloperProfileCard from '#/components/profile/DeveloperProfileCard';

const MAX_AVATAR_SIZE_MB = 5;
const MAX_BANNER_SIZE_MB = 10;
const MAX_RESUME_SIZE_MB = 10;
const MAX_TECH_STACK = 20;

type MediaModalMode = 'avatar' | 'background' | null;

interface ExtendedUserProfileData extends UserProfileData {
  fullName?: string | null;
  coverImageUrl?: string | null;
  profile?: Partial<UserProfileData> & {
    fullName?: string | null;
    coverImageUrl?: string | null;
  } | null;
}

function getReadableError(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const serverMsg = (err.response?.data as { message?: string } | undefined)
      ?.message;
    return serverMsg || err.message || fallback;
  }
  if (
    err &&
    typeof err === 'object' &&
    'issues' in err &&
    Array.isArray((err as { issues: { message?: string }[] }).issues)
  ) {
    return (
      (err as { issues: { message?: string }[] }).issues[0]?.message || fallback
    );
  }
  if (err instanceof Error) return err.message;
  return fallback;
}

const SettingsPage: React.FC = () => {
  // --- Fetch Current User Profile (GET /userProfile/profile) ---
  const {
    data: profileRes,
    isPending: isUserLoading,
    isError: isProfileError,
    error: profileError,
    refetch: refetchProfile,
  } = useUserProfile();

  const userRecord = profileRes?.data as ExtendedUserProfileData | undefined;
  const profileRecord = userRecord?.profile ?? userRecord;

  const savedUsername = userRecord?.username ?? '';
  const savedEmail = userRecord?.email ?? '';
  const savedAvatarUrl = userRecord?.avatarUrl ?? null;
  const savedBackgroundUrl =
    profileRecord?.backgroundImageUrl ?? profileRecord?.coverImageUrl ?? null;
  const savedResumeUrl = profileRecord?.resumeUrl ?? null;
  const savedResumeFileName = profileRecord?.resumeFileName ?? null;
  const projectsCount =
    profileRecord?.projectsCount ?? userRecord?.projectsCount ?? 0;

  // --- Profile Metadata Form State (PATCH /userProfile/profile) ---
  const [displayName, setDisplayName] = useState<string>('');
  const [headline, setHeadline] = useState<string>('');
  const [bio, setBio] = useState<string>('');
  const [techStack, setTechStack] = useState<string[]>([]);
  const [newSkillInput, setNewSkillInput] = useState<string>('');

  // --- Avatar / Background Upload Popup State ---
  const [mediaModalMode, setMediaModalMode] = useState<MediaModalMode>(null);
  const [stagedMediaFile, setStagedMediaFile] = useState<File | null>(null);
  const [stagedMediaPreview, setStagedMediaPreview] = useState<string | null>(
    null
  );
  const [mediaModalError, setMediaModalError] = useState<string | null>(null);

  // --- Resume Staging State ---
  const [stagedResumeFile, setStagedResumeFile] = useState<File | null>(null);
  const [stagedResumePreview, setStagedResumePreview] = useState<string | null>(
    null
  );
  const [resumeError, setResumeError] = useState<string | null>(null);

  // --- Disable Account Modal State ---
  const [isDisableModalOpen, setIsDisableModalOpen] = useState<boolean>(false);
  const [disableError, setDisableError] = useState<string | null>(null);

  // --- Global Form Feedback ---
  const [profileFormError, setProfileFormError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // --- Mutations ---
  const mediaUploadMutation = useUploadFile();
  const resumeUploadMutation = useUploadFile();
  const profileMutation = useUpdateProfile();
  const deleteAccountMutation = useDeleteAccount();

  // --- Refs ---
  const settingsRef = useRef<HTMLDivElement | null>(null);
  const modalFileInputRef = useRef<HTMLInputElement | null>(null);
  const resumeInputRef = useRef<HTMLInputElement | null>(null);
  const hasHydratedRef = useRef(false);

  const showSuccessToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 2800);
  };

  // Hydrate text fields strictly from API data (no dummy defaults)
  useEffect(() => {
    if (!userRecord || hasHydratedRef.current) return;
    hasHydratedRef.current = true;

    setDisplayName(
      profileRecord?.displayName ?? profileRecord?.fullName ?? ''
    );
    setHeadline(profileRecord?.headline ?? '');
    setBio(profileRecord?.bio ?? '');
    setTechStack(
      Array.isArray(profileRecord?.techStack) ? profileRecord.techStack : []
    );
  }, [userRecord, profileRecord]);

  // Revoke local blob URLs on unmount or replacement
  useEffect(() => {
    return () => {
      if (stagedMediaPreview?.startsWith('blob:')) {
        URL.revokeObjectURL(stagedMediaPreview);
      }
    };
  }, [stagedMediaPreview]);

  useEffect(() => {
    return () => {
      if (stagedResumePreview?.startsWith('blob:')) {
        URL.revokeObjectURL(stagedResumePreview);
      }
    };
  }, [stagedResumePreview]);

  // GSAP Entrance Animation
  useEffect(() => {
    if (isUserLoading || isProfileError) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.settings-animate',
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.42,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );
    }, settingsRef);

    return () => ctx.revert();
  }, [isUserLoading, isProfileError]);

  // =========================================================
  // MEDIA MODAL HANDLERS (AVATAR & BACKGROUNDIMAGE via S3)
  // =========================================================
  const openMediaModal = (mode: 'avatar' | 'background') => {
    mediaUploadMutation.reset();
    setMediaModalError(null);
    setStagedMediaFile(null);
    setStagedMediaPreview(null);
    setMediaModalMode(mode);
  };

  const closeMediaModal = () => {
    if (mediaUploadMutation.isPending) return;
    setMediaModalMode(null);
    setStagedMediaFile(null);
    setStagedMediaPreview(null);
    setMediaModalError(null);
    if (modalFileInputRef.current) modalFileInputRef.current.value = '';
  };

  const handleModalFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setMediaModalError('Only JPEG, PNG, and WEBP images are allowed.');
      return;
    }

    const maxMb =
      mediaModalMode === 'avatar' ? MAX_AVATAR_SIZE_MB : MAX_BANNER_SIZE_MB;
    if (file.size > maxMb * 1024 * 1024) {
      setMediaModalError(`Image must not exceed ${maxMb}MB.`);
      return;
    }

    setMediaModalError(null);
    setStagedMediaFile(file);
    setStagedMediaPreview(URL.createObjectURL(file));
  };

  const handleSaveMedia = () => {
    if (!stagedMediaFile || !mediaModalMode) return;
    setMediaModalError(null);

    const purpose =
      mediaModalMode === 'avatar' ? 'AVATAR' : 'BACKGROUNDIMAGE';

    mediaUploadMutation.mutate(
      { file: stagedMediaFile, purpose },
      {
        onSuccess: (res) => {
          closeMediaModal();
          showSuccessToast(
            res.message ||
              (purpose === 'AVATAR'
                ? 'Avatar updated!'
                : 'Background image updated!')
          );
        },
        onError: (err) => {
          setMediaModalError(getReadableError(err, 'Failed to upload image.'));
        },
      }
    );
  };

  // =========================================================
  // PROFILE METADATA HANDLERS (PATCH /userProfile/profile)
  // =========================================================
  const handleAddSkill = () => {
    const cleaned = newSkillInput.trim();
    if (!cleaned) return;
    if (techStack.length >= MAX_TECH_STACK) {
      setProfileFormError(
        `You can add up to ${MAX_TECH_STACK} tech stack items.`
      );
      return;
    }
    if (techStack.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
      setNewSkillInput('');
      return;
    }
    setProfileFormError(null);
    setTechStack((prev) => [...prev, cleaned]);
    setNewSkillInput('');
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setTechStack((prev) => prev.filter((s) => s !== skillToRemove));
  };

  const handleSaveProfileMetadata = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileFormError(null);

    if (!displayName.trim()) {
      setProfileFormError('Display name is required.');
      return;
    }

    profileMutation.mutate(
      {
        displayName: displayName.trim(),
        headline: headline.trim(),
        bio: bio.trim(),
        techStack,
      },
      {
        onSuccess: (res) => {
          showSuccessToast(res.message || 'Profile details saved!');
        },
        onError: (err) => {
          setProfileFormError(
            getReadableError(err, 'Failed to update profile details.')
          );
        },
      }
    );
  };

  // =========================================================
  // RESUME UPLOAD HANDLERS (RESUME via S3)
  // =========================================================
  const handleResumeSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setResumeError('Only PDF files are allowed for resumes.');
      return;
    }
    if (file.size > MAX_RESUME_SIZE_MB * 1024 * 1024) {
      setResumeError(`Resume PDF must not exceed ${MAX_RESUME_SIZE_MB}MB.`);
      return;
    }

    setResumeError(null);
    setStagedResumeFile(file);
    setStagedResumePreview(URL.createObjectURL(file));
  };

  const handleCancelStagedResume = () => {
    setStagedResumeFile(null);
    setStagedResumePreview(null);
    setResumeError(null);
    if (resumeInputRef.current) resumeInputRef.current.value = '';
  };

  const handleSaveResume = () => {
    if (!stagedResumeFile) return;
    setResumeError(null);

    resumeUploadMutation.mutate(
      { file: stagedResumeFile, purpose: 'RESUME' },
      {
        onSuccess: (res) => {
          handleCancelStagedResume();
          showSuccessToast(res.message || 'Resume uploaded!');
        },
        onError: (err) => {
          setResumeError(getReadableError(err, 'Failed to upload resume.'));
        },
      }
    );
  };

  // =========================================================
  // DISABLE ACCOUNT HANDLER (DELETE /userProfile/profile)
  // =========================================================
  const handleConfirmDisableAccount = () => {
    setDisableError(null);
    deleteAccountMutation.mutate(undefined, {
      onError: (err) => {
        setDisableError(
          getReadableError(err, 'Failed to disable your account.')
        );
      },
    });
  };

  const activeResumeUrl = stagedResumePreview ?? savedResumeUrl;
  const activeResumeName =
    stagedResumeFile?.name ?? savedResumeFileName ?? 'Developer_Resume.pdf';

  const isSavingMedia = mediaUploadMutation.isPending;

  const modalPreviewSrc = useMemo(() => {
    if (stagedMediaPreview) return stagedMediaPreview;
    if (mediaModalMode === 'avatar') return savedAvatarUrl;
    if (mediaModalMode === 'background') return savedBackgroundUrl;
    return null;
  }, [stagedMediaPreview, mediaModalMode, savedAvatarUrl, savedBackgroundUrl]);

  // --- Loading State ---
  if (isUserLoading) {
    return (
      <div className="py-20 flex items-center justify-center gap-2.5 text-sm text-zinc-400">
        <Loader2 className="w-5 h-5 animate-spin text-purple-400" />
        <span>Loading developer profile...</span>
      </div>
    );
  }

  // --- Error State ---
  if (isProfileError) {
    return (
      <div className="max-w-xl mx-auto my-12 rounded-3xl bg-[#0d0b16] border border-rose-500/35 p-10 text-center space-y-3">
        <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
        <p className="text-sm font-semibold text-white">
          {getReadableError(profileError, 'Failed to load your profile.')}
        </p>
        <button
          type="button"
          onClick={() => refetchProfile()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-semibold text-white cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  return (
    <div
      ref={settingsRef}
      className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-start pb-12"
    >
      {/* =========================================================
          LEFT / CENTER COLUMN (8 Cols): DEVELOPER PROFILE SETTINGS
      ========================================================= */}
      <div className="xl:col-span-8 space-y-6">
        {/* Page Header */}
        <div className="settings-animate relative rounded-3xl bg-gradient-to-br from-[#15102a] via-[#0d0b18] to-[#090812] border border-purple-500/30 p-6 overflow-hidden shadow-[0_15px_40px_rgba(0,0,0,0.45)]">
          <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-purple-600/20 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-[11px] font-semibold text-purple-300 mb-2">
                <User className="w-3.5 h-3.5 text-purple-400" />
                <span>Developer Profile</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Edit Developer Profile
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                Update your avatar, background image, profile info, tech stack, and resume.
              </p>
            </div>

            {toastMessage && (
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs font-semibold text-emerald-300 shrink-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>{toastMessage}</span>
              </div>
            )}
          </div>
        </div>

        {/* =========================================================
            CARD 1: COVER BACKGROUND & AVATAR (OPENS UPLOAD POPUP)
        ========================================================= */}
        <div className="settings-animate rounded-3xl bg-[#0d0b16] border border-white/[0.08] overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.45)]">
          {/* Background Banner */}
          <div className="relative h-40 sm:h-48 w-full bg-gradient-to-r from-purple-700/40 via-fuchsia-600/25 to-indigo-700/35 border-b border-white/[0.06] group">
            {savedBackgroundUrl && (
              <img
                src={savedBackgroundUrl}
                alt="Profile cover background"
                className="w-full h-full object-cover"
              />
            )}

            <div className="absolute inset-0 bg-black/25 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex items-start justify-end p-4">
              <button
                type="button"
                onClick={() => openMediaModal('background')}
                className="px-3.5 py-2 rounded-xl bg-[#0b0914]/85 backdrop-blur-md border border-purple-500/45 text-xs font-semibold text-white hover:bg-purple-600 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                <span>
                  {savedBackgroundUrl
                    ? 'Change Background'
                    : 'Upload Background'}
                </span>
              </button>
            </div>
          </div>

          {/* Avatar Overlap Bar */}
          <div className="px-6 pb-6">
            <div className="flex flex-wrap items-end justify-between gap-4 -mt-12 mb-2">
              <div className="relative">
                <div className="p-1 rounded-full bg-gradient-to-tr from-purple-500 via-fuchsia-500 to-indigo-500 shadow-[0_0_24px_rgba(168,85,247,0.5)]">
                  <UserAvatar
                    src={savedAvatarUrl}
                    name={displayName || savedUsername}
                    size="md"
                    className="w-20 h-20 text-xl ring-[#0d0b16]"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => openMediaModal('avatar')}
                  title="Change avatar"
                  className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-purple-600 hover:bg-purple-500 border-2 border-[#0d0b16] text-white flex items-center justify-center shadow-lg transition-colors cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => openMediaModal('avatar')}
                  className="px-3.5 py-1.5 rounded-xl bg-[#131020] hover:bg-purple-600/20 border border-purple-500/35 text-xs font-semibold text-purple-200 transition-colors cursor-pointer"
                >
                  Change Avatar
                </button>
                <button
                  type="button"
                  onClick={() => openMediaModal('background')}
                  className="px-3.5 py-1.5 rounded-xl bg-[#131020] hover:bg-purple-600/20 border border-white/10 hover:border-purple-500/35 text-xs font-semibold text-zinc-300 hover:text-purple-200 transition-colors cursor-pointer"
                >
                  Change Background
                </button>
              </div>
            </div>

            <p className="text-[11px] text-zinc-500">
              JPEG, PNG, or WEBP · Avatar up to {MAX_AVATAR_SIZE_MB}MB · Background up to {MAX_BANNER_SIZE_MB}MB.
            </p>
          </div>
        </div>

        {/* =========================================================
            CARD 2: PROFILE METADATA FORM (PATCH /userProfile/profile)
        ========================================================= */}
        <form
          onSubmit={handleSaveProfileMetadata}
          className="settings-animate rounded-3xl bg-[#0d0b16] border border-white/[0.08] p-6 shadow-[0_10px_30px_rgba(0,0,0,0.45)] space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-3">
            <div>
              <h2 className="text-base font-bold text-white">
                Identity &amp; Tech Stack
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Displayed on your Explore Developers card and public profile page.
              </p>
            </div>
            {savedEmail && (
              <span className="text-[11px] text-zinc-400 font-mono bg-[#131020] px-2.5 py-1 rounded-lg border border-white/[0.06]">
                {savedEmail}
              </span>
            )}
          </div>

          {profileFormError && (
            <div
              role="alert"
              className="px-4 py-3 rounded-2xl bg-rose-500/10 border border-rose-500/40 flex items-center gap-2 text-xs text-rose-300"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{profileFormError}</span>
            </div>
          )}

          {/* Display Name & Permanently Locked Username */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Display Name <span className="text-purple-400">*</span>
              </label>
              <input
                type="text"
                maxLength={60}
                disabled={profileMutation.isPending}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Enter your display name"
                className="w-full rounded-xl bg-[#131020] border border-white/[0.08] px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/60 transition-colors disabled:opacity-50"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-zinc-300">
                  Username
                </label>
                <span className="inline-flex items-center gap-1 text-[10px] text-zinc-500">
                  <Lock className="w-2.5 h-2.5" />
                  Cannot be changed
                </span>
              </div>
              <input
                type="text"
                value={savedUsername ? `@${savedUsername.replace(/^@/, '')}` : ''}
                disabled
                readOnly
                aria-disabled="true"
                className="w-full rounded-xl bg-[#0f0c18] border border-white/[0.06] px-3.5 py-2.5 text-xs sm:text-sm text-zinc-500 font-mono cursor-not-allowed select-none"
              />
            </div>
          </div>

          {/* Developer Specialty Headline */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-zinc-300">
                Developer Specialty Headline
              </label>
              <span className="text-[11px] text-zinc-500">
                {headline.length}/120
              </span>
            </div>
            <input
              type="text"
              maxLength={120}
              disabled={profileMutation.isPending}
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="e.g. Full-Stack TypeScript & Cloud Engineer"
              className="w-full rounded-xl bg-[#131020] border border-white/[0.08] px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/60 transition-colors disabled:opacity-50"
            />
          </div>

          {/* Bio */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-zinc-300">Bio</label>
              <span className="text-[11px] text-zinc-500">{bio.length}/500</span>
            </div>
            <textarea
              rows={3}
              maxLength={500}
              disabled={profileMutation.isPending}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell other developers what you build and enjoy working on..."
              className="w-full rounded-xl bg-[#131020] border border-white/[0.08] p-3.5 text-xs sm:text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-purple-500/60 transition-colors resize-none disabled:opacity-50"
            />
          </div>

          {/* Tech Stack Tags */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-zinc-300">
                Tech Stack
              </label>
              <span className="text-[11px] text-zinc-500">
                {techStack.length}/{MAX_TECH_STACK}
              </span>
            </div>

            {techStack.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 mb-3">
                {techStack.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-purple-500/15 text-purple-200 border border-purple-500/35"
                  >
                    <Code2 className="w-3 h-3 text-purple-400" />
                    <span>{skill}</span>
                    <button
                      type="button"
                      disabled={profileMutation.isPending}
                      onClick={() => handleRemoveSkill(skill)}
                      aria-label={`Remove ${skill}`}
                      className="text-purple-300/70 hover:text-white cursor-pointer disabled:opacity-40"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2 max-w-sm">
              <input
                type="text"
                maxLength={40}
                disabled={profileMutation.isPending}
                value={newSkillInput}
                onChange={(e) => setNewSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                placeholder="Add tech (e.g. React, Docker, AWS)..."
                className="flex-1 rounded-xl bg-[#131020] border border-white/[0.08] px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/60 disabled:opacity-50"
              />
              <button
                type="button"
                disabled={profileMutation.isPending}
                onClick={handleAddSkill}
                className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-purple-600 text-xs font-semibold text-white inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-40"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-white/[0.06] flex justify-end">
            <button
              type="submit"
              disabled={profileMutation.isPending}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 via-purple-600 to-indigo-600 text-white font-semibold text-xs sm:text-sm shadow-[0_0_24px_rgba(168,85,247,0.55)] hover:brightness-110 inline-flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {profileMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>
                {profileMutation.isPending
                  ? 'Saving...'
                  : 'Save Profile Details'}
              </span>
            </button>
          </div>
        </form>

        {/* =========================================================
            CARD 3: RESUME UPLOAD (useUploadFile with purpose="RESUME")
        ========================================================= */}
        <div className="settings-animate rounded-3xl bg-[#0d0b16] border border-white/[0.08] p-6 shadow-[0_10px_30px_rgba(0,0,0,0.45)] space-y-4">
          <div className="border-b border-white/[0.06] pb-3">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-purple-400" />
              <span>Developer Resume (PDF)</span>
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Visible on your public profile when other developers inspect your profile.
            </p>
          </div>

          {resumeError && (
            <div
              role="alert"
              className="px-4 py-3 rounded-2xl bg-rose-500/10 border border-rose-500/40 flex items-center gap-2 text-xs text-rose-300"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{resumeError}</span>
            </div>
          )}

          {activeResumeUrl ? (
            <div className="p-4 rounded-2xl bg-[#131020] border border-purple-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-300 shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-white truncate">
                    {activeResumeName}
                  </p>
                  <p className="text-[11px] text-zinc-400">
                    {stagedResumeFile
                      ? `${(stagedResumeFile.size / 1024 / 1024).toFixed(2)} MB · Click Save Resume to upload`
                      : 'PDF attached to your public profile'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href={activeResumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-zinc-200 inline-flex items-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-purple-400" />
                  <span>Preview</span>
                </a>

                {stagedResumeFile ? (
                  <>
                    <button
                      type="button"
                      disabled={resumeUploadMutation.isPending}
                      onClick={handleCancelStagedResume}
                      className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs font-medium text-zinc-300 hover:text-white cursor-pointer disabled:opacity-40"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={resumeUploadMutation.isPending}
                      onClick={handleSaveResume}
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 text-xs font-semibold text-white shadow-[0_0_16px_rgba(168,85,247,0.45)] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {resumeUploadMutation.isPending ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Save className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {resumeUploadMutation.isPending
                          ? 'Uploading...'
                          : 'Save Resume'}
                      </span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => resumeInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/35 border border-purple-500/40 text-xs font-semibold text-purple-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Replace</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => resumeInputRef.current?.click()}
              className="w-full rounded-2xl border-2 border-dashed border-purple-500/35 hover:border-purple-400 bg-[#131020]/70 hover:bg-[#161226] p-8 flex flex-col items-center justify-center text-center transition-colors cursor-pointer"
            >
              <div className="w-11 h-11 rounded-2xl bg-purple-500/15 border border-purple-500/35 flex items-center justify-center text-purple-300 mb-3">
                <Upload className="w-5 h-5" />
              </div>
              <p className="text-xs sm:text-sm font-semibold text-white">
                Click to upload your resume (PDF)
              </p>
              <p className="text-[11px] text-zinc-500 mt-1">
                PDF format only · Max {MAX_RESUME_SIZE_MB}MB
              </p>
            </button>
          )}

          <input
            ref={resumeInputRef}
            type="file"
            accept="application/pdf"
            onChange={handleResumeSelect}
            className="hidden"
          />
        </div>

        {/* =========================================================
            CARD 4: DISABLE ACCOUNT (DELETE /userProfile/profile)
        ========================================================= */}
        <div className="settings-animate rounded-3xl bg-[#0d0b16] border border-rose-500/30 p-6 shadow-[0_10px_30px_rgba(0,0,0,0.45)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-rose-300">
              Disable Account
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Soft-disables your account, removes your stored avatar from S3, and signs you out.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setDisableError(null);
              setIsDisableModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/40 inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 self-start sm:self-center"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Disable Account</span>
          </button>
        </div>
      </div>

      {/* =========================================================
          RIGHT COLUMN (4 Cols): LIVE PROFILE CARD PREVIEW
      ========================================================= */}
      <div className="xl:col-span-4 xl:sticky xl:top-24">
        <div className="settings-animate rounded-3xl bg-[#0d0b16] border border-purple-500/35 p-5 shadow-[0_12px_36px_rgba(0,0,0,0.45)] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>Live Profile Preview</span>
            </h2>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-purple-300">
              Explore Card
            </span>
          </div>

          <DeveloperProfileCard
            mode="preview"
            displayName={displayName}
            username={savedUsername}
            headline={headline}
            bio={bio}
            avatarUrl={savedAvatarUrl}
            coverImageUrl={savedBackgroundUrl}
            techStack={techStack}
            projectsCount={projectsCount}
            resumeUrl={savedResumeUrl}
          />
        </div>
      </div>

      {/* =========================================================
          AVATAR / BACKGROUND IMAGE UPLOAD POPUP MODAL
      ========================================================= */}
      {mediaModalMode && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) closeMediaModal();
          }}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#0c0a14] border border-purple-500/45 shadow-[0_0_55px_rgba(147,51,234,0.28)] overflow-hidden">
            <div className="h-1 w-full bg-gradient-to-r from-purple-500 via-fuchsia-500 to-indigo-500" />

            <div className="px-6 py-4 border-b border-white/[0.07] bg-[#110e1c]/90 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-600/20 border border-purple-400/50 flex items-center justify-center text-purple-300">
                  {mediaModalMode === 'avatar' ? (
                    <Camera className="w-4 h-4" />
                  ) : (
                    <ImagePlus className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-white">
                    {mediaModalMode === 'avatar'
                      ? 'Update Profile Avatar'
                      : 'Update Background Image'}
                  </h2>
                  <p className="text-[11px] text-zinc-400">
                    {mediaModalMode === 'avatar'
                      ? `JPEG, PNG, or WEBP · Max ${MAX_AVATAR_SIZE_MB}MB`
                      : `Recommended wide 16:5 banner · Max ${MAX_BANNER_SIZE_MB}MB`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={isSavingMedia}
                onClick={closeMediaModal}
                aria-label="Close modal"
                className="p-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] text-zinc-400 hover:text-white cursor-pointer disabled:opacity-40"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {mediaModalError && (
                <div
                  role="alert"
                  className="px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/40 flex items-center gap-2 text-xs text-rose-300"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{mediaModalError}</span>
                </div>
              )}

              {mediaModalMode === 'avatar' ? (
                <div className="flex flex-col items-center justify-center py-4 space-y-3">
                  <div className="p-1 rounded-full bg-gradient-to-tr from-purple-500 via-fuchsia-500 to-indigo-500 shadow-[0_0_30px_rgba(168,85,247,0.45)]">
                    <UserAvatar
                      src={modalPreviewSrc}
                      name={displayName || savedUsername}
                      size="md"
                      className="w-28 h-28 text-3xl ring-[#0c0a14]"
                    />
                  </div>
                  {stagedMediaFile && (
                    <p className="text-xs text-purple-300 truncate max-w-full">
                      {stagedMediaFile.name} (
                      {(stagedMediaFile.size / 1024 / 1024).toFixed(2)} MB)
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="relative h-40 w-full rounded-2xl overflow-hidden bg-gradient-to-r from-purple-700/40 via-fuchsia-600/25 to-indigo-700/35 border border-white/10">
                    {modalPreviewSrc ? (
                      <img
                        src={modalPreviewSrc}
                        alt="Background preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-zinc-400 text-xs gap-1.5">
                        <ImagePlus className="w-6 h-6 text-purple-400/80" />
                        <span>No background selected yet</span>
                      </div>
                    )}
                  </div>
                  {stagedMediaFile && (
                    <p className="text-xs text-purple-300 truncate">
                      {stagedMediaFile.name} (
                      {(stagedMediaFile.size / 1024 / 1024).toFixed(2)} MB)
                    </p>
                  )}
                </div>
              )}

              <input
                ref={modalFileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleModalFileSelect}
                className="hidden"
              />

              <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between gap-2.5">
                {stagedMediaFile ? (
                  <button
                    type="button"
                    disabled={isSavingMedia}
                    onClick={() => modalFileInputRef.current?.click()}
                    className="px-3.5 py-2 rounded-xl text-xs font-medium bg-white/[0.05] hover:bg-white/[0.1] text-zinc-300 hover:text-white border border-white/10 transition-colors cursor-pointer disabled:opacity-40"
                  >
                    Choose Another
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isSavingMedia}
                    onClick={closeMediaModal}
                    className="px-4 py-2 rounded-xl text-xs font-medium bg-zinc-900 text-zinc-300 border border-white/10 hover:text-white transition-colors cursor-pointer disabled:opacity-40"
                  >
                    Cancel
                  </button>
                )}

                <div className="flex items-center gap-2">
                  {stagedMediaFile && (
                    <button
                      type="button"
                      disabled={isSavingMedia}
                      onClick={closeMediaModal}
                      className="px-3.5 py-2 rounded-xl text-xs font-medium bg-zinc-900 text-zinc-300 border border-white/10 hover:text-white transition-colors cursor-pointer disabled:opacity-40"
                    >
                      Cancel
                    </button>
                  )}

                  {stagedMediaFile ? (
                    <button
                      type="button"
                      disabled={isSavingMedia}
                      onClick={handleSaveMedia}
                      className="px-5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.5)] hover:brightness-110 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {isSavingMedia ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Save className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {isSavingMedia
                          ? 'Uploading...'
                          : mediaModalMode === 'avatar'
                          ? 'Save Avatar'
                          : 'Save Background'}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => modalFileInputRef.current?.click()}
                      className="px-5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.5)] hover:brightness-110 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {mediaModalMode === 'avatar'
                          ? 'Choose Avatar'
                          : 'Choose Background'}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          CONFIRM DISABLE ACCOUNT MODAL
      ========================================================= */}
      {isDisableModalOpen && (
        <div
          onClick={(e) => {
            if (
              e.target === e.currentTarget &&
              !deleteAccountMutation.isPending
            ) {
              setIsDisableModalOpen(false);
            }
          }}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#0c0a14] border border-rose-500/40 shadow-[0_0_50px_rgba(244,63,94,0.22)] overflow-hidden">
            <div className="h-1 w-full bg-gradient-to-r from-rose-500 to-pink-600" />

            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-white">
                    Disable your account?
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                    Your account status will be set to <strong className="text-rose-300">DISABLED</strong>, your stored avatar will be deleted from S3, and you will be signed out immediately.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={deleteAccountMutation.isPending}
                  onClick={() => setIsDisableModalOpen(false)}
                  className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] text-zinc-400 hover:text-white cursor-pointer disabled:opacity-40"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {disableError && (
                <div
                  role="alert"
                  className="px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/40 flex items-center gap-2 text-xs text-rose-300"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{disableError}</span>
                </div>
              )}

              <div className="pt-3 border-t border-white/[0.06] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={deleteAccountMutation.isPending}
                  onClick={() => setIsDisableModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium bg-zinc-900 text-zinc-300 border border-white/10 hover:text-white cursor-pointer disabled:opacity-40"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleteAccountMutation.isPending}
                  onClick={handleConfirmDisableAccount}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {deleteAccountMutation.isPending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {deleteAccountMutation.isPending
                      ? 'Disabling...'
                      : 'Yes, Disable Account'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
