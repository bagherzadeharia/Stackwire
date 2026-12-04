import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound, Loader2, Mail, Send } from 'lucide-react';
import { api } from '../services/apiClient';

type ResetTokenValidation = {
  token: string | null;
  status: 'idle' | 'pending' | 'valid' | 'invalid';
  message?: string;
};

interface ForgotPasswordPageProps {
  resetToken?: string | null;
  onNavigateToLogin: () => void;
}

export const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({
  resetToken,
  onNavigateToLogin,
}) => {
  const [email, setEmail] = useState('');
  const [sentToEmail, setSentToEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [confirmMessage, setConfirmMessage] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetTokenValidation, setResetTokenValidation] = useState<ResetTokenValidation>(() => ({
    token: resetToken ?? null,
    status: resetToken ? 'pending' : 'idle',
  }));

  const isConfirmMode = Boolean(resetToken);
  const tokenValidationMatches = resetTokenValidation.token === resetToken;
  const isResetTokenValid =
    isConfirmMode && tokenValidationMatches && resetTokenValidation.status === 'valid';
  const isValidatingResetToken =
    isConfirmMode &&
    (!tokenValidationMatches || resetTokenValidation.status === 'pending');

  useEffect(() => {
    setIsSubmitted(false);
    setError(null);
    setConfirmMessage(null);
    setNewPassword('');
    setConfirmPassword('');

    if (!resetToken || !resetToken.trim()) {
      setResetTokenValidation({ token: resetToken ?? null, status: 'idle' });
      return;
    }

    let cancelled = false;
    setResetTokenValidation({ token: resetToken, status: 'pending' });

    api
      .validatePasswordResetToken(resetToken)
      .then(() => {
        if (!cancelled) {
          setResetTokenValidation({ token: resetToken, status: 'valid' });
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setResetTokenValidation({
            token: resetToken,
            status: 'invalid',
            message:
              err instanceof Error
                ? err.message
                : 'Unable to verify this password reset link.',
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [resetToken]);

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.requestPasswordReset(trimmedEmail);
      setSentToEmail(trimmedEmail);
      setConfirmMessage(res.message);
      setIsSubmitted(true);
    } catch (err: any) {
      setError(err?.message || 'Unable to process your password reset request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!resetToken) {
      setError('Password reset token is missing.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.confirmPasswordReset(resetToken, newPassword, confirmPassword);
      setConfirmMessage(res.message);
      setIsSubmitted(true);
    } catch (err: any) {
      setError(err?.message || 'Unable to reset your password. The link may have expired.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isConfirmMode && !isResetTokenValid) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center px-4 sm:px-6 py-8">
        <div className="w-full max-w-md p-6 sm:p-8 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs space-y-6">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              {isValidatingResetToken ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
              )}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              {isValidatingResetToken ? 'Checking reset link...' : 'Invalid reset link'}
            </h1>
            <p
              role={isValidatingResetToken ? 'status' : 'alert'}
              className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed"
            >
              {isValidatingResetToken
                ? 'Please wait while we verify your link.'
                : resetTokenValidation.message ||
                  'This password reset link is invalid or expired. Please request a new one.'}
            </p>
          </div>

          {!isValidatingResetToken && (
            <button
              type="button"
              onClick={onNavigateToLogin}
              className="w-full py-2.5 px-4 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center px-4 sm:px-6 py-8">
      <div className="w-full max-w-md p-6 sm:p-8 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs space-y-6">
        {!isSubmitted ? (
          isConfirmMode ? (
            <>
              {/* Confirm Reset Header */}
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <KeyRound className="w-5 h-5" />
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 balance-text">
                  Set a new password
                </h1>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  Choose a strong new password for your Stackwire account.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-600 dark:text-red-400"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleConfirmSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="reset-new-password"
                    className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5"
                  >
                    New Password
                  </label>
                  <input
                    id="reset-new-password"
                    type="password"
                    required
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reset-confirm-password"
                    className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5"
                  >
                    Confirm New Password
                  </label>
                  <input
                    id="reset-confirm-password"
                    type="password"
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your new password"
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'Updating Password...' : 'Reset Password'}</span>
                </button>
              </form>

              <div className="pt-4 border-t border-zinc-200/80 dark:border-zinc-800/80 text-center">
                <button
                  type="button"
                  onClick={onNavigateToLogin}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Sign In</span>
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Request Form Header */}
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <Mail className="w-5 h-5" />
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 balance-text">
                  Reset your password
                </h1>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  Enter the email address associated with your account and we will send you a link to reset your password.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-600 dark:text-red-400"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleRequestSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="forgot-password-email"
                    className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="forgot-password-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'Sending Reset Link...' : 'Send Reset Link'}</span>
                </button>
              </form>

              <div className="pt-4 border-t border-zinc-200/80 dark:border-zinc-800/80 text-center">
                <button
                  type="button"
                  onClick={onNavigateToLogin}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Sign In</span>
                </button>
              </div>
            </>
          )
        ) : (
          <>
            {/* Confirmation State */}
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-900 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 balance-text">
                {isConfirmMode ? 'Password updated' : 'Check your email'}
              </h1>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {isConfirmMode ? (
                  confirmMessage ||
                  'Your password has been reset. You can now sign in with your new password.'
                ) : (
                  <>
                    We&apos;ve sent a password reset link to{' '}
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {sentToEmail}
                    </span>
                    . Follow the link in that email to choose a new password.
                  </>
                )}
              </p>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={onNavigateToLogin}
                className="w-full py-2.5 px-4 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Sign In</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
