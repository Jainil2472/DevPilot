import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  X,
  FolderGit2,
  Globe,
  Lock,
  GitBranch,
  Plus,
  Sparkles,
  Users,
  MessageSquare,
  Check,
  Code2,
} from 'lucide-react';

// --- TypeScript Payload Interface (Matches your Express/Zod backend shape) ---
export interface CreateProjectPayload {
  name: string;
  slug: string;
  description: string;
  visibility: 'Public' | 'Private';
  tags: string[];
  githubRepoUrl: string;
  defaultBranch: string;
  enableEncryptedChat: boolean;
  seekingPartners: boolean;
  lookingForRole?: string;
}

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate?: (payload: CreateProjectPayload) => void;
}

const PRESET_STACK_TAGS = [
  'TS',
  'React',
  'Node',
  'Express',
  'MongoDB',
  'Tailwind',
  'Docker',
  'Socket.io',
  'Zod',
  'Next.js',
];

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  isOpen,
  onClose,
  onCreate,
}) => {
  // Form State
  const [name, setName] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [visibility, setVisibility] = useState<'Public' | 'Private'>('Public');
  const [selectedTags, setSelectedTags] = useState<string[]>(['TS', 'React']);
  const [customTag, setCustomTag] = useState<string>('');
  const [githubRepoUrl, setGithubRepoUrl] = useState<string>('');
  const [defaultBranch, setDefaultBranch] = useState<string>('main');
  const [enableEncryptedChat, setEnableEncryptedChat] = useState<boolean>(true);
  const [seekingPartners, setSeekingPartners] = useState<boolean>(true);
  const [lookingForRole, setLookingForRole] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  // GSAP Refs
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const modalBoxRef = useRef<HTMLDivElement | null>(null);

  // Auto-generated URL slug preview
  const projectSlug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  // 1. ENTRANCE ANIMATION + ESCAPE KEY LISTENER
  useEffect(() => {
    if (!isOpen) return;

    // Lock background scroll while modal is open
    document.body.style.overflow = 'hidden';

    const ctx = gsap.context(() => {
      gsap.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.25, ease: 'power2.out' }
      );

      gsap.fromTo(
        modalBoxRef.current,
        { opacity: 0, y: 24, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.35,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleAnimatedClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
      ctx.revert();
    };
  }, [isOpen]);

  // 2. SMOOTH EXIT ANIMATION BEFORE UNMOUNTING
  const handleAnimatedClose = () => {
    if (!overlayRef.current || !modalBoxRef.current) {
      onClose();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setErrorMsg('');
        onClose();
      },
    });

    tl.to(modalBoxRef.current, {
      opacity: 0,
      y: 16,
      scale: 0.96,
      duration: 0.2,
      ease: 'power2.in',
    }).to(
      overlayRef.current,
      {
        opacity: 0,
        duration: 0.18,
        ease: 'power2.in',
      },
      '-=0.12'
    );
  };

  // Toggle preset stack tag
  const handleToggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  // Add custom stack tag
  const handleAddCustomTag = () => {
    const cleaned = customTag.trim();
    if (!cleaned) return;
    if (!selectedTags.includes(cleaned)) {
      setSelectedTags((prev) => [...prev, cleaned]);
    }
    setCustomTag('');
  };

  // Form Submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (name.trim().length < 3) {
      setErrorMsg('Project name must be at least 3 characters.');
      return;
    }

    if (selectedTags.length === 0) {
      setErrorMsg('Select at least one tech stack tag.');
      return;
    }

    const payload: CreateProjectPayload = {
      name: name.trim(),
      slug: projectSlug || `project-${Date.now()}`,
      description: description.trim() || 'Collaborative DevPilot workspace.',
      visibility,
      tags: selectedTags,
      githubRepoUrl: githubRepoUrl.trim(),
      defaultBranch: defaultBranch.trim() || 'main',
      enableEncryptedChat,
      seekingPartners: visibility === 'Public' ? seekingPartners : false,
      lookingForRole:
        visibility === 'Public' && seekingPartners
          ? lookingForRole.trim() || 'Full-Stack Collaborator'
          : undefined,
    };

    onCreate?.(payload);

    // Reset fields & close smoothly
    setName('');
    setDescription('');
    setGithubRepoUrl('');
    setDefaultBranch('main');
    setLookingForRole('');
    setErrorMsg('');
    handleAnimatedClose();
  };

  if (!isOpen) return null;

  return (
    <div
      ref={overlayRef}
      onClick={(e) => {
        if (e.target === overlayRef.current) handleAnimatedClose();
      }}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-project-title"
    >
      {/* Modal Container */}
      <div
        ref={modalBoxRef}
        className="relative w-full max-w-2xl rounded-2xl bg-[#0c0a14] border border-purple-500/45 shadow-[0_0_55px_rgba(147,51,234,0.28)] overflow-hidden my-auto"
      >
        {/* Top Ambient Neon Accent Strip */}
        <div className="h-1 w-full bg-gradient-to-r from-purple-500 via-fuchsia-500 to-indigo-500" />

        {/* Header */}
        <div className="px-6 py-4 border-b border-white/[0.07] bg-[#110e1c]/90 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-600/20 border border-purple-400/50 flex items-center justify-center text-purple-300 shadow-[0_0_16px_rgba(168,85,247,0.4)]">
              <FolderGit2 className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="create-project-title"
                className="text-base sm:text-lg font-bold text-white tracking-tight"
              >
                Create New Project
              </h2>
              <p className="text-[11px] text-zinc-400">
                Initialize a repository workspace, task board, and partner room.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAnimatedClose}
            aria-label="Close modal"
            className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-5 max-h-[78vh] overflow-y-auto"
        >
          {/* Validation Error Banner */}
          {errorMsg && (
            <div className="px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs text-rose-300">
              {errorMsg}
            </div>
          )}

          {/* 1. Project Name + Auto Slug */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-zinc-200">
                Project Name <span className="text-purple-400">*</span>
              </label>
              {projectSlug && (
                <span className="text-[11px] font-mono text-zinc-400">
                  devpilot.com/p/
                  <span className="text-purple-300">{projectSlug}</span>
                </span>
              )}
            </div>
            <input
              type="text"
              autoFocus
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="e.g. Connect 4 AI, StockCore Engine..."
              className="w-full rounded-xl bg-[#131020] border border-white/[0.09] px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/70 focus:shadow-[0_0_15px_rgba(168,85,247,0.2)] transition-[border-color,box-shadow]"
            />
          </div>

          {/* 2. Description */}
          <div>
            <label className="block text-xs font-semibold text-zinc-200 mb-1.5">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What are you building and what problem does it solve?"
              className="w-full rounded-xl bg-[#131020] border border-white/[0.09] px-3.5 py-2.5 text-xs sm:text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-purple-500/70 transition-colors resize-none"
            />
          </div>

          {/* 3. Visibility Selector (Public vs Private Cards) */}
          <div>
            <label className="block text-xs font-semibold text-zinc-200 mb-2">
              Workspace Visibility
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setVisibility('Public')}
                className={`p-3.5 rounded-xl border text-left transition-[border-color,background-color,box-shadow] cursor-pointer flex items-start gap-3 ${
                  visibility === 'Public'
                    ? 'bg-emerald-500/10 border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.12)]'
                    : 'bg-[#131020] border-white/[0.07] hover:border-white/20'
                }`}
              >
                <div
                  className={`p-2 rounded-lg shrink-0 ${
                    visibility === 'Public'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  <Globe className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>Public</span>
                    {visibility === 'Public' && (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">
                    Listed in Project Discovery. Developers can send join requests.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setVisibility('Private')}
                className={`p-3.5 rounded-xl border text-left transition-[border-color,background-color,box-shadow] cursor-pointer flex items-start gap-3 ${
                  visibility === 'Private'
                    ? 'bg-purple-500/15 border-purple-500/60 shadow-[0_0_20px_rgba(168,85,247,0.18)]'
                    : 'bg-[#131020] border-white/[0.07] hover:border-white/20'
                }`}
              >
                <div
                  className={`p-2 rounded-lg shrink-0 ${
                    visibility === 'Private'
                      ? 'bg-purple-500/25 text-purple-300'
                      : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>Private</span>
                    {visibility === 'Private' && (
                      <Check className="w-3.5 h-3.5 text-purple-400" />
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">
                    Hidden from Discovery. Only invited partners can access.
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* 4. Tech Stack Tags */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-purple-400" />
                <span>Tech Stack</span>
              </label>
              <span className="text-[11px] text-zinc-400">
                {selectedTags.length} selected
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {PRESET_STACK_TAGS.map((tag) => {
                const isSelected = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleToggleTag(tag)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-purple-600/25 text-purple-200 border-purple-500/60 shadow-[0_0_10px_rgba(168,85,247,0.25)]'
                        : 'bg-[#131020] text-zinc-400 border-white/[0.07] hover:text-zinc-200'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}

              {/* Display any custom tags added beyond the preset list */}
              {selectedTags
                .filter((t) => !PRESET_STACK_TAGS.includes(t))
                .map((custom) => (
                  <button
                    key={custom}
                    type="button"
                    onClick={() => handleToggleTag(custom)}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-indigo-600/25 text-indigo-200 border border-indigo-400/50 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>{custom}</span>
                    <X className="w-3 h-3" />
                  </button>
                ))}
            </div>

            {/* Custom Tag Input */}
            <div className="flex items-center gap-2 max-w-xs">
              <input
                type="text"
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomTag();
                  }
                }}
                placeholder="Add custom tag (e.g. Prisma, AWS)..."
                className="flex-1 rounded-xl bg-[#131020] border border-white/[0.08] px-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/60"
              />
              <button
                type="button"
                onClick={handleAddCustomTag}
                className="px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-purple-600 text-xs font-semibold text-white flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>

          {/* 5. Optional GitHub Repo & Default Branch */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-8">
              <label className="block text-xs font-semibold text-zinc-200 mb-1.5">
                GitHub Repository URL{' '}
                <span className="text-zinc-500 font-normal">(Optional)</span>
              </label>
              <input
                type="url"
                value={githubRepoUrl}
                onChange={(e) => setGithubRepoUrl(e.target.value)}
                placeholder="https://github.com/username/repo"
                className="w-full rounded-xl bg-[#131020] border border-white/[0.08] px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/60 font-mono"
              />
            </div>

            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-zinc-200 mb-1.5">
                Default Branch
              </label>
              <div className="relative">
                <GitBranch className="w-3.5 h-3.5 text-purple-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={defaultBranch}
                  onChange={(e) => setDefaultBranch(e.target.value)}
                  placeholder="main"
                  className="w-full rounded-xl bg-[#131020] border border-white/[0.08] pl-8 pr-3 py-2 text-xs text-purple-200 font-mono focus:outline-none focus:border-purple-500/60"
                />
              </div>
            </div>
          </div>

          {/* 6. Workspace Features Toggles */}
          <div className="rounded-xl bg-[#131020] border border-white/[0.06] p-4 space-y-3.5">
            {/* Encrypted Partner Room Toggle */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-white">
                    Initialize E2E Partner Chat Room
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Automatically spin up an encrypted team thread for members.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEnableEncryptedChat(!enableEncryptedChat)}
                className={`w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                  enableEncryptedChat ? 'bg-emerald-500' : 'bg-zinc-700'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    enableEncryptedChat ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Seeking Partners Role (Shown when Public) */}
            {visibility === 'Public' && (
              <div className="pt-3 border-t border-white/[0.06] space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Users className="w-4 h-4 text-purple-400 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-white">
                        Open for Collaborators
                      </div>
                      <p className="text-[11px] text-zinc-400">
                        Highlight a partner role on Project Discovery.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSeekingPartners(!seekingPartners)}
                    className={`w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                      seekingPartners ? 'bg-purple-600' : 'bg-zinc-700'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-white transition-transform ${
                        seekingPartners ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {seekingPartners && (
                  <input
                    type="text"
                    value={lookingForRole}
                    onChange={(e) => setLookingForRole(e.target.value)}
                    placeholder="Role needed (e.g. Backend Node.js & Docker Engineer)"
                    className="w-full rounded-xl bg-[#0c0a14] border border-purple-500/35 px-3.5 py-2 text-xs text-purple-100 placeholder-zinc-500 focus:outline-none focus:border-purple-400"
                  />
                )}
              </div>
            )}
          </div>

          {/* Footer Buttons */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-white/[0.06]">
            <button
              type="button"
              onClick={handleAnimatedClose}
              className="px-4 py-2 rounded-xl text-xs font-medium bg-zinc-900 text-zinc-300 border border-white/10 hover:text-white hover:border-zinc-600 transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-purple-500 via-purple-600 to-indigo-600 text-white shadow-[0_0_24px_rgba(168,85,247,0.6)] hover:brightness-110 flex items-center gap-2 transition-[filter,box-shadow] cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Create Workspace</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProjectModal;