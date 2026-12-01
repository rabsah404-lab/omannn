import React, { useState } from 'react';
import {
  Lock,
  Mail,
  User,
  Globe,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isFirebaseConfigured } from '../lib/firebase';

const GoogleMark: React.FC = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.48 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.04 21.14 7.21 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.03 14.02c-.25-.73-.39-1.51-.39-2.32s.14-1.59.39-2.32V6.24H1.03C.37 7.55 0 9.04 0 11.7s.37 4.15 1.03 5.46l4-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.04 2.86 1.03 7.06l4 3.14c.98-2.94 3.73-5.45 6.97-5.45Z"
    />
  </svg>
);

export const LoginPage: React.FC = () => {
  const {
    loginWithGoogle,
    loginWithCredentials,
    sendCloudPasswordReset,
    navigate,
    showToast,
  } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const handleGoogleSignIn = async () => {
    setError(null);
    setGoogleLoading(true);
    const res = await loginWithGoogle();
    setGoogleLoading(false);
    if (!res.ok) {
      setError(res.error || 'Could not sign in with Google.');
    } else {
      navigate('/dashboard');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await loginWithCredentials(email, password);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Invalid credentials.');
    } else {
      navigate('/dashboard');
    }
  };

  const handleSendPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    if (!resetEmail.includes('@')) {
      setResetError('Please enter a valid email address.');
      return;
    }
    setResetLoading(true);
    const res = await sendCloudPasswordReset(resetEmail);
    setResetLoading(false);
    if (!res.ok) {
      setResetError(res.error || 'Unable to send reset email.');
      return;
    }
    setResetDone(true);
    showToast('Password reset link sent to your email', 'success');
  };

  return (
    <div className="min-h-screen bg-[#F9F7F2] py-12 sm:py-16 px-4 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-md bg-white border border-[#E2DBD0] rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="space-y-2 text-center">
          <p className="text-xs font-semibold text-[#0F766E] uppercase tracking-wider">
            {isFirebaseConfigured ? 'Cloud Sync Account' : 'Traveler Account'}
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#0B2538]">
            Sign In to Your Oman Trip
          </h1>
          <p className="text-xs text-[#4E5D6C] leading-relaxed">
            Your selected Oman regions, interests, and itineraries load automatically on every device.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-[#FEE2E2] text-[#9A3412] text-xs font-medium flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {isFirebaseConfigured && (
          <>
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={googleLoading || loading}
              className="w-full py-3.5 px-4 min-h-[48px] rounded-xl bg-white border-2 border-[#0B2538] text-[#0B2538] text-sm font-semibold hover:bg-[#F9F7F2] transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <GoogleMark />
              <span>
                {googleLoading
                  ? 'Connecting Google Account...'
                  : 'Continue with Google'}
              </span>
            </button>

            <div className="flex items-center gap-3 text-[11px] text-[#7A8999] uppercase tracking-wider">
              <div className="h-px flex-1 bg-[#E2DBD0]" />
              <span>Or use email</span>
              <div className="h-px flex-1 bg-[#E2DBD0]" />
            </div>
          </>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-[#0B2538] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#4E5D6C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-3.5 py-3 min-h-[46px] rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] text-sm focus:outline-none focus:border-[#0F766E]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-semibold text-[#0B2538]">Password</label>
              <button
                type="button"
                onClick={() => {
                  setResetOpen(true);
                  setResetDone(false);
                  setResetError(null);
                  setResetEmail(email);
                }}
                className="text-[#0F766E] font-medium hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#4E5D6C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-10 pr-3.5 py-3 min-h-[46px] rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] text-sm focus:outline-none focus:border-[#0F766E]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || googleLoading}
            className="w-full py-3.5 min-h-[48px] rounded-xl bg-[#0B2538] text-white text-sm font-semibold hover:bg-[#0F766E] transition-colors cursor-pointer"
          >
            {loading ? 'Signing in...' : 'Sign In with Email'}
          </button>
        </form>

        <div className="pt-3 border-t border-[#E2DBD0]">
          <p className="text-center text-xs text-[#4E5D6C]">
            New to OMAN — Beyond the Ordinary?{' '}
            <button
              type="button"
              onClick={() => navigate('/signup')}
              className="font-semibold text-[#0F766E] hover:underline cursor-pointer"
            >
              Create Free Account
            </button>
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] text-[11px] text-[#4E5D6C] space-y-1">
          <div className="font-semibold text-[#0B2538] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#0F766E]" />
            <span>
              {isFirebaseConfigured
                ? 'Private Cloud Storage Connected'
                : 'Local Per-Email Storage Active'}
            </span>
          </div>
          <p>
            {isFirebaseConfigured
              ? 'Your regions, interests, and itineraries are isolated to your personal account in Firestore.'
              : 'Your travel choices are saved locally per email until Firebase credentials are added in src/lib/firebase.ts.'}
          </p>
        </div>
      </div>

      {/* Password Reset Modal */}
      {resetOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0B2538]/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-modal-title"
        >
          <div className="w-full max-w-sm bg-white border border-[#E2DBD0] rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 text-[#0B2538]">
              <KeyRound className="w-5 h-5 text-[#0F766E]" />
              <h2
                id="reset-modal-title"
                className="font-display text-2xl font-semibold"
              >
                Reset Password
              </h2>
            </div>

            {resetError && (
              <div className="p-2.5 rounded-lg bg-[#FEE2E2] text-[#9A3412] text-xs">
                {resetError}
              </div>
            )}

            {resetDone ? (
              <div className="space-y-3 text-xs text-center py-3">
                <CheckCircle2 className="w-8 h-8 text-[#0F766E] mx-auto" />
                <p className="text-[#18222B]">
                  A password reset link has been emailed to {resetEmail}.
                </p>
                <button
                  type="button"
                  onClick={() => setResetOpen(false)}
                  className="w-full py-2.5 rounded-lg bg-[#0B2538] text-white font-semibold cursor-pointer hover:bg-[#0F766E]"
                >
                  Return to Sign In
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSendPasswordReset}
                className="space-y-3 text-xs"
              >
                <p className="text-[#4E5D6C]">
                  Enter your account email and we will send you a password reset link.
                </p>
                <div>
                  <label className="block font-semibold text-[#0B2538] mb-1">
                    Account Email
                  </label>
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#E2DBD0]"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setResetOpen(false)}
                    className="px-3 py-2 rounded-lg bg-[#F1ECE1] text-[#4E5D6C] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="px-4 py-2 rounded-lg bg-[#0B2538] text-white font-semibold cursor-pointer hover:bg-[#0F766E]"
                  >
                    {resetLoading ? 'Sending...' : 'Send Reset Link'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export const SignupPage: React.FC = () => {
  const { loginWithGoogle, signupWithCredentials, navigate } = useApp();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [homeCountry, setHomeCountry] = useState('Sultanate of Oman');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogleSignUp = async () => {
    setError(null);
    setGoogleLoading(true);
    const res = await loginWithGoogle();
    setGoogleLoading(false);
    if (!res.ok) {
      setError(res.error || 'Could not sign up with Google.');
    } else {
      navigate('/dashboard');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password must contain both letters and numbers.');
      return;
    }
    setLoading(true);
    const res = await signupWithCredentials(
      fullName,
      email,
      password,
      homeCountry
    );
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Could not create account.');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-[#F9F7F2] py-12 sm:py-16 px-4 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-md bg-white border border-[#E2DBD0] rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="space-y-2 text-center">
          <p className="text-xs font-semibold text-[#0F766E] uppercase tracking-wider">
            Start Fresh — Zero Sample Clutter
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#0B2538]">
            Create Your Oman Account
          </h1>
          <p className="text-xs text-[#4E5D6C] leading-relaxed">
            Save your chosen regions, travel interests, and personalized itineraries permanently to your account.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-[#FEE2E2] text-[#9A3412] text-xs font-medium flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {isFirebaseConfigured && (
          <>
            <button
              type="button"
              onClick={handleGoogleSignUp}
              disabled={googleLoading || loading}
              className="w-full py-3.5 px-4 min-h-[48px] rounded-xl bg-white border-2 border-[#0B2538] text-[#0B2538] text-sm font-semibold hover:bg-[#F9F7F2] transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <GoogleMark />
              <span>
                {googleLoading
                  ? 'Connecting Google Account...'
                  : 'Continue with Google'}
              </span>
            </button>

            <div className="flex items-center gap-3 text-[11px] text-[#7A8999] uppercase tracking-wider">
              <div className="h-px flex-1 bg-[#E2DBD0]" />
              <span>Or create with email</span>
              <div className="h-px flex-1 bg-[#E2DBD0]" />
            </div>
          </>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-[#0B2538] mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#4E5D6C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aisha Al Harthy"
                className="w-full pl-10 pr-3.5 py-3 min-h-[46px] rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] text-sm focus:outline-none focus:border-[#0F766E]"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#0B2538] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#4E5D6C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-3.5 py-3 min-h-[46px] rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] text-sm focus:outline-none focus:border-[#0F766E]"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#0B2538] mb-1.5">
              Home Country
            </label>
            <div className="relative">
              <Globe className="w-4 h-4 text-[#4E5D6C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={homeCountry}
                onChange={(e) => setHomeCountry(e.target.value)}
                className="w-full pl-10 pr-3.5 py-3 min-h-[46px] rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] text-sm focus:outline-none focus:border-[#0F766E]"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#0B2538] mb-1.5">
              Password (minimum 8 characters, letters & numbers)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#4E5D6C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full pl-10 pr-3.5 py-3 min-h-[46px] rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] text-sm focus:outline-none focus:border-[#0F766E]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || googleLoading}
            className="w-full py-3.5 min-h-[48px] rounded-xl bg-[#0B2538] text-white text-sm font-semibold hover:bg-[#0F766E] transition-colors cursor-pointer"
          >
            {loading ? 'Creating account...' : 'Create Free Account'}
          </button>
        </form>

        <p className="text-center text-xs text-[#4E5D6C] pt-2 border-t border-[#E2DBD0]">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="font-semibold text-[#0F766E] hover:underline cursor-pointer"
          >
            Sign In
          </button>
        </p>
      </div>
    </div>
  );
};
