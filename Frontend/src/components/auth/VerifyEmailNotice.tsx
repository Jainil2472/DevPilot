import React, { useState, useEffect, useRef } from 'react';
import {
  Mail,
  Clock,
  RefreshCw,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

interface VerifyEmailNoticeProps {
  email: string;
  onResendEmail: () => void;
  onBackToLogin: () => void;
  isResending?: boolean;
  resendSuccess?: boolean;
  resendError?: string | null;
}

export const VerifyEmailNotice: React.FC<VerifyEmailNoticeProps> = ({
  email,
  onResendEmail,
  onBackToLogin,
  isResending = false,
  resendSuccess = false,
  resendError = null,
}) => {
  const [cooldown, setCooldown] = useState<number>(0);
  const prevResendSuccessRef = useRef<boolean>(false);

  // Countdown tick every second while cooldown > 0
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  // Start 60s cooldown only when a resend request succeeds
  useEffect(() => {
    if (resendSuccess && !prevResendSuccessRef.current) {
      setCooldown(60);
    }
    prevResendSuccessRef.current = resendSuccess;
  }, [resendSuccess]);

  const handleResendClick = () => {
    if (cooldown > 0 || isResending) return;
    onResendEmail();
  };

  return (
    <div className="text-center space-y-5 py-2">
      <div className="auth-stagger w-14 h-14 rounded-2xl bg-purple-600/20 border border-purple-400/50 shadow-[0_0_24px_rgba(168,85,247,0.45)] flex items-center justify-center text-purple-200 mx-auto">
        <Mail className="w-6 h-6" />
      </div>

      <div className="auth-stagger">
        <h2 className="text-2xl font-bold text-white tracking-tight">
          Verify Your Email First
        </h2>
        <p className="text-xs sm:text-sm text-zinc-400 mt-2 leading-relaxed">
          We sent a verification link to{' '}
          <span className="text-purple-300 font-semibold break-all">
            {email || 'your email address'}
          </span>
          . Please click the link in your inbox before logging in.
        </p>
      </div>

      <div className="auth-stagger p-3 rounded-xl bg-[#12101b] border border-purple-500/30 flex items-center justify-center gap-2 text-xs text-zinc-300">
        <Clock className="w-4 h-4 text-purple-400 shrink-0" />
        <span>Verification link expires in 1 hour.</span>
      </div>

      {/* Error Message Banner */}
      {resendError && (
        <div
          role="alert"
          className="auth-stagger px-3.5 py-2.5 rounded-lg bg-rose-500/10 border border-rose-500/40 flex items-center justify-center gap-2 text-xs text-rose-300"
        >
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{resendError}</span>
        </div>
      )}

      {/* Success Message Banner */}
      {resendSuccess && !resendError && (
        <div className="auth-stagger px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/35 flex items-center justify-center gap-2 text-xs text-emerald-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>A fresh verification link has been sent!</span>
        </div>
      )}

      <div className="auth-stagger space-y-2.5 pt-1">
        <button
          type="button"
          onClick={handleResendClick}
          disabled={cooldown > 0 || isResending}
          className="w-full py-2.5 rounded-full bg-gradient-to-r from-[#9353d3] via-[#a855f7] to-[#7e22ce] text-white font-semibold text-xs sm:text-sm shadow-[0_0_24px_rgba(168,85,247,0.55)] hover:brightness-110 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <RefreshCw
            className={`w-4 h-4 ${isResending ? 'animate-spin' : ''}`}
          />
          <span>
            {isResending
              ? 'Sending...'
              : cooldown > 0
              ? `Resend available in ${cooldown}s`
              : 'Resend Verification Email'}
          </span>
        </button>

        <button
          type="button"
          onClick={onBackToLogin}
          className="w-full py-2 rounded-full text-xs font-medium text-zinc-400 hover:text-white inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Log In</span>
        </button>
      </div>
    </div>
  );
};