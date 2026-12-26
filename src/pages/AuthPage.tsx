import React, { useState } from 'react';
import { Lock, Mail, Sparkles, User } from 'lucide-react';
import { Logo } from '../components/Logo';
import { MorningBackdrop } from '../components/MorningBackdrop';
import { useAuth } from '../contexts/AuthContext';
import { validateEmail, validatePassword } from '../utils/validation';
import '../styles/haven.css';

export const AuthPage: React.FC = () => {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail, isFirebaseMode } =
    useAuth();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'signup' && !displayName.trim()) {
      setError('Please enter your name so we can welcome you.');
      return;
    }
    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }
    const passErr = validatePassword(password);
    if (passErr) {
      setError(passErr);
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signup') {
        await signUpWithEmail(displayName, email, password);
      } else {
        await signInWithEmail(email, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="haven-shell fixed inset-0 overflow-y-auto flex items-center justify-center p-4">
      <MorningBackdrop />

      <div className="w-full max-w-md relative z-10 animate-page-in text-[#3d2b2e]">
        <div className="text-center mb-6">
          <div className="inline-flex justify-center mb-2">
            <Logo size={42} showWordmark />
          </div>
          <p className="text-sm italic text-[#7c6367]">
            A little space to grow, one day at a time ♡
          </p>
        </div>

        <div className="haven-glass rounded-[32px] p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="font-display text-3xl font-semibold text-[#3d2b2e]">
              {mode === 'signin' ? 'Welcome back' : 'Create your space'}
            </h1>
            <span className="inline-flex items-center gap-1 text-xs px-3 py-1 rounded-full bg-[#f6e6e8] text-[#3d2b2e] border border-[#c88d94]/30">
              <Sparkles className="w-3 h-3 text-[#b5727b]" />
              2027
            </span>
          </div>

          {!isFirebaseMode && (
            <div className="mb-5 p-3 rounded-2xl text-xs leading-relaxed bg-[#fdf9f4]/85 border border-[#c88d94]/30 text-[#3d2b2e]">
              <strong>Local Preview Mode:</strong> Firebase keys are not set in{' '}
              <code>.env</code> yet. Create an account below to test everything
              locally with per-user data isolation.
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-2xl text-xs bg-[#f8e4e6] border border-[#d4969e] text-[#3d2b2e]"
            >
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleGoogle()}
            disabled={submitting || !isFirebaseMode}
            className="w-full py-2.5 px-4 rounded-full border border-[#c88d94]/35 bg-white/85 hover:bg-white text-sm font-semibold text-[#3d2b2e] flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12Z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#c88d94]/25" />
            <span className="text-xs text-[#7c6367]">or with email</span>
            <div className="h-px flex-1 bg-[#c88d94]/25" />
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-medium mb-1.5 text-[#7c6367]"
                >
                  Your Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7c6367]" />
                  <input
                    id="auth-name"
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="How should we greet you?"
                    className="haven-input w-full pl-10 pr-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium mb-1.5 text-[#7c6367]"
              >
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7c6367]" />
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="haven-input w-full pl-10 pr-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium mb-1.5 text-[#7c6367]"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7c6367]" />
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="haven-input w-full pl-10 pr-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="haven-btn-mint w-full py-2.5 px-4 rounded-full text-sm cursor-pointer disabled:opacity-60"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'signin'
                  ? 'Sign In'
                  : 'Create Account'}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[#7c6367]">
            {mode === 'signin' ? (
              <>
                New to Your 2027?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError(null);
                  }}
                  className="font-semibold underline cursor-pointer text-[#b5727b]"
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setError(null);
                  }}
                  className="font-semibold underline cursor-pointer text-[#b5727b]"
                >
                  Sign in
                </button>
              </>
            )}
          </p>
        </div>

        <p className="mt-4 text-center text-[11px] text-[#6c5458]">
          Your habits and journal entries are private to your account.
        </p>
      </div>
    </div>
  );
};
