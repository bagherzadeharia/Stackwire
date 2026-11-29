import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Eye,
  Share2,
} from 'lucide-react';
import { api } from '../services/apiClient';
import { Comment, Post, User } from '../types/api';
import { CommentsThread } from './CommentsThread';
import { SafeImage } from './SafeImage';
import { formatPostDate } from '../utils/date';

interface ArticleDetailViewProps {
  post: Post;
  onBack: () => void;
  onSelectRelated: (post: Post) => void;
  onRequireAuth: () => void;
  onSelectAuthor?: (author: User) => void;
  onSelectCategory?: (categorySlug: string) => void;
  onSelectTag?: (tagSlug: string) => void;
  allPosts: Post[];
}

export const ArticleDetailView: React.FC<ArticleDetailViewProps> = ({
  post,
  onBack: _onBack,
  onSelectRelated: _onSelectRelated,
  onRequireAuth,
  onSelectAuthor,
  onSelectCategory,
  onSelectTag,
  allPosts: _allPosts,
}) => {
  // Post like functionality deactivated for now (maybe later)
  // const [likesCount, setLikesCount] = useState(post.likes_count);
  // const [isLiked, setIsLiked] = useState(post.is_liked || false);
  const [displayPost, setDisplayPost] = useState<Post>(post);
  const [comments, setComments] = useState<Comment[]>(() => post.comments ?? []);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [showShareToast, setShowShareToast] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [fontSize, setFontSize] = useState<'normal' | 'large'>('normal');
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDisplayPost(post);
  }, [post]);

  // Track scroll depth through the post content for the reading progress bar
  useEffect(() => {
    let frameId = 0;

    const updateProgress = () => {
      frameId = 0;
      const contentEl = contentRef.current;
      if (contentEl) {
        const rect = contentEl.getBoundingClientRect();
        const contentBottom = window.scrollY + rect.bottom;
        const scrollableDistance = contentBottom - window.innerHeight;
        if (scrollableDistance > 80) {
          const progress = (window.scrollY / scrollableDistance) * 100;
          setScrollProgress(Math.min(100, Math.max(0, progress)));
          return;
        }
      }

      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = (window.scrollY / totalHeight) * 100;
        setScrollProgress(Math.min(100, Math.max(0, progress)));
      } else {
        setScrollProgress(0);
      }
    };

    const onScrollOrResize = () => {
      if (!frameId) {
        frameId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    let resizeObserver: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined' && contentRef.current) {
      resizeObserver = new ResizeObserver(onScrollOrResize);
      resizeObserver.observe(contentRef.current);
    }

    return () => {
      if (frameId) {
        window.cancelAnimationFrame(frameId);
      }
      resizeObserver?.disconnect();
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [displayPost.id, fontSize]);

  // Hydrate embedded comments or full single-post payload when opened from list/landing card
  useEffect(() => {
    let cancelled = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (
      Array.isArray(post.comments) &&
      (post.comment_submit_absolute_url ||
        post.comment_submit_absolute_uri ||
        api.getConfig().mode !== 'live')
    ) {
      setComments(post.comments);
      return () => {
        cancelled = true;
      };
    }

    if (api.getConfig().mode === 'live') {
      api
        .getPostBySlug(post.slug)
        .then((fullPost) => {
          if (cancelled) return;
          setDisplayPost(fullPost);
          if (Array.isArray(fullPost.comments)) {
            setComments(fullPost.comments);
          } else {
            api.getComments(fullPost.id).then((res) => {
              if (!cancelled) setComments(res);
            }).catch(() => {
              if (!cancelled) setComments([]);
            });
          }
        })
        .catch(() => {
          if (!cancelled) setComments([]);
        });
    } else {
      api
        .getComments(post.id)
        .then((res) => {
          if (!cancelled) setComments(res);
        })
        .catch(() => {
          if (!cancelled) setComments([]);
        });
    }

    return () => {
      cancelled = true;
    };
  }, [post.id, post.slug, post.comments]);

  // Post like functionality deactivated for now (maybe later)
  // const handleToggleLike = async () => {
  //   try {
  //     const res = await api.toggleLikePost(displayPost.slug);
  //     setLikesCount(res.likes_count);
  //     setIsLiked(res.is_liked);
  //   } catch (err) {
  //     console.error(err);
  //   }
  // };

  const handleAddComment = async (content: string) => {
    const submitEndpoint =
      displayPost.comment_submit_absolute_url || displayPost.comment_submit_absolute_uri;
    await api.addComment(displayPost.id, content, submitEndpoint);
  };

  const handleCopyCode = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: displayPost.title,
        text: displayPost.excerpt,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setShowShareToast(true);
      setTimeout(() => setShowShareToast(false), 2400);
    }
  };

  const formattedDate = formatPostDate(displayPost.created_at, 'long');
  const postCategories =
    displayPost.categories && displayPost.categories.length > 0
      ? displayPost.categories
      : [displayPost.category];
  const authorHref = `/author/${encodeURIComponent(displayPost.author.username)}`;

  // Parse markdown code blocks and paragraphs
  const renderFormattedContent = (content: string) => {
    const parts = content.split(/(```[\s\S]*?```)/g);

    return parts.map((part, index) => {
      if (part.startsWith('```') && part.endsWith('```')) {
        const lines = part.slice(3, -3).trim().split('\n');
        const lang = lines[0].trim();
        const code = lines.slice(1).join('\n');
        const codeId = `code-block-${index}`;

        return (
          <div
            key={codeId}
            className="my-7 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-950 text-zinc-100 shadow-sm"
          >
            <div className="flex items-center justify-between px-4 py-2 bg-zinc-900 border-b border-zinc-800 text-xs font-mono text-zinc-400">
              <span className="uppercase text-[11px] font-semibold text-zinc-300">
                {lang || 'code'}
              </span>
              <button
                onClick={() => handleCopyCode(code, codeId)}
                className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-zinc-800 text-zinc-300 hover:text-white transition-colors"
              >
                {copiedCodeId === codeId ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-[11px] text-emerald-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span className="text-[11px]">Copy</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed text-zinc-200 selection:bg-indigo-500/30">
              <code>{code}</code>
            </pre>
          </div>
        );
      }

      // Format headers, blockquotes, and paragraphs
      const paragraphs = part.split(/\n\n+/);
      return paragraphs.map((para, pIdx) => {
        const trimmed = para.trim();
        if (!trimmed) return null;

        if (trimmed.startsWith('### ')) {
          return (
            <h3
              key={`${index}-${pIdx}`}
              className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 mt-8 mb-3"
            >
              {trimmed.replace('### ', '')}
            </h3>
          );
        }

        if (trimmed.startsWith('## ')) {
          return (
            <h2
              key={`${index}-${pIdx}`}
              className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 mt-10 mb-4"
            >
              {trimmed.replace('## ', '')}
            </h2>
          );
        }

        if (trimmed.startsWith('> ')) {
          return (
            <blockquote
              key={`${index}-${pIdx}`}
              className="my-6 px-6 py-4 bg-zinc-50 dark:bg-zinc-900/60 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 italic text-base"
            >
              {trimmed.replace('> ', '')}
            </blockquote>
          );
        }

        return (
          <p
            key={`${index}-${pIdx}`}
            className={`my-4 text-zinc-700 dark:text-zinc-300 leading-relaxed ${
              fontSize === 'large' ? 'text-lg leading-loose' : 'text-base leading-relaxed'
            }`}
          >
            {trimmed}
          </p>
        );
      });
    });
  };

  return (
    <div className="relative">
      {/* Sticky Top Reading Progress Bar */}
      <div
        role="progressbar"
        aria-label="Article reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(scrollProgress)}
        className="sticky top-[65px] left-0 right-0 z-30 h-1.5 w-full bg-zinc-200/90 dark:bg-zinc-800/90 overflow-hidden pointer-events-none"
      >
        <div
          className="h-full w-full origin-left bg-indigo-600 dark:bg-indigo-400 transition-transform duration-100 ease-out motion-reduce:transition-none"
          style={{ transform: `scaleX(${scrollProgress / 100})` }}
        />
      </div>

      {/* Share Toast */}
      {showShareToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 text-white text-xs shadow-lg animate-in fade-in duration-200">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>Article link copied to clipboard</span>
        </div>
      )}

      {/* Article Header */}
      <header className="max-w-4xl mx-auto px-4 sm:px-6 pt-8">
        {/* Unboxed Category Eyebrow */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-3">
          {postCategories.map((cat, idx) => {
            const catHref = `/posts?category=${encodeURIComponent(cat.slug)}`;
            return (
              <React.Fragment key={`${cat.slug}-${idx}`}>
                {idx > 0 && (
                  <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">·</span>
                )}
                <a
                  href={catHref}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                      return;
                    }
                    e.preventDefault();
                    if (onSelectCategory) {
                      onSelectCategory(cat.slug);
                    } else {
                      window.history.pushState({}, '', catHref);
                      window.dispatchEvent(new PopStateEvent('popstate'));
                    }
                  }}
                  className="text-indigo-600 dark:text-indigo-400 font-semibold uppercase tracking-wider hover:underline cursor-pointer"
                >
                  {cat.name}
                </a>
              </React.Fragment>
            );
          })}
        </div>

        {/* Primary Title with balance text */}
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 balance-text leading-[1.15]">
          {displayPost.title}
        </h1>

        {/* Post Metadata directly under Title */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
          <span className="tabular-nums">{formattedDate}</span>
          <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">·</span>
          <span className="flex items-center gap-1 tabular-nums">
            <Clock className="w-3 h-3 inline" />
            {displayPost.reading_time_minutes} min read
          </span>
          {displayPost.views_count > 0 && (
            <>
              <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">·</span>
              <span className="flex items-center gap-1 tabular-nums">
                <Eye className="w-3 h-3 inline" />
                {displayPost.views_count.toLocaleString()} views
              </span>
            </>
          )}
        </div>

        {/* Author byline and Social toolbar */}
        <div className="mt-6 pt-6 pb-6 border-y border-zinc-200/80 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-4">
          {/* Author byline with hyperlink transferring to author page */}
          <div className="flex items-center gap-3.5 text-left">
            <button
              type="button"
              onClick={() => onSelectAuthor && onSelectAuthor(displayPost.author)}
              className="shrink-0 hover:opacity-85 transition-opacity cursor-pointer"
              title={`View ${displayPost.author.first_name} ${displayPost.author.last_name}'s author page`}
            >
              <SafeImage
                src={displayPost.author.avatar}
                alt={displayPost.author.first_name}
                fallbackVariant="avatar"
                fallbackText={`${displayPost.author.first_name} ${displayPost.author.last_name}`.trim() || displayPost.author.username}
                className="w-11 h-11 rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
              />
            </button>
            <div>
              <a
                href={authorHref}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                    return;
                  }
                  e.preventDefault();
                  if (onSelectAuthor) {
                    onSelectAuthor(displayPost.author);
                  } else {
                    window.history.pushState({}, '', authorHref);
                    window.dispatchEvent(new PopStateEvent('popstate'));
                  }
                }}
                className="text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors cursor-pointer text-left inline-flex items-center"
                title={`View ${displayPost.author.first_name} ${displayPost.author.last_name}'s author page`}
              >
                {displayPost.author.first_name} {displayPost.author.last_name}
              </a>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
                @{displayPost.author.username}
              </p>
            </div>
          </div>

          {/* Social and typography actions */}
          <div className="flex items-center gap-2">
            {/* Font size toggle */}
            <div className="flex items-center border border-zinc-200 dark:border-zinc-800 rounded-lg p-0.5 text-xs text-zinc-500 mr-2">
              <button
                onClick={() => setFontSize('normal')}
                className={`px-2 py-1 rounded font-medium cursor-pointer ${fontSize === 'normal' ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100' : ''}`}
                title="Default text size"
              >
                A
              </button>
              <button
                onClick={() => setFontSize('large')}
                className={`px-2 py-1 rounded font-medium text-sm cursor-pointer ${fontSize === 'large' ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100' : ''}`}
                title="Large text size"
              >
                A+
              </button>
            </div>

            {/* Like button deactivated for now (maybe later) */}
            {/*
            <button
              onClick={handleToggleLike}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                isLiked
                  ? 'border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400'
                  : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current text-red-600 dark:text-red-400' : ''}`} />
              <span className="tabular-nums">{likesCount}</span>
            </button>
            */}

            {/* Share button */}
            <button
              onClick={handleShare}
              className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              title="Share article"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Featured Header Hero Image */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 my-8">
        <div className="rounded-2xl overflow-hidden aspect-[16/9] border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-100 dark:bg-zinc-800 shadow-sm">
          <SafeImage
            src={displayPost.featured_image}
            alt={displayPost.title}
            fallbackVariant="cover"
            fallbackText={displayPost.title}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Main Reading Column */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6">
        {/* Rendered Markdown Body */}
        <div ref={contentRef} className="prose prose-zinc dark:prose-invert max-w-none">
          {renderFormattedContent(displayPost.content)}
        </div>

        {/* Tags row */}
        {displayPost.tags && displayPost.tags.length > 0 && (
          <div className="mt-10 pt-6 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center gap-2">
            {displayPost.tags.map((tag) => {
              const tagHref = `/posts?tag=${encodeURIComponent(tag.slug)}`;
              return (
                <a
                  key={tag.id}
                  href={tagHref}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                      return;
                    }
                    e.preventDefault();
                    if (onSelectTag) {
                      onSelectTag(tag.slug);
                    } else {
                      window.history.pushState({}, '', tagHref);
                      window.dispatchEvent(new PopStateEvent('popstate'));
                    }
                  }}
                  className="text-xs text-zinc-600 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                >
                  #{tag.slug}
                </a>
              );
            })}
          </div>
        )}

        {/* Author Bio Box */}
        <div className="mt-12 p-6 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <button
              type="button"
              onClick={() => onSelectAuthor && onSelectAuthor(displayPost.author)}
              className="shrink-0 hover:opacity-80 transition-opacity"
            >
              <SafeImage
                src={displayPost.author.avatar}
                alt={displayPost.author.first_name}
                fallbackVariant="avatar"
                fallbackText={`${displayPost.author.first_name} ${displayPost.author.last_name}`.trim() || displayPost.author.username}
                className="w-16 h-16 rounded-full object-cover border border-zinc-300 dark:border-zinc-700"
              />
            </button>
            <div className="flex-1">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <button
                    type="button"
                    onClick={() => onSelectAuthor && onSelectAuthor(displayPost.author)}
                    className="text-left cursor-pointer group"
                    title={`View ${displayPost.author.first_name} ${displayPost.author.last_name}'s author page`}
                  >
                    <h4 className="text-base font-bold text-zinc-900 dark:text-white group-hover:underline transition-colors">
                      {displayPost.author.first_name} {displayPost.author.last_name}
                    </h4>
                  </button>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
                    @{displayPost.author.username}
                  </p>
                </div>
                {onSelectAuthor && (
                  <a
                    href={authorHref}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                        return;
                      }
                      e.preventDefault();
                      onSelectAuthor(displayPost.author);
                    }}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    View Author Profile & Posts →
                  </a>
                )}
              </div>
              {displayPost.author.bio && (
                <p className="mt-2.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {displayPost.author.bio}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Comments Section */}
        <CommentsThread
          comments={comments}
          postId={displayPost.id}
          onAddComment={handleAddComment}
          onRequireAuth={onRequireAuth}
        />
      </main>
    </div>
  );
};
