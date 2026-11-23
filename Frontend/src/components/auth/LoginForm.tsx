import React, { useState } from 'react';
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';

export interface LoginFormValues {
  email: string;
  password: string;
}

interface LoginFormProps {
  onSubmit: (values: LoginFormValues) => void;
  onSwitchToSignUp: () => void;
  isLoading?: boolean;
  errorMessage?: string | null;
}

const INPUT_CLASS =
  'w-full rounded-lg bg-[#12101b] border border-zinc-800 px-3.5 py-2.5 text-xs sm:text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-purple-500/70 transition-all';

export const LoginForm: React.FC<LoginFormProps> = ({
  onSubmit,
  onSwitchToSignUp,
  isLoading = false,
  errorMessage = null,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit({ email: email.trim(), password });
  };

  return (
    <div>
      <div className="auth-stagger">
        <h2 className="text-2xl sm:text-[26px] font-bold text-white tracking-tight mt-2">
          Log In
        </h2>
        <p className="text-xs sm:text-sm text-zinc-400 mt-1.5 mb-7 leading-relaxed">
          Welcome back. Redirecting to Homepage
          <br />
          upon successful authentication.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 text-left">
        <div className="auth-stagger">
          <label className="block text-xs font-medium text-zinc-200 mb-1.5">
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="developer@devpilot.com"
            disabled={isLoading}
            className={`${INPUT_CLASS} disabled:opacity-60`}
          />
        </div>

        <div className="auth-stagger">
          <label className="block text-xs font-medium text-zinc-200 mb-1.5">
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              disabled={isLoading}
              className={`w-full rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-zinc-200 placeholder-zinc-500 transition-all focus:outline-none disabled:opacity-60 ${
                errorMessage
                  ? 'pr-16 bg-[#25131a] border border-rose-500/60 focus:border-rose-400'
                  : 'pr-10 bg-[#12101b] border border-zinc-800 focus:border-purple-500/70'
              }`}
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
              {errorMessage && (
                <AlertCircle className="w-4 h-4 text-rose-400/90 pointer-events-none" />
              )}
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {errorMessage && (
            <p className="text-[11px] text-rose-400/90 mt-1.5">{errorMessage}</p>
          )}
        </div>

        <div className="auth-stagger pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 rounded-full bg-[#150f24] border border-purple-500/80 text-purple-200 font-semibold text-xs sm:text-sm shadow-[0_0_24px_rgba(168,85,247,0.4)] hover:shadow-[0_0_32px_rgba(168,85,247,0.75)] hover:bg-purple-950/50 hover:text-white transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{isLoading ? 'Logging In...' : 'Log In'}</span>
          </button>
        </div>

        <p className="auth-stagger text-center text-xs text-zinc-400 pt-2">
          Don&apos;t have an account?{' '}
          <button
            type="button"
            onClick={onSwitchToSignUp}
            className="text-purple-400 hover:text-purple-300 font-medium cursor-pointer"
          >
            Sign Up
          </button>{' '}
          &amp;{' '}
          <a href="/forgot-password" className="text-purple-400 hover:text-purple-300 font-medium">
            Forgot Password?
          </a>
        </p>
      </form>
    </div>
  );
};