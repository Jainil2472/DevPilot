import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  X,
  FolderGit2,
  Globe,
  Lock,
  Plus,
  Sparkles,
  Check,
  Code2,
  Save,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  createProjectSchema,
  updateProjectSchema,
  type CreateProjectPayload,
  type UpdateProjectPayload,
  type ProjectVisibility,
} from '#/schemas/project.schema';

export interface EditableProject {
  _id: string;
  name: string;
  description: string;
  visibility: ProjectVisibility;
  techStack: string[];
}

interface CreateProjectModalProps {
  isOpen: boolean;
  /** Pass a project to open in Edit Mode; leave null/undefined for Create Mode */
  initialProject?: EditableProject | null;
  isSubmitting?: boolean;
  serverError?: string | null;
  onClose: () => void;
  onCreateSubmit?: (payload: CreateProjectPayload) => void;
  onUpdateSubmit?: (projectId: string, payload: UpdateProjectPayload) => void;
}

const PRESET_TECH_STACK = [
  'TypeScript',
  'React',
  'Node.js',
  'Express',
  'MongoDB',
  'Tailwind',
  'Docker',
  'Socket.io',
  'Zod',
  'Next.js',
];

const MAX_TAGS = 20;

const arraysEqual = (a: string[], b: string[]) =>
  a.length === b.length && a.every((val, i) => val === b[i]);

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  isOpen,
  initialProject = null,
  isSubmitting = false,
  serverError = null,
  onClose,
  onCreateSubmit,
  onUpdateSubmit,
}) => {
  const isEditMode = Boolean(initialProject);

  // Strictly matches your 4 backend fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [visibility, setVisibility] = useState<ProjectVisibility>('PUBLIC');
  const [techStack, setTechStack] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const overlayRef = useRef<HTMLDivElement | null>(null);
  const modalBoxRef = useRef<HTMLDivElement | null>(null);

  
  // Hydrate or reset form when modal opens
  useEffect(() => {
    if (!isOpen) return;

    if (initialProject) {
      setName(initialProject.name ?? '');
      setDescription(initialProject.description ?? '');
      setVisibility(initialProject.visibility ?? 'PUBLIC');
      setTechStack(initialProject.techStack ?? []);
    } else {
      setName('');
      setDescription('');
      setVisibility('PUBLIC');
      setTechStack(['TypeScript', 'React']);
    }

    setCustomTag('');
    setValidationError(null);
  }, [isOpen, initialProject]);

  // Entrance animation + Escape handler
  useEffect(() => {
    if (!isOpen) return;

    document.body.style.overflow = 'hidden';

    const ctx = gsap.context(() => {
      gsap.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.22, ease: 'power2.out' }
      );
      gsap.fromTo(
        modalBoxRef.current,
        { opacity: 0, y: 20, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.32,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) handleAnimatedClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
      ctx.revert();
    };
  }, [isOpen, isSubmitting]);

  const handleAnimatedClose = () => {
    if (isSubmitting) return;
    if (!overlayRef.current || !modalBoxRef.current) {
      onClose();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setValidationError(null);
        onClose();
      },
    });

    tl.to(modalBoxRef.current, {
      opacity: 0,
      y: 14,
      scale: 0.96,
      duration: 0.18,
      ease: 'power2.in',
    }).to(
      overlayRef.current,
      { opacity: 0, duration: 0.15, ease: 'power2.in' },
      '-=0.1'
    );
  };

  const handleToggleTag = (tag: string) => {
    setTechStack((prev) => {
      if (prev.includes(tag)) return prev.filter((t) => t !== tag);
      if (prev.length >= MAX_TAGS) {
        setValidationError(`Maximum ${MAX_TAGS} tech stack tags allowed.`);
        return prev;
      }
      return [...prev, tag];
    });
  };

  const handleAddCustomTag = () => {
    const cleaned = customTag.trim();
    if (!cleaned) return;
    if (cleaned.length > 50) {
      setValidationError('Each tag must be 50 characters or less.');
      return;
    }
    if (techStack.length >= MAX_TAGS) {
      setValidationError(`Maximum ${MAX_TAGS} tech stack tags allowed.`);
      return;
    }
    if (!techStack.includes(cleaned)) {
      setTechStack((prev) => [...prev, cleaned]);
    }
    setCustomTag('');
    setValidationError(null);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();
    const cleanedStack = techStack.map((t) => t.trim()).filter(Boolean);

    // EDIT MODE: Build a strict partial payload with ONLY modified fields
    if (isEditMode && initialProject) {
      const diff: UpdateProjectPayload = {};

      if (trimmedName !== initialProject.name.trim()) {
        diff.name = trimmedName;
      }
      if (trimmedDescription !== initialProject.description.trim()) {
        diff.description = trimmedDescription;
      }
      if (visibility !== initialProject.visibility) {
        diff.visibility = visibility;
      }
      if (!arraysEqual(cleanedStack, initialProject.techStack)) {
        diff.techStack = cleanedStack;
      }

      const parsed = updateProjectSchema.safeParse(diff);
      if (!parsed.success) {
        setValidationError(parsed.error.issues[0]?.message ?? 'Invalid project data');
        return;
      }

      setValidationError(null);
      onUpdateSubmit?.(initialProject._id, parsed.data);
      return;
    }

    // CREATE MODE: Validate full 4-field payload
    const parsed = createProjectSchema.safeParse({
      name: trimmedName,
      description: trimmedDescription,
      visibility,
      techStack: cleanedStack,
    });

    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message ?? 'Invalid project data');
      return;
    }

    setValidationError(null);
    onCreateSubmit?.(parsed.data);
  };

  if (!isOpen) return null;

  const displayError = validationError || serverError;

  return (
    <div
      ref={overlayRef}
      onClick={(e) => {
        if (e.target === overlayRef.current) handleAnimatedClose();
      }}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div
        ref={modalBoxRef}
        className="relative w-full max-w-xl rounded-2xl bg-[#0c0a14] border border-purple-500/45 shadow-[0_0_55px_rgba(147,51,234,0.28)] overflow-hidden my-auto"
      >
        <div className="h-1 w-full bg-gradient-to-r from-purple-500 via-fuchsia-500 to-indigo-500" />

        {/* Header */}
        <div className="px-6 py-4 border-b border-white/[0.07] bg-[#110e1c]/90 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-600/20 border border-purple-400/50 flex items-center justify-center text-purple-300 shadow-[0_0_16px_rgba(168,85,247,0.4)]">
              <FolderGit2 className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="project-modal-title"
                className="text-base sm:text-lg font-bold text-white tracking-tight"
              >
                {isEditMode ? 'Edit Project' : 'Create New Project'}
              </h2>
              <p className="text-[11px] text-zinc-400">
                {isEditMode
                  ? 'Update your project details and visibility.'
                  : 'Spin up a new DevPilot project workspace.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAnimatedClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] text-zinc-400 hover:text-white transition-colors cursor-pointer disabled:opacity-40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-5 max-h-[78vh] overflow-y-auto"
        >
          {displayError && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/40 flex items-center gap-2 text-xs text-rose-300"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{displayError}</span>
            </div>
          )}

          {/* 1. Name (1 - 100 chars) */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-zinc-200">
                Project Name <span className="text-purple-400">*</span>
              </label>
              <span className="text-[11px] text-zinc-500">
                {name.length}/100
              </span>
            </div>
            <input
              type="text"
              autoFocus
              maxLength={100}
              disabled={isSubmitting}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="e.g. DevPilot Engine"
              className="w-full rounded-xl bg-[#131020] border border-white/[0.09] px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/70 focus:shadow-[0_0_15px_rgba(168,85,247,0.2)] transition-[border-color,box-shadow] disabled:opacity-50"
            />  
          </div>

          {/* 2. Description (1 - 2000 chars) */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-zinc-200">
                Description <span className="text-purple-400">*</span>
              </label>
              <span className="text-[11px] text-zinc-500">
                {description.length}/2000
              </span>
            </div>
            <textarea
              rows={3}
              maxLength={2000}
              disabled={isSubmitting}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="Describe what you're building and its core goals..."
              className="w-full rounded-xl bg-[#131020] border border-white/[0.09] px-3.5 py-2.5 text-xs sm:text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-purple-500/70 transition-colors resize-none disabled:opacity-50"
            />
          </div>

          {/* 3. Visibility ("PUBLIC" | "PRIVATE") */}
          <div>
            <label className="block text-xs font-semibold text-zinc-200 mb-2">
              Visibility <span className="text-purple-400">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setVisibility('PUBLIC')}
                className={`p-3.5 rounded-xl border text-left transition-[border-color,background-color,box-shadow] cursor-pointer flex items-start gap-3 disabled:opacity-50 ${
                  visibility === 'PUBLIC'
                    ? 'bg-emerald-500/10 border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.12)]'
                    : 'bg-[#131020] border-white/[0.07] hover:border-white/20'
                }`}
              >
                <div
                  className={`p-2 rounded-lg shrink-0 ${
                    visibility === 'PUBLIC'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  <Globe className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>Public</span>
                    {visibility === 'PUBLIC' && (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">
                    Visible in Discovery. Developers can request to join.
                  </p>
                </div>
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setVisibility('PRIVATE')}
                className={`p-3.5 rounded-xl border text-left transition-[border-color,background-color,box-shadow] cursor-pointer flex items-start gap-3 disabled:opacity-50 ${
                  visibility === 'PRIVATE'
                    ? 'bg-purple-500/15 border-purple-500/60 shadow-[0_0_20px_rgba(168,85,247,0.18)]'
                    : 'bg-[#131020] border-white/[0.07] hover:border-white/20'
                }`}
              >
                <div
                  className={`p-2 rounded-lg shrink-0 ${
                    visibility === 'PRIVATE'
                      ? 'bg-purple-500/25 text-purple-300'
                      : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>Private</span>
                    {visibility === 'PRIVATE' && (
                      <Check className="w-3.5 h-3.5 text-purple-400" />
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">
                    Invite-only workspace hidden from Discovery.
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* 4. Tech Stack (max 20 items, 1 - 50 chars each) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-purple-400" />
                <span>Tech Stack</span>
              </label>
              <span className="text-[11px] text-zinc-400">
                {techStack.length}/{MAX_TAGS}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {PRESET_TECH_STACK.map((tag) => {
                const isSelected = techStack.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleToggleTag(tag)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer disabled:opacity-50 ${
                      isSelected
                        ? 'bg-purple-600/25 text-purple-200 border-purple-500/60 shadow-[0_0_10px_rgba(168,85,247,0.25)]'
                        : 'bg-[#131020] text-zinc-400 border-white/[0.07] hover:text-zinc-200'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}

              {techStack
                .filter((t) => !PRESET_TECH_STACK.includes(t))
                .map((custom) => (
                  <button
                    key={custom}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleToggleTag(custom)}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-indigo-600/25 text-indigo-200 border border-indigo-400/50 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>{custom}</span>
                    <X className="w-3 h-3" />
                  </button>
                ))}
            </div>

            <div className="flex items-center gap-2 max-w-xs">
              <input
                type="text"
                maxLength={50}
                disabled={isSubmitting || techStack.length >= MAX_TAGS}
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomTag();
                  }
                }}
                placeholder="Add custom tech (e.g. Prisma, AWS)..."
                className="flex-1 rounded-xl bg-[#131020] border border-white/[0.08] px-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/60 disabled:opacity-50"
              />
              <button
                type="button"
                disabled={isSubmitting || techStack.length >= MAX_TAGS}
                onClick={handleAddCustomTag}
                className="px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-purple-600 text-xs font-semibold text-white flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="pt-3 flex items-center justify-end gap-3 border-t border-white/[0.06]">
            <button
              type="button"
              onClick={handleAnimatedClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-xs font-medium bg-zinc-900 text-zinc-300 border border-white/10 hover:text-white hover:border-zinc-600 transition-colors cursor-pointer disabled:opacity-40"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-purple-500 via-purple-600 to-indigo-600 text-white shadow-[0_0_24px_rgba(168,85,247,0.6)] hover:brightness-110 flex items-center gap-2 transition-[filter,box-shadow] cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isEditMode ? (
                <Save className="w-4 h-4" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>
                {isSubmitting
                  ? isEditMode
                    ? 'Saving...'
                    : 'Creating...'
                  : isEditMode
                  ? 'Save Changes'
                  : 'Create Project'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProjectModal;