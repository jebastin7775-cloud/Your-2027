import React, { useState } from 'react';
import { Lock, Mail, Sparkles, User } from 'lucide-react';
import { BotanicalAccents } from '../components/BotanicalAccents';
import { Logo } from '../components/Logo';
import { useAuth } from '../contexts/AuthContext';
import { validateEmail, validatePassword } from '../utils/validation';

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
    <div className="soft-gradient-bg min-h-screen flex items-center justify-center p-4 relative">
      <BotanicalAccents />
      <div className="w-full max-w-md relative z-10 animate-page-in">
        <div className="text-center mb-7">
          <div className="inline-flex justify-center mb-3">
            <Logo size={46} showWordmark />
          </div>
          <p
            className="text-sm italic"
            style={{ color: 'var(--text-muted)' }}
          >
            A little space to grow, one day at a time ♡
          </p>
        </div>

        <div className="planner-card p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <h1
              className="font-display text-2xl font-semibold"
              style={{ color: 'var(--text-plum)' }}
            >
              {mode === 'signin' ? 'Welcome back' : 'Create your space'}
            </h1>
            <span
              className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full"
              style={{
                backgroundColor: 'var(--bg-lavender)',
                color: 'var(--text-plum)',
              }}
            >
              <Sparkles className="w-3 h-3" />
              2027
            </span>
          </div>

          {!isFirebaseMode && (
            <div
              className="mb-5 p-3 rounded-xl text-xs leading-relaxed"
              style={{
                backgroundColor: 'var(--bg-blush)',
                color: 'var(--text-plum)',
                border: '1px solid var(--border-delicate)',
              }}
            >
              <strong>Local Preview Mode:</strong> Firebase keys are not set in{' '}
              <code>.env</code> yet. Create an account below to test everything
              locally with per-user data isolation.
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-xl text-xs"
              style={{
                backgroundColor: 'var(--bg-blush)',
                border: '1px solid var(--accent-secondary)',
                color: 'var(--text-plum)',
              }}
            >
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleGoogle()}
            disabled={submitting || !isFirebaseMode}
            className="w-full py-2.5 px-4 rounded-xl border text-sm font-medium flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-delicate)',
              color: 'var(--text-plum)',
            }}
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
            <div
              className="h-px flex-1"
              style={{ backgroundColor: 'var(--border-delicate)' }}
            />
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              or with email
            </span>
            <div
              className="h-px flex-1"
              style={{ backgroundColor: 'var(--border-delicate)' }}
            />
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-medium mb-1.5"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Your Name
                </label>
                <div className="relative">
                  <User
                    className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--text-muted)' }}
                  />
                  <input
                    id="auth-name"
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="How should we greet you?"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-sm outline-none focus:ring-2"
                    style={{
                      backgroundColor: 'var(--bg-cream)',
                      borderColor: 'var(--border-delicate)',
                      color: 'var(--text-plum)',
                    }}
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium mb-1.5"
                style={{ color: 'var(--text-muted)' }}
              >
                Email
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--text-muted)' }}
                />
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-sm outline-none focus:ring-2"
                  style={{
                    backgroundColor: 'var(--bg-cream)',
                    borderColor: 'var(--border-delicate)',
                    color: 'var(--text-plum)',
                  }}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium mb-1.5"
                style={{ color: 'var(--text-muted)' }}
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--text-muted)' }}
                />
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-sm outline-none focus:ring-2"
                  style={{
                    backgroundColor: 'var(--bg-cream)',
                    borderColor: 'var(--border-delicate)',
                    color: 'var(--text-plum)',
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white transition-all cursor-pointer disabled:opacity-60"
              style={{
                background:
                  'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
              }}
            >
              {submitting
                ? 'Please wait...'
                : mode === 'signin'
                  ? 'Sign In'
                  : 'Create Account'}
            </button>
          </form>

          <p
            className="mt-5 text-center text-xs"
            style={{ color: 'var(--text-muted)' }}
          >
            {mode === 'signin' ? (
              <>
                New to Your 2027?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError(null);
                  }}
                  className="font-semibold underline cursor-pointer"
                  style={{ color: 'var(--accent-primary)' }}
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
                  className="font-semibold underline cursor-pointer"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  Sign in
                </button>
              </>
            )}
          </p>
        </div>

        <p
          className="mt-5 text-center text-[11px]"
          style={{ color: 'var(--text-muted)' }}
        >
          Your habits and journal entries are private to your account.
        </p>
      </div>
    </div>
  );
};
