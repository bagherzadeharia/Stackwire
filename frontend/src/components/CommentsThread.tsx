import React, { useState } from 'react';
import { CheckCircle2, MessageSquare, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Comment } from '../types/api';
import { formatPostDate } from '../utils/date';
import { SafeImage } from './SafeImage';

interface CommentsThreadProps {
  comments: Comment[];
  postId: number;
  onAddComment: (content: string) => Promise<void>;
  onRequireAuth: () => void;
}

export const CommentsThread: React.FC<CommentsThreadProps> = ({
  comments,
  postId: _postId,
  onAddComment,
  onRequireAuth,
}) => {
  const { isAuthenticated } = useAuth();
  const [newCommentText, setNewCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const handleSubmitTopComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    setSubmitError(null);
    setSubmitSuccess(null);
    setIsSubmitting(true);
    try {
      await onAddComment(newCommentText.trim());
      setNewCommentText('');
      setSubmitSuccess(
        "Your comment has been submitted and it's being reviewed for publishing"
      );
    } catch (err: any) {
      setSubmitError(err?.message || 'Failed to submit comment. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mt-14 pt-10 border-t border-zinc-200 dark:border-zinc-800">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-2.5">
          <MessageSquare className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Comments ({comments.length})
          </h3>
        </div>
      </div>

      {/* Main Comment Input Box */}
      <form onSubmit={handleSubmitTopComment} className="mb-10">
        {submitSuccess && (
          <div className="mb-3 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>{submitSuccess}</span>
          </div>
        )}
        {submitError && (
          <div className="mb-3 p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-600 dark:text-red-400">
            {submitError}
          </div>
        )}
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden focus-within:border-indigo-500 transition-colors">
          <textarea
            value={newCommentText}
            onChange={(e) => {
              setNewCommentText(e.target.value);
              if (submitError) setSubmitError(null);
              if (submitSuccess) setSubmitSuccess(null);
            }}
            placeholder={
              isAuthenticated
                ? 'Join the technical discourse or critique the implementation...'
                : 'Sign in with your Django account to participate in the conversation...'
            }
            rows={3}
            className="w-full p-4 text-xs sm:text-sm bg-transparent border-none text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none resize-none"
          />
          <div className="px-4 py-2.5 bg-zinc-50 dark:bg-zinc-900/60 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
            <span className="text-[11px] text-zinc-400">
              Markdown supported. Be rigorous, constructive & respectful.
            </span>
            <button
              type="submit"
              disabled={isSubmitting || !newCommentText.trim()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
            >
              <Send className="w-3 h-3" />
              <span>{isSubmitting ? 'Posting...' : 'Post Comment'}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Comment List */}
      <div className="space-y-6">
        {comments.length === 0 ? (
          <div className="p-8 text-center rounded-xl bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 text-zinc-500 text-sm">
            No comments on this dispatch yet. Be the first to share an engineering perspective.
          </div>
        ) : (
          comments.map((comment, index) => {
            const displayName =
              comment.author.full_name?.trim() ||
              `${comment.author.first_name} ${comment.author.last_name}`.trim() ||
              comment.author.username;
            return (
              <div
                key={`${comment.id}-${index}`}
                className="p-5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80"
              >
                {/* Header */}
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <SafeImage
                      src={comment.author.avatar}
                      alt={displayName}
                      fallbackVariant="avatar"
                      fallbackText={displayName}
                      className="w-7 h-7 rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
                    />
                    <div>
                      <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        {displayName}
                      </span>
                    </div>
                  </div>

                  <span className="text-[11px] text-zinc-400 tabular-nums">
                    {formatPostDate(comment.created_at, 'short')}
                  </span>
                </div>

                {/* Comment text */}
                <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed pl-9">
                  {comment.content}
                </p>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
