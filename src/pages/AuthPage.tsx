import React, { useState } from 'react';
import { Lock, Mail, Sparkles, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { validateEmail, validatePassword } from '../utils/validation';
import '../styles/haven.css';

const ROOM_VIDEO =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261118_005751_ccbea518-0364-45d9-8951-be0c8e36bd0a.mp4';
const ROOM_POSTER =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261118_005657_e8371ddf-b918-4539-b7c2-07cd5010e4e6.png&w=1920&q=85';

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
      {/* Full-screen Room Video Background */}
      <div className="fixed -inset-[3%] z-0 pointer-events-none">
        <video
          className="w-full h-full object-cover"
          src={ROOM_VIDEO}
          poster={ROOM_POSTER}
          autoPlay
          loop
          muted
          playsInline
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at center, rgba(20,18,14,0.22) 0%, rgba(20,18,14,0.52) 100%)',
          }}
        />
      </div>

      <div className="w-full max-w-md relative z-10 animate-page-in text-white">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2.5 mb-2">
            <span
              className="w-3.5 h-3.5 rounded-full"
              style={{ background: 'var(--haven-grad)' }}
            />
            <span className="text-3xl font-semibold tracking-tight text-white">
              Your 2027
            </span>
          </div>
          <p className="text-sm italic text-white/80">
            A little space to grow, one day at a time ♡
          </p>
        </div>

        <div className="haven-glass rounded-[32px] p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-semibold text-white">
              {mode === 'signin' ? 'Welcome back' : 'Create your space'}
            </h1>
            <span className="inline-flex items-center gap-1 text-xs px-3 py-1 rounded-full bg-white/15 text-white">
              <Sparkles className="w-3 h-3" style={{ color: 'var(--haven-m1)' }} />
              2027
            </span>
          </div>

          {!isFirebaseMode && (
            <div className="mb-5 p-3 rounded-2xl text-xs leading-relaxed bg-white/10 border border-white/18 text-white/90">
              <strong>Local Preview Mode:</strong> Firebase keys are not set in{' '}
              <code>.env</code> yet. Create an account below to test everything
              locally with per-user data isolation.
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-2xl text-xs bg-rose-500/25 border border-rose-300/40 text-white"
            >
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleGoogle()}
            disabled={submitting || !isFirebaseMode}
            className="w-full py-2.5 px-4 rounded-full border border-white/25 bg-white/12 hover:bg-white/20 text-sm font-semibold text-white flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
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
            <div className="h-px flex-1 bg-white/18" />
            <span className="text-xs text-white/60">or with email</span>
            <div className="h-px flex-1 bg-white/18" />
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-medium mb-1.5 text-white/75"
                >
                  Your Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/55" />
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
                className="block text-xs font-medium mb-1.5 text-white/75"
              >
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/55" />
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
                className="block text-xs font-medium mb-1.5 text-white/75"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/55" />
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

          <p className="mt-5 text-center text-xs text-white/70">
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
                  style={{ color: 'var(--haven-m2)' }}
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
                  style={{ color: 'var(--haven-m2)' }}
                >
                  Sign in
                </button>
              </>
            )}
          </p>
        </div>

        <p className="mt-4 text-center text-[11px] text-white/65">
          Your habits and journal entries are private to your account.
        </p>
      </div>
    </div>
  );
};
