import React from 'react';
import { Clock, Eye /*, Heart */ } from 'lucide-react';
import { Post, User } from '../types/api';
import { formatPostDate } from '../utils/date';
import { SafeImage } from './SafeImage';

interface ArticleCardProps {
  post: Post;
  onSelect: (post: Post) => void;
  onSelectAuthor?: (author: User) => void;
  onSelectCategory?: (categorySlug: string) => void;
  showDate?: boolean;
  showReadingTime?: boolean;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({
  post,
  onSelect,
  onSelectAuthor,
  onSelectCategory,
  showDate = true,
  showReadingTime = true,
}) => {
  const displayDate = formatPostDate(post.created_at, 'medium');
  const dateTooltip = formatPostDate(post.created_at, 'long');
  const postHref = `/posts/${encodeURIComponent(post.slug)}`;
  const categoryHref = `/posts?category=${encodeURIComponent(post.category.slug)}`;
  const authorHref = `/author/${encodeURIComponent(post.author.username)}`;

  return (
    <article
      onClick={() => onSelect(post)}
      className="group relative flex flex-col justify-between rounded-xl overflow-hidden bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all cursor-pointer shadow-xs"
    >
      <div>
        {/* 4:3 Image Container with graceful fallback */}
        <div className="relative aspect-[16/10] sm:aspect-[4/3] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
          <SafeImage
            src={post.featured_image}
            alt={post.title}
            fallbackVariant="cover"
            fallbackText={post.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        </div>

        {/* Content body */}
        <div className="p-5">
          {/* Unboxed clean metadata per constitution §1.A */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-2.5">
            <a
              href={categoryHref}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                  e.stopPropagation();
                  return;
                }
                e.preventDefault();
                e.stopPropagation();
                if (onSelectCategory) {
                  onSelectCategory(post.category.slug);
                } else {
                  window.history.pushState({}, '', categoryHref);
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }
              }}
              className="text-indigo-600 dark:text-indigo-400 font-semibold uppercase tracking-wider"
            >
              {post.category.name}
            </a>
            {showDate && displayDate && (
              <>
                <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">·</span>
                <span className="tabular-nums whitespace-nowrap" title={dateTooltip}>
                  {displayDate}
                </span>
              </>
            )}
            {showReadingTime && (
              <>
                <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">·</span>
                <span className="flex items-center gap-1 tabular-nums whitespace-nowrap">
                  <Clock className="w-3 h-3 inline" />
                  {post.reading_time_minutes}m
                </span>
              </>
            )}
          </div>

          {/* Title */}
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2 leading-snug">
            <a
              href={postHref}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                  e.stopPropagation();
                  return;
                }
                e.preventDefault();
                e.stopPropagation();
                onSelect(post);
              }}
              className="block"
            >
              {post.title}
            </a>
          </h2>

          {/* Excerpt */}
          <p className="mt-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
            {post.excerpt}
          </p>
        </div>
      </div>

      {/* Card Footer: Author byline (clickable) and stats */}
      <div className="px-5 pb-5 pt-2 flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800/60 text-xs">
        <a
          href={authorHref}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
              e.stopPropagation();
              return;
            }
            e.preventDefault();
            e.stopPropagation();
            if (onSelectAuthor) {
              onSelectAuthor(post.author);
            } else {
              window.history.pushState({}, '', authorHref);
              window.dispatchEvent(new PopStateEvent('popstate'));
            }
          }}
          className="flex items-center gap-2 text-left group/author hover:opacity-80 transition-opacity"
        >
          <SafeImage
            src={post.author.avatar}
            alt={post.author.first_name}
            fallbackVariant="avatar"
            fallbackText={`${post.author.first_name} ${post.author.last_name}`.trim() || post.author.username}
            className="w-6 h-6 rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
          />
          <span className="text-zinc-700 dark:text-zinc-300 font-medium group-hover/author:text-indigo-600 dark:group-hover/author:text-indigo-400 transition-colors">
            {post.author.first_name} {post.author.last_name}
          </span>
        </a>

        <div className="flex items-center gap-3 text-zinc-400 tabular-nums text-[11px]">
          <span className="flex items-center gap-1">
            <Eye className="w-3 h-3" />
            {post.views_count.toLocaleString()}
          </span>
          {/* Likes display deactivated for now
          <span className="flex items-center gap-1">
            <Heart className="w-3 h-3" />
            {post.likes_count}
          </span>
          */}
        </div>
      </div>
    </article>
  );
};
