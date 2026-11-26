import React, { useState, useEffect } from 'react';
import {
  Info,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useCheckUsername } from '#/hooks/Auth/useCheckUsername';

export interface SignUpFormValues {
  username: string;
  email: string;
  password: string;
}

interface SignUpFormProps {
  onSubmit: (values: SignUpFormValues) => void;
  onSwitchToLogin: () => void;
  isLoading?: boolean;
  serverError?: string | null;
}

const INPUT_CLASS =
  'w-full rounded-lg bg-[#12101b] border border-zinc-800 px-3.5 py-2.5 text-xs sm:text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-purple-500/70 transition-all';

export const SignUpForm: React.FC<SignUpFormProps> = ({
  onSubmit,
  onSwitchToLogin,
  isLoading = false,
  serverError = null,
}) => {
  const [username, setUsername] = useState('');
  const [debouncedUsername, setDebouncedUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const normalizedUsername = username.trim().replace(/^@/, '');

  // Debounce username input by 400ms to avoid spamming the backend while typing
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedUsername(normalizedUsername);
    }, 400);

    return () => window.clearTimeout(timer);
  }, [normalizedUsername]);

  const {
    data: usernameCheckData,
    isFetching: isCheckingUsername,
    error: usernameCheckError,
  } = useCheckUsername(debouncedUsername);

  const hasTypedEnough = normalizedUsername.length >= 2;
  const isWaitingForDebounce =
    hasTypedEnough && normalizedUsername !== debouncedUsername;

  // Map backend response safely (adjust `available` if your API uses `isAvailable` or `exists`)
  const responsePayload = usernameCheckData?.data as
    | { available?: boolean; exists?: boolean }
    | undefined;

  const isUsernameTaken =
    hasTypedEnough &&
    !isWaitingForDebounce &&
    !isCheckingUsername &&
    (responsePayload?.available === false ||
      responsePayload?.exists === true ||
      usernameCheckError?.response?.status === 409);

  const isUsernameAvailable =
    hasTypedEnough &&
    !isWaitingForDebounce &&
    !isCheckingUsername &&
    !usernameCheckError &&
    !isUsernameTaken &&
    Boolean(usernameCheckData?.success);

  const passwordsMismatch =
    confirmPassword.length > 0 && password !== confirmPassword;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!normalizedUsername || !email.trim() || !password) {
      setValidationError('Please fill in all required fields.');
      return;
    }

    if (isUsernameTaken) {
      setValidationError('That username is already taken. Choose another one.');
      return;
    }

    if (password !== confirmPassword) {
      setValidationError('Passwords do not match. Please re-enter.');
      return;
    }

    setValidationError(null);
    onSubmit({
      username: normalizedUsername,
      email: email.trim(),
      password,
    });
  };

  const displayError = validationError || serverError;

  return (
    <div>
      <div className="auth-stagger">
        <h2 className="text-2xl sm:text-[26px] font-bold text-white tracking-tight">
          Create Account
        </h2>
        <p className="text-xs sm:text-sm text-zinc-400 mt-1 mb-6">
          Join the Developer Collaboration Engine.
        </p>
      </div>

      {displayError && (
        <div className="auth-stagger mb-4 px-3.5 py-2.5 rounded-lg bg-rose-500/10 border border-rose-500/40 flex items-center gap-2 text-xs text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{displayError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 text-left">
        {/* Username with Live Availability Check */}
        <div className="auth-stagger">
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-medium text-zinc-200">
              Username
              <span className="block text-[11px] font-normal text-zinc-500">
                Must be unique
              </span>
            </label>

            {/* Status Indicator Badge */}
            {isWaitingForDebounce || isCheckingUsername ? (
              <span className="inline-flex items-center gap-1 text-[11px] text-purple-300">
                <Loader2 className="w-3 h-3 animate-spin" />
                Checking...
              </span>
            ) : isUsernameAvailable ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400">
                <CheckCircle2 className="w-3 h-3" />
                Available
              </span>
            ) : isUsernameTaken ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-400">
                <XCircle className="w-3 h-3" />
                Taken
              </span>
            ) : null}
          </div>

          <div className="relative">
            <input
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="@username"
              disabled={isLoading}
              className={`w-full rounded-lg bg-[#12101b] border px-3.5 py-2.5 pr-28 text-xs sm:text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none transition-all disabled:opacity-60 ${
                isUsernameTaken
                  ? 'border-rose-500/70 focus:border-rose-400'
                  : isUsernameAvailable
                  ? 'border-emerald-500/60 focus:border-emerald-400'
                  : 'border-purple-500/70 focus:border-purple-400 focus:shadow-[0_0_12px_rgba(168,85,247,0.35)]'
              }`}
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[11px] text-zinc-400 pointer-events-none">
              <Info className="w-3.5 h-3.5" />
              <span>Must be unique</span>
            </div>
          </div>

          {isUsernameTaken && (
            <p className="text-[11px] text-rose-400 mt-1">
              @{normalizedUsername} is already taken.
            </p>
          )}
        </div>

        {/* Email */}
        <div className="auth-stagger">
          <label className="block text-xs font-medium text-zinc-200 mb-1.5">
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="email@example.com"
            disabled={isLoading}
            className={`${INPUT_CLASS} disabled:opacity-60`}
          />
        </div>

        {/* Password */}
        <div className="auth-stagger">
          <label className="block text-xs font-medium text-zinc-200 mb-1.5">
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="Create a strong password"
              disabled={isLoading}
              className={`${INPUT_CLASS} pr-10 disabled:opacity-60`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Confirm Password */}
        <div className="auth-stagger">
          <label className="block text-xs font-medium text-zinc-200 mb-1.5">
            Re-enter Password
          </label>
          <div className="relative">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="Confirm your password"
              disabled={isLoading}
              className={`w-full rounded-lg px-3.5 py-2.5 pr-10 text-xs sm:text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none transition-all disabled:opacity-60 ${
                passwordsMismatch
                  ? 'bg-[#25131a] border border-rose-500/60 focus:border-rose-400'
                  : 'bg-[#12101b] border border-zinc-800 focus:border-purple-500/70'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
            >
              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {passwordsMismatch && (
            <p className="text-[11px] text-rose-400 mt-1">
              Passwords do not match.
            </p>
          )}
        </div>

        {/* Verification Info Note */}
        <div className="auth-stagger flex items-start gap-2 pt-1 text-[11px] text-zinc-400 leading-relaxed">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>
            A verification link will be sent to your email.
            <br />
            Expires in 1 hour.
          </span>
        </div>

        {/* Submit Button */}
        <div className="auth-stagger pt-2">
          <button
            type="submit"
            disabled={isLoading || passwordsMismatch || isUsernameTaken}
            className="w-full py-2.5 rounded-full bg-gradient-to-r from-[#9353d3] via-[#a855f7] to-[#7e22ce] text-white font-semibold text-xs sm:text-sm shadow-[0_0_28px_rgba(168,85,247,0.65)] hover:shadow-[0_0_35px_rgba(168,85,247,0.9)] hover:brightness-110 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{isLoading ? 'Creating Account...' : 'Sign Up'}</span>
          </button>
        </div>

        <p className="auth-stagger text-center text-xs text-zinc-400 pt-2">
          Already have an account?{' '}
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="text-purple-400 hover:text-purple-300 underline underline-offset-4 font-medium cursor-pointer"
          >
            Log in
          </button>
        </p>
      </form>
    </div>
  );
};