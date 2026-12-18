import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  User,
  Camera,
  ImagePlus,
  FileText,
  Upload,
  ExternalLink,
  Trash2,
  Plus,
  X,
  Code2,
  Save,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  FolderGit2,
} from 'lucide-react';
import { useCurrentUser } from '#/hooks/Auth/useAuth';
import { UserAvatar } from '#/components/ui/userAvatar';

const MAX_IMAGE_SIZE_MB = 5;
const MAX_RESUME_SIZE_MB = 5;
const MAX_TECH_STACK = 20;

const SettingsPage: React.FC = () => {
  const { data: currentUserRes } = useCurrentUser();
  const currentUser = currentUserRes?.data as
    | {
        username?: string;
        displayName?: string;
        fullName?: string;
        headline?: string;
        bio?: string;
        avatarUrl?: string | null;
        coverImageUrl?: string | null;
        techStack?: string[];
        resumeUrl?: string | null;
        resumeFileName?: string | null;
        projectsCount?: number;
      }
    | undefined;

  // Profile Text Fields
  const [displayName, setDisplayName] = useState<string>('');
  const [username, setUsername] = useState<string>('');
  const [headline, setHeadline] = useState<string>('');
  const [bio, setBio] = useState<string>('');
  const [techStack, setTechStack] = useState<string[]>([
    'TypeScript',
    'React',
    'Node.js',
    'MongoDB',
  ]);
  const [newSkillInput, setNewSkillInput] = useState<string>('');

  // Media & Resume State (Preview URLs + Raw Files ready for AWS S3 / FormData)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);

  const [resumeUrl, setResumeUrl] = useState<string | null>(null);
  const [resumeFileName, setResumeFileName] = useState<string | null>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);

  const [formError, setFormError] = useState<string | null>(null);
  const [saveToast, setSaveToast] = useState<boolean>(false);

  // Refs
  const settingsRef = useRef<HTMLDivElement | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const resumeInputRef = useRef<HTMLInputElement | null>(null);
  const hasHydratedRef = useRef(false);

  // Hydrate initial values from logged-in user once
  useEffect(() => {
    if (!currentUser || hasHydratedRef.current) return;
    hasHydratedRef.current = true;

    setDisplayName(
      currentUser.displayName || currentUser.fullName || currentUser.username || ''
    );
    setUsername(currentUser.username || '');
    setHeadline(currentUser.headline || '');
    setBio(currentUser.bio || '');
    if (Array.isArray(currentUser.techStack) && currentUser.techStack.length > 0) {
      setTechStack(currentUser.techStack);
    }
    if (currentUser.avatarUrl) setAvatarPreview(currentUser.avatarUrl);
    if (currentUser.coverImageUrl) setCoverPreview(currentUser.coverImageUrl);
    if (currentUser.resumeUrl) {
      setResumeUrl(currentUser.resumeUrl);
      setResumeFileName(currentUser.resumeFileName || 'Developer_Resume.pdf');
    }
  }, [currentUser]);

  // Revoke local blob URLs on unmount to avoid memory leaks
  useEffect(() => {
    return () => {
      if (avatarPreview?.startsWith('blob:')) URL.revokeObjectURL(avatarPreview);
      if (coverPreview?.startsWith('blob:')) URL.revokeObjectURL(coverPreview);
      if (resumeUrl?.startsWith('blob:')) URL.revokeObjectURL(resumeUrl);
    };
  }, [avatarPreview, coverPreview, resumeUrl]);

  // Entrance Animation
  useEffect(() => {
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
  }, []);

  // --- Media Handlers ---
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFormError('Avatar must be an image file (PNG, JPG, or WEBP).');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
      setFormError(`Avatar image must be under ${MAX_IMAGE_SIZE_MB}MB.`);
      return;
    }

    setFormError(null);
    if (avatarPreview?.startsWith('blob:')) URL.revokeObjectURL(avatarPreview);
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFormError('Background banner must be an image file (PNG, JPG, or WEBP).');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
      setFormError(`Background image must be under ${MAX_IMAGE_SIZE_MB}MB.`);
      return;
    }

    setFormError(null);
    if (coverPreview?.startsWith('blob:')) URL.revokeObjectURL(coverPreview);
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setFormError('Resume must be uploaded as a PDF file.');
      return;
    }
    if (file.size > MAX_RESUME_SIZE_MB * 1024 * 1024) {
      setFormError(`Resume PDF must be under ${MAX_RESUME_SIZE_MB}MB.`);
      return;
    }

    setFormError(null);
    if (resumeUrl?.startsWith('blob:')) URL.revokeObjectURL(resumeUrl);
    setResumeFile(file);
    setResumeFileName(file.name);
    setResumeUrl(URL.createObjectURL(file));
  };

  const handleRemoveResume = () => {
    if (resumeUrl?.startsWith('blob:')) URL.revokeObjectURL(resumeUrl);
    setResumeFile(null);
    setResumeUrl(null);
    setResumeFileName(null);
    if (resumeInputRef.current) resumeInputRef.current.value = '';
  };

  // --- Tech Stack Handlers ---
  const handleAddSkill = () => {
    const cleaned = newSkillInput.trim();
    if (!cleaned) return;
    if (techStack.length >= MAX_TECH_STACK) {
      setFormError(`You can add up to ${MAX_TECH_STACK} tech stack items.`);
      return;
    }
    if (techStack.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
      setNewSkillInput('');
      return;
    }
    setFormError(null);
    setTechStack((prev) => [...prev, cleaned]);
    setNewSkillInput('');
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setTechStack((prev) => prev.filter((s) => s !== skillToRemove));
  };

  // --- Save Profile (Connect your TanStack Query + AWS S3 mutations here) ---
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!displayName.trim()) {
      setFormError('Display name is required.');
      return;
    }

    // Example payloads ready for your backend APIs:
    // 1. Text fields -> PATCH /user/profile
    const profilePayload = {
      displayName: displayName.trim(),
      headline: headline.trim(),
      bio: bio.trim(),
      techStack,
    };

    // 2. Files -> FormData to your Multer + AWS S3 endpoints:
    //    avatarFile -> PATCH /user/avatar
    //    coverFile  -> PATCH /user/cover
    //    resumeFile -> PATCH /user/resume
    console.log('Profile payload:', profilePayload, {
      avatarFile,
      coverFile,
      resumeFile,
    });

    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2600);
  };

  const projectsCount = currentUser?.projectsCount ?? 0;

  return (
    <div
      ref={settingsRef}
      className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-start pb-10"
    >
      {/* LEFT / CENTER COLUMN (8 Cols): DEVELOPER PROFILE FORM */}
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
                Customize your avatar, cover banner, headline, bio, tech stack, and resume.
              </p>
            </div>

            {saveToast && (
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs font-semibold text-emerald-300 shrink-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Profile Saved</span>
              </div>
            )}
          </div>
        </div>

        {/* Main Profile Form */}
        <form onSubmit={handleSaveProfile} className="space-y-5">
          {formError && (
            <div
              role="alert"
              className="px-4 py-3 rounded-2xl bg-rose-500/10 border border-rose-500/40 flex items-center gap-2 text-xs text-rose-300"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{formError}</span>
            </div>
          )}

          {/* CARD 1: COVER BACKGROUND & AVATAR LOGO */}
          <div className="settings-animate rounded-3xl bg-[#0d0b16] border border-white/[0.08] overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.45)]">
            {/* Background Banner */}
            <div className="relative h-40 sm:h-48 w-full bg-gradient-to-r from-purple-700/40 via-fuchsia-600/25 to-indigo-700/35 border-b border-white/[0.06] group">
              {coverPreview && (
                <img
                  src={coverPreview}
                  alt="Profile cover background"
                  className="w-full h-full object-cover"
                />
              )}

              <div className="absolute inset-0 bg-black/30 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex items-center justify-end p-4 items-start gap-2">
                <button
                  type="button"
                  onClick={() => coverInputRef.current?.click()}
                  className="px-3.5 py-2 rounded-xl bg-[#0b0914]/85 backdrop-blur-md border border-purple-500/45 text-xs font-semibold text-white hover:bg-purple-600 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>{coverPreview ? 'Change Background' : 'Upload Background'}</span>
                </button>

                {coverPreview && (
                  <button
                    type="button"
                    onClick={() => {
                      if (coverPreview.startsWith('blob:')) {
                        URL.revokeObjectURL(coverPreview);
                      }
                      setCoverPreview(null);
                      setCoverFile(null);
                      if (coverInputRef.current) coverInputRef.current.value = '';
                    }}
                    title="Remove background image"
                    className="p-2 rounded-xl bg-[#0b0914]/85 backdrop-blur-md border border-white/15 text-zinc-300 hover:text-rose-300 hover:border-rose-500/40 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <input
                ref={coverInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleCoverChange}
                className="hidden"
              />
            </div>

            {/* Avatar Overlap Bar */}
            <div className="px-6 pb-6">
              <div className="flex flex-wrap items-end justify-between gap-4 -mt-12 mb-2">
                <div className="relative group/avatar">
                  <div className="p-1 rounded-full bg-gradient-to-tr from-purple-500 via-fuchsia-500 to-indigo-500 shadow-[0_0_24px_rgba(168,85,247,0.5)]">
                    <UserAvatar
                      src={avatarPreview}
                      name={displayName || username || 'Developer'}
                      size="md"
                      className="w-20 h-20 text-xl ring-[#0d0b16]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    title="Change avatar logo"
                    className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-purple-600 hover:bg-purple-500 border-2 border-[#0d0b16] text-white flex items-center justify-center shadow-lg transition-colors cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>

                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-xl bg-[#131020] hover:bg-purple-600/20 border border-purple-500/35 text-xs font-semibold text-purple-200 transition-colors cursor-pointer"
                  >
                    Change Avatar
                  </button>
                  {avatarPreview && (
                    <button
                      type="button"
                      onClick={() => {
                        if (avatarPreview.startsWith('blob:')) {
                          URL.revokeObjectURL(avatarPreview);
                        }
                        setAvatarPreview(null);
                        setAvatarFile(null);
                        if (avatarInputRef.current) avatarInputRef.current.value = '';
                      }}
                      className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-rose-500/15 border border-white/10 text-xs font-medium text-zinc-400 hover:text-rose-300 transition-colors cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <p className="text-[11px] text-zinc-500">
                Recommended: Square PNG/JPG/WEBP for avatar and wide 16:5 image for background (max {MAX_IMAGE_SIZE_MB}MB).
              </p>
            </div>
          </div>

          {/* CARD 2: IDENTITY, HEADLINE, BIO & TECH STACK */}
          <div className="settings-animate rounded-3xl bg-[#0d0b16] border border-white/[0.08] p-6 shadow-[0_10px_30px_rgba(0,0,0,0.45)] space-y-5">
            <div className="border-b border-white/[0.06] pb-3">
              <h2 className="text-base font-bold text-white">
                Identity &amp; Tech Stack
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Shown on your Explore Developers card and public profile page.
              </p>
            </div>

            {/* Display Name & Username */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Display Name <span className="text-purple-400">*</span>
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Jainil Patel"
                  className="w-full rounded-xl bg-[#131020] border border-white/[0.08] px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/60 transition-colors"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-zinc-300">
                    Username
                  </label>
                  <span className="text-[10px] text-zinc-500">Unique handle</span>
                </div>
                <input
                  type="text"
                  value={username ? `@${username.replace(/^@/, '')}` : ''}
                  readOnly
                  className="w-full rounded-xl bg-[#110e1c] border border-white/[0.06] px-3.5 py-2.5 text-xs sm:text-sm text-purple-300/80 font-mono cursor-not-allowed"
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
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. Full-Stack TypeScript, Spring Boot & Cloud Engineer"
                className="w-full rounded-xl bg-[#131020] border border-white/[0.08] px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/60 transition-colors"
              />
            </div>

            {/* Bio */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-zinc-300">
                  Bio
                </label>
                <span className="text-[11px] text-zinc-500">{bio.length}/500</span>
              </div>
              <textarea
                rows={3}
                maxLength={500}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell other developers what you build and enjoy working on..."
                className="w-full rounded-xl bg-[#131020] border border-white/[0.08] p-3.5 text-xs sm:text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-purple-500/60 transition-colors resize-none"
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
                      onClick={() => handleRemoveSkill(skill)}
                      aria-label={`Remove ${skill}`}
                      className="text-purple-300/70 hover:text-white cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2 max-w-sm">
                <input
                  type="text"
                  maxLength={40}
                  value={newSkillInput}
                  onChange={(e) => setNewSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSkill();
                    }
                  }}
                  placeholder="Add tech (e.g. Docker, PostgreSQL, AWS)..."
                  className="flex-1 rounded-xl bg-[#131020] border border-white/[0.08] px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/60"
                />
                <button
                  type="button"
                  onClick={handleAddSkill}
                  className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-purple-600 text-xs font-semibold text-white inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>
          </div>

          {/* CARD 3: RESUME UPLOAD / REPLACE */}
          <div className="settings-animate rounded-3xl bg-[#0d0b16] border border-white/[0.08] p-6 shadow-[0_10px_30px_rgba(0,0,0,0.45)] space-y-4">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-purple-400" />
                  <span>Developer Resume (PDF)</span>
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Visible on your public profile when other developers inspect your profile.
                </p>
              </div>
            </div>

            {resumeUrl ? (
              <div className="p-4 rounded-2xl bg-[#131020] border border-purple-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-300 shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-white truncate">
                      {resumeFileName || 'Resume.pdf'}
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      {resumeFile
                        ? `${(resumeFile.size / 1024 / 1024).toFixed(2)} MB · Ready to upload`
                        : 'PDF attached to your public profile'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href={resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-zinc-200 inline-flex items-center gap-1.5 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-purple-400" />
                    <span>Preview</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => resumeInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/35 border border-purple-500/40 text-xs font-semibold text-purple-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Replace</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleRemoveResume}
                    className="p-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 transition-colors cursor-pointer"
                    title="Remove resume"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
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
              onChange={handleResumeChange}
              className="hidden"
            />

            {/* Save Profile Submit Button */}
            <div className="pt-4 border-t border-white/[0.06] flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 via-purple-600 to-indigo-600 text-white font-semibold text-xs sm:text-sm shadow-[0_0_24px_rgba(168,85,247,0.55)] hover:brightness-110 inline-flex items-center gap-2 transition-all cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Profile Changes</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* RIGHT COLUMN (4 Cols): LIVE PROFILE CARD PREVIEW */}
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

          {/* Card Preview Matching ExploreDevelopersPage */}
          <div className="rounded-2xl bg-[#110e1c] border border-white/[0.08] overflow-hidden">
            {/* Cover */}
            <div className="relative h-24 bg-gradient-to-r from-purple-700/40 via-fuchsia-600/25 to-indigo-700/35 border-b border-white/[0.06]">
              {coverPreview && (
                <img
                  src={coverPreview}
                  alt="Cover preview"
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            <div className="px-5 pb-5">
              {/* Avatar */}
              <div className="-mt-8 mb-3 inline-block p-0.5 rounded-full bg-gradient-to-tr from-purple-500 via-fuchsia-500 to-indigo-500 shadow-[0_0_18px_rgba(168,85,247,0.45)]">
                <UserAvatar
                  src={avatarPreview}
                  name={displayName || username || 'Developer'}
                  size="md"
                  className="w-14 h-14 text-base ring-[#110e1c]"
                />
              </div>

              <h3 className="text-base font-bold text-white truncate">
                {displayName || 'Your Display Name'}
              </h3>
              <p className="text-xs font-mono text-purple-300 truncate">
                @{username ? username.replace(/^@/, '') : 'username'}
              </p>

              <p className="text-xs font-medium text-zinc-200 mt-2.5">
                {headline || 'Add your developer specialty headline'}
              </p>
              <p className="text-[11px] text-zinc-400 mt-1 line-clamp-3 leading-relaxed">
                {bio || 'Your developer bio will appear here.'}
              </p>

              {/* Tech Stack */}
              <div className="flex flex-wrap gap-1.5 mt-4">
                {techStack.slice(0, 6).map((skill) => (
                  <span
                    key={skill}
                    className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-purple-500/15 text-purple-200 border border-purple-500/25"
                  >
                    {skill}
                  </span>
                ))}
                {techStack.length > 6 && (
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white/[0.05] text-zinc-400">
                    +{techStack.length - 6}
                  </span>
                )}
              </div>

              {/* Footer: Projects Count & Resume Status */}
              <div className="mt-4 pt-3.5 border-t border-white/[0.06] flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-200">
                  <FolderGit2 className="w-3.5 h-3.5 text-purple-400" />
                  <span>{projectsCount} Projects</span>
                </span>

                {resumeUrl ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    <FileText className="w-3 h-3" />
                    Resume Ready
                  </span>
                ) : (
                  <span className="text-[10px] text-zinc-500">No resume yet</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;