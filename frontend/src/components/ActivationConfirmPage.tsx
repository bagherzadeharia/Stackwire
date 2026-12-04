import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { api } from '../services/apiClient';

interface ActivationConfirmPageProps {
  token: string | null;
  onNavigateToLogin: () => void;
  onNavigateToHome: () => void;
}

export const ActivationConfirmPage: React.FC<ActivationConfirmPageProps> = ({
  token,
  onNavigateToLogin,
  onNavigateToHome,
}) => {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState<string>('Verifying your activation link...');
  const [redirectSeconds, setRedirectSeconds] = useState(5);
  const onNavigateToHomeRef = useRef(onNavigateToHome);

  useEffect(() => {
    onNavigateToHomeRef.current = onNavigateToHome;
  }, [onNavigateToHome]);

  useEffect(() => {
    let cancelled = false;

    if (!token || !token.trim()) {
      setStatus('error');
      setMessage('Activation token is missing or invalid.');
      return;
    }

    setStatus('loading');
    setMessage('Verifying your activation link...');

    api
      .confirmAccountActivation(token)
      .then((res) => {
        if (cancelled) return;
        setStatus('success');
        setMessage(res.message);
      })
      .catch((err: any) => {
        if (cancelled) return;
        setStatus('error');
        setMessage(err?.message || 'Unable to activate your account. The link may have expired.');
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  useEffect(() => {
    if (status !== 'success') return;

    let secondsRemaining = 5;
    setRedirectSeconds(secondsRemaining);
    const interval = window.setInterval(() => {
      secondsRemaining -= 1;
      setRedirectSeconds(secondsRemaining);
      if (secondsRemaining <= 0) {
        window.clearInterval(interval);
        onNavigateToHomeRef.current();
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [status]);

  return (
    <div className="min-h-screen w-full flex items-center justify-center px-4 sm:px-6 py-8">
      <div className="w-full max-w-md p-6 sm:p-8 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs space-y-6">
        <div className="space-y-2">
          {status === 'loading' ? (
            <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Loader2 className="w-5 h-5 animate-spin" />
            </div>
          ) : status === 'success' ? (
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-900 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          ) : (
            <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200/70 dark:border-red-900 flex items-center justify-center text-red-600 dark:text-red-400">
              <AlertCircle className="w-5 h-5" />
            </div>
          )}

          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            {status === 'loading'
              ? 'Activating account...'
              : status === 'success'
              ? 'Account activated'
              : 'Activation failed'}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {message}
            {status === 'success' &&
              ` You are signed in. Redirecting to the home page in ${redirectSeconds} seconds.`}
          </p>
        </div>

        {status === 'success' ? (
          <button
            type="button"
            onClick={onNavigateToHome}
            className="w-full py-2.5 px-4 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Go to Home now</span>
          </button>
        ) : status === 'error' ? (
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onNavigateToLogin}
              className="w-full py-2.5 px-4 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Go to Sign In</span>
            </button>
            <button
              type="button"
              onClick={onNavigateToHome}
              className="w-full py-2.5 px-4 text-xs font-semibold text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
};
