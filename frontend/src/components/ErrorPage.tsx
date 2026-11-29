import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, ArrowLeft, BookOpen, Home, RefreshCw } from 'lucide-react';

interface ErrorPageProps {
  statusCode?: number;
  title?: string;
  message?: string;
  onGoHome?: () => void;
  onGoToPosts?: () => void;
  onRetry?: () => void;
}

export const ErrorPage: React.FC<ErrorPageProps> = ({
  statusCode = 404,
  title,
  message,
  onGoHome,
  onGoToPosts,
  onRetry,
}) => {
  const isServerOrRuntimeError = statusCode >= 500;

  const resolvedTitle =
    title ||
    (isServerOrRuntimeError
      ? 'Something went wrong'
      : 'Page not found');

  const resolvedMessage =
    message ||
    (isServerOrRuntimeError
      ? 'An unexpected error occurred while processing your request. You can try again or return to the homepage.'
      : 'The page or article you are looking for does not exist, may have been moved, or the URL might be incorrect.');

  const handleHome = () => {
    if (onGoHome) {
      onGoHome();
    } else {
      window.location.href = '/';
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
      <div className="p-8 sm:p-12 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs text-center space-y-6">
        {/* Status Indicator */}
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/80 dark:border-indigo-800/60 text-indigo-600 dark:text-indigo-400 mx-auto">
          <AlertTriangle className="w-7 h-7" />
        </div>

        <div className="space-y-3">
          <p className="text-xs font-mono font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            Error {statusCode}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 balance-text">
            {resolvedTitle}
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-lg mx-auto leading-relaxed">
            {resolvedMessage}
          </p>
        </div>

        {/* Recovery Actions */}
        <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Try Again</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleHome}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              onRetry
                ? 'text-zinc-800 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                : 'text-white bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>

          {onGoToPosts && (
            <button
              type="button"
              onClick={onGoToPosts}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Browse Posts</span>
            </button>
          )}

          {window.history.length > 1 && !onRetry && (
            <button
              type="button"
              onClick={() => window.history.back()}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Go Back</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class AppErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Uncaught application error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
          <ErrorPage
            statusCode={500}
            title="Unexpected Application Error"
            message={this.state.errorMessage}
            onRetry={() => {
              this.setState({ hasError: false, errorMessage: '' });
            }}
            onGoHome={() => {
              this.setState({ hasError: false, errorMessage: '' });
              window.history.replaceState({}, '', '/');
            }}
          />
        </div>
      );
    }

    return this.props.children;
  }
}
