import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { useNavigate } from 'react-router-dom';
import { AuthShowcasePanel } from '../components/auth/AuthShowcasePanel';
import { SignUpForm } from '../components/auth/SignupForm';
import type { SignUpFormValues } from '../components/auth/SignupForm';
import { LoginForm } from '../components/auth/LoginForm';
import type { LoginFormValues } from '../components/auth/LoginForm';
import { VerifyEmailNotice } from '../components/auth/VerifyEmailNotice';
import DevPilotLoader from '../components/ui/DevPilotLoader';
import { useSignup } from '#/hooks/Auth/signup';
import { useLogin } from '#/hooks/Auth/login';
import queryClient from '#/Lib/QueryClient';
import { useResendVerification } from '#/hooks/Auth/reSendVerification';

type AuthMode = 'signup' | 'login' | 'verify';

interface PendingTransition {
  startHeight: number;
  direction: number;
}

const AuthPage: React.FC = () => {
  const [authMode, setAuthMode] = useState<AuthMode>('signup');
  const [pendingEmail, setPendingEmail] = useState<string>('');

  const navigate = useNavigate();
  const pageRef = useRef<HTMLDivElement>(null);
  const cardWrapperRef = useRef<HTMLDivElement>(null);
  const cardInnerRef = useRef<HTMLDivElement>(null);
  const formContentRef = useRef<HTMLDivElement>(null);
  const pillIndicatorRef = useRef<HTMLDivElement>(null);
  const auraGlowRef = useRef<HTMLDivElement>(null);
  const isTransitioningRef = useRef(false);
  const pendingTransitionRef = useRef<PendingTransition | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .from('.left-animate', { x: -30, opacity: 0, duration: 0.7, stagger: 0.12 })
        .from('.engine-preview-panel', { y: 25, scale: 0.96, opacity: 0, duration: 0.8 }, '-=0.4')
        .from('.partner-float-card', { x: 30, y: -10, opacity: 0, duration: 0.85, ease: 'back.out(1.2)' }, '-=0.5')
        .from('.auth-card-container', { y: 30, opacity: 0, duration: 0.8 }, '-=0.65');

      gsap.to('.purple-aura', {
        scale: 1.05,
        opacity: 0.85,
        duration: 3,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      gsap.to('.network-node-pulse', {
        scale: 1.1,
        duration: 2,
        repeat: -1,
        yoyo: true,
        stagger: 0.28,
        ease: 'sine.inOut',
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const handleModeSwitch = (targetMode: AuthMode) => {
    if (targetMode === authMode || isTransitioningRef.current) return;
    if (!cardWrapperRef.current || !formContentRef.current) {
      setAuthMode(targetMode);
      return;
    }

    isTransitioningRef.current = true;
    const direction = targetMode === 'login' ? 1 : -1;
    const startHeight = cardWrapperRef.current.offsetHeight;

    gsap.set(cardWrapperRef.current, { height: startHeight, overflow: 'hidden' });

    if (pillIndicatorRef.current && targetMode !== 'verify') {
      gsap.to(pillIndicatorRef.current, {
        xPercent: targetMode === 'signup' ? 0 : 100,
        duration: 0.75,
        ease: 'power3.inOut',
      });
    }

    if (auraGlowRef.current) {
      gsap.fromTo(
        auraGlowRef.current,
        { opacity: 0.75, scale: 1 },
        { opacity: 1, scale: 1.07, duration: 0.55, yoyo: true, repeat: 1, ease: 'sine.inOut' }
      );
    }

    gsap.to(formContentRef.current.querySelectorAll('.auth-stagger'), {
      opacity: 0,
      x: direction * -22,
      y: -8,
      filter: 'blur(5px)',
      duration: 0.42,
      stagger: 0.035,
      ease: 'power2.in',
      onComplete: () => {
        pendingTransitionRef.current = { startHeight, direction };
        setAuthMode(targetMode);
      },
    });
  };

  useLayoutEffect(() => {
    const transition = pendingTransitionRef.current;
    if (!transition || !cardWrapperRef.current || !cardInnerRef.current || !formContentRef.current) {
      return;
    }

    pendingTransitionRef.current = null;
    const { startHeight, direction } = transition;
    const endHeight = cardInnerRef.current.offsetHeight;

    const tl = gsap.timeline({
      onComplete: () => {
        if (cardWrapperRef.current) {
          gsap.set(cardWrapperRef.current, { height: 'auto', overflow: 'visible' });
        }
        isTransitioningRef.current = false;
      },
    });

    tl.fromTo(
      cardWrapperRef.current,
      { height: startHeight },
      { height: endHeight, duration: 0.75, ease: 'power3.inOut' },
      0
    ).fromTo(
      formContentRef.current.querySelectorAll('.auth-stagger'),
      { opacity: 0, x: direction * 26, y: 12, filter: 'blur(6px)' },
      {
        opacity: 1,
        x: 0,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.65,
        stagger: 0.075,
        ease: 'power3.out',
        clearProps: 'filter,transform',
      },
      0.18
    );
  }, [authMode]);

  const { mutate: signup, isPending: isSigningUp, error: signupError } = useSignup();
  const { mutate: login, isPending: isLogin, error: loginError } = useLogin();
  const {mutate: reSendVerification, isSuccess: isResendSuccess,isPending: isResending , error: resendError} = useResendVerification();

  const handleSignUpSubmit = (values: SignUpFormValues) => {
    signup(values, {
      onSuccess: () => {
        setPendingEmail(values.email);
        handleModeSwitch('verify');
      },
    });
  };
  
  const handleLoginSubmit = (values: LoginFormValues) => {
    login(values, {
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: ['current-user'] });
        navigate('/dashboard', { replace: true });
      },
    });
  };

  const handleResendVerification = () => {
    // Wire your resend verification hook here using `pendingEmail`
    const data = {email:pendingEmail}
    reSendVerification(data,{
      onSuccess: () => {
        handleModeSwitch('login');
      }
    })
    console.log('Resend verification to:', pendingEmail);
  };

  return (
    <div
      ref={pageRef}
      className="min-h-screen bg-[#050508] text-white font-sans selection:bg-purple-600 selection:text-white relative overflow-x-hidden flex flex-col justify-between"
    >
      {(isSigningUp || isLogin) && (
        <DevPilotLoader
          fullScreen
          message={isSigningUp ? 'Creating your workspace...' : 'Signing you in...'}
          subMessage={
            isSigningUp ? 'Sending verification email' : 'Verifying account credentials'
          }
        />
      )}

      <main className="max-w-7xl w-full mx-auto px-6 py-8 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center flex-1">
        <AuthShowcasePanel />

        <div className="lg:col-span-5 flex justify-center">
          <div className="auth-card-container relative w-full max-w-[410px]">
            <div
              ref={auraGlowRef}
              className="purple-aura absolute -inset-3 bg-gradient-to-b from-purple-600/30 via-purple-600/20 to-indigo-600/25 rounded-3xl blur-2xl opacity-80 pointer-events-none"
            />

            <div
              ref={cardWrapperRef}
              className="relative rounded-2xl bg-[#0c0a14] border border-purple-500/60 shadow-[0_0_40px_rgba(147,51,234,0.25)]"
            >
              <div ref={cardInnerRef} className="p-6 sm:p-8">
                {authMode !== 'verify' && (
                  <div className="relative grid grid-cols-2 p-1 rounded-full bg-[#151320] border border-white/5 mb-6">
                    <div className="absolute inset-1 pointer-events-none">
                      <div
                        ref={pillIndicatorRef}
                        className="w-1/2 h-full rounded-full bg-[#262235] shadow-[0_0_14px_rgba(168,85,247,0.25)] border border-purple-500/20"
                      />
                    </div>

                    {(['signup', 'login'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => handleModeSwitch(mode)}
                        className={`relative z-10 py-1.5 rounded-full text-xs font-semibold transition-colors duration-500 cursor-pointer ${
                          authMode === mode ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        {mode === 'signup' ? 'Sign Up' : 'Log In'}
                      </button>
                    ))}
                  </div>
                )}

                <div ref={formContentRef}>
                  {authMode === 'signup' && (
                    <SignUpForm
                      onSubmit={handleSignUpSubmit}
                      onSwitchToLogin={() => handleModeSwitch('login')}
                      isLoading={isSigningUp}
                      serverError={signupError?.response?.data?.message ?? null}
                    />
                  )}

                  {authMode === 'login' && (
                    <LoginForm
                      onSubmit={handleLoginSubmit}
                      onSwitchToSignUp={() => handleModeSwitch('signup')}
                      isLoading={isLogin}
                      errorMessage={loginError?.response?.data?.message ?? null}
                    />
                  )}

                  {authMode === 'verify' && (
                    <VerifyEmailNotice
                      email={pendingEmail}
                      onResendEmail={handleResendVerification}
                      onBackToLogin={() => handleModeSwitch('login')}
                      isResending={isResending}
                      resendSuccess={isResendSuccess}
                      resendError={resendError?.response?.data?.message ?? null}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AuthPage;