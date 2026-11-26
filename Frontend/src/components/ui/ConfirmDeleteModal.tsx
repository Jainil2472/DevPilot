import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  X,
  AlertTriangle,
  Trash2,
  Loader2,
  AlertCircle,
} from 'lucide-react';

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  title?: string;
  description?: string;
  /** Name of the resource being deleted (e.g., project or task title) */
  itemName?: string;
  /** If true, user must type `itemName` exactly to enable the Delete button */
  requireNameMatch?: boolean;
  confirmLabel?: string;
  isLoading?: boolean;
  errorMessage?: string | null;
  onClose: () => void;
  onConfirm: () => void;
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  isOpen,
  title = 'Delete Resource',
  description = 'This action cannot be undone. All associated data will be permanently removed.',
  itemName = '',
  requireNameMatch = false,
  confirmLabel = 'Delete Permanently',
  isLoading = false,
  errorMessage = null,
  onClose,
  onConfirm,
}) => {
  const [typedName, setTypedName] = useState('');
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const modalBoxRef = useRef<HTMLDivElement | null>(null);

  const isConfirmDisabled =
    isLoading ||
    (requireNameMatch &&
      itemName.trim().length > 0 &&
      typedName.trim() !== itemName.trim());

  // Reset confirmation input whenever modal opens or closes
  useEffect(() => {
    if (!isOpen) {
      setTypedName('');
    }
  }, [isOpen]);

  // Entrance animation + scroll lock + Escape key handling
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
        { opacity: 0, y: 18, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.3,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLoading) {
        handleAnimatedClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
      ctx.revert();
    };
  }, [isOpen, isLoading]);

  const handleAnimatedClose = () => {
    if (isLoading) return;
    if (!overlayRef.current || !modalBoxRef.current) {
      onClose();
      return;
    }

    const tl = gsap.timeline({ onComplete: onClose });
    tl.to(modalBoxRef.current, {
      opacity: 0,
      y: 12,
      scale: 0.96,
      duration: 0.18,
      ease: 'power2.in',
    }).to(
      overlayRef.current,
      { opacity: 0, duration: 0.15, ease: 'power2.in' },
      '-=0.1'
    );
  };

  if (!isOpen) return null;

  return (
    <div
      ref={overlayRef}
      onClick={(e) => {
        if (e.target === overlayRef.current) handleAnimatedClose();
      }}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-title"
    >
      <div
        ref={modalBoxRef}
        className="relative w-full max-w-md rounded-2xl bg-[#0c0a14] border border-rose-500/40 shadow-[0_0_50px_rgba(244,63,94,0.2)] overflow-hidden"
      >
        {/* Top Rose Danger Accent Strip */}
        <div className="h-1 w-full bg-gradient-to-r from-rose-600 via-red-500 to-orange-500" />

        {/* Header */}
        <div className="px-6 pt-5 pb-4 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/40 flex items-center justify-center text-rose-400 shrink-0 shadow-[0_0_18px_rgba(244,63,94,0.25)]">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="confirm-delete-title"
                className="text-base font-bold text-white tracking-tight"
              >
                {title}
              </h2>
              {itemName && (
                <p className="text-xs font-mono text-rose-300 mt-0.5 break-all">
                  {itemName}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleAnimatedClose}
            disabled={isLoading}
            aria-label="Close confirmation modal"
            className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] text-zinc-400 hover:text-white transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 pb-6 space-y-4">
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
            {description}
          </p>

          {/* Optional Type-to-Confirm Input */}
          {requireNameMatch && itemName && (
            <div className="space-y-1.5">
              <label className="block text-xs text-zinc-300">
                Type{' '}
                <span className="font-mono font-semibold text-white bg-white/[0.06] px-1.5 py-0.5 rounded">
                  {itemName}
                </span>{' '}
                to confirm
              </label>
              <input
                type="text"
                autoFocus
                value={typedName}
                onChange={(e) => setTypedName(e.target.value)}
                disabled={isLoading}
                placeholder={itemName}
                className="w-full rounded-xl bg-[#131020] border border-white/[0.09] px-3.5 py-2 text-xs sm:text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-rose-500/70 transition-colors disabled:opacity-50"
              />
            </div>
          )}

          {/* API Error Banner */}
          {errorMessage && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/40 flex items-center gap-2 text-xs text-rose-300"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-white/[0.06]">
            <button
              type="button"
              onClick={handleAnimatedClose}
              disabled={isLoading}
              className="px-4 py-2 rounded-xl text-xs font-medium bg-zinc-900 text-zinc-300 border border-white/10 hover:text-white hover:border-zinc-600 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={isConfirmDisabled}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-rose-600 to-red-600 text-white shadow-[0_0_20px_rgba(244,63,94,0.45)] hover:brightness-110 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Trash2 className="w-4 h-4" />
              )}
              <span>{isLoading ? 'Deleting...' : confirmLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDeleteModal;