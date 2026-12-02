import React, { useState } from 'react';
import { ArrowUpDown, Eye, Grid, /* Heart, */ List, X } from 'lucide-react';
import { Category, DRFPaginatedResponse, Post, PostFilterParams, User } from '../types/api';
import { ArticleCard } from './ArticleCard';
import { Pagination } from './Pagination';
import { SafeImage } from './SafeImage';
import { formatPostDate } from '../utils/date';

interface PostsListPageProps {
  paginatedData: DRFPaginatedResponse<Post>;
  categories: Category[];
  filters: PostFilterParams;
  onFilterChange: (newFilters: Partial<PostFilterParams>) => void;
  onSelectPost: (post: Post) => void;
  onSelectAuthor?: (author: User) => void;
  isLoading: boolean;
}

export const PostsListPage: React.FC<PostsListPageProps> = ({
  paginatedData,
  categories,
  filters,
  onFilterChange,
  onSelectPost,
  onSelectAuthor,
  isLoading,
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const currentCategory = filters.category || 'all';
  const currentTag = filters.tag || '';
  const rawOrdering = filters.ordering || 'newest';
  const currentSort: 'newest' | 'oldest' | 'popular' =
    rawOrdering === 'oldest' || rawOrdering === 'created_at'
      ? 'oldest'
      : rawOrdering === 'popular' || rawOrdering === '-views_count'
      ? 'popular'
      : 'newest';
  const currentSearch = filters.search || '';

  const activeCategoryObj = categories.find(
    (c) => c.slug === currentCategory || String(c.id) === currentCategory
  );

  const hasActiveFilters =
    currentCategory !== 'all' ||
    currentTag !== '' ||
    currentSearch.trim() !== '' ||
    currentSort !== 'newest';

  const handleResetFilters = () => {
    onFilterChange({
      category: 'all',
      tag: undefined,
      search: '',
      ordering: 'newest',
      page: 1,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* 1. Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-zinc-200/80 dark:border-zinc-800/80">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 capitalize">
            {activeCategoryObj ? activeCategoryObj.name : 'Posts'}
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
            {activeCategoryObj
              ? activeCategoryObj.description
              : 'Explore deep technical dispatches, benchmark reproductions, and architectural analysis.'}
          </p>
        </div>

        {/* View Mode Toggle (Grid vs List) */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <div className="flex items-center bg-zinc-100 dark:bg-zinc-900 p-1 rounded-lg border border-zinc-200 dark:border-zinc-800">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300'
              }`}
              title="Grid view"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300'
              }`}
              title="List view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Filter Toolbar (Dropdown Menu) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Dropdown Menu - only filtering item */}
        <div className="flex items-center gap-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-700 dark:text-zinc-300 self-start">
          <ArrowUpDown className="w-3.5 h-3.5 text-zinc-400" />
          <select
            value={currentSort}
            onChange={(e) =>
              onFilterChange({
                ordering: e.target.value as 'newest' | 'oldest' | 'popular',
                page: 1,
              })
            }
            className="bg-transparent border-none text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none cursor-pointer pr-1"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="popular">Most Views</option>
          </select>
        </div>

        {/* Active Filter Chips / Reset */}
        {hasActiveFilters && (
          <div className="flex items-center gap-2 text-xs">
            <span className="text-zinc-400 text-[11px] font-semibold uppercase">Active:</span>
            {currentCategory !== 'all' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs">
                <span className="capitalize">{activeCategoryObj?.name || currentCategory}</span>
                <button
                  onClick={() => onFilterChange({ category: 'all', page: 1 })}
                  className="hover:text-indigo-900 dark:hover:text-indigo-100 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {currentTag && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs">
                <span>#{currentTag}</span>
                <button
                  onClick={() => onFilterChange({ tag: undefined, page: 1 })}
                  className="hover:text-indigo-900 dark:hover:text-indigo-100 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {currentSearch && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 text-xs">
                <span>&ldquo;{currentSearch}&rdquo;</span>
                <button
                  onClick={() => onFilterChange({ search: '', page: 1 })}
                  className="hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            <button
              onClick={handleResetFilters}
              className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-semibold ml-2 cursor-pointer"
            >
              Reset
            </button>
          </div>
        )}
      </div>

      {/* 3. Posts Listing (Grid vs List) */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-80 rounded-xl bg-zinc-200/60 dark:bg-zinc-800/60 animate-pulse border border-zinc-200 dark:border-zinc-800"
            />
          ))}
        </div>
      ) : paginatedData.results.length === 0 ? (
        <div className="p-16 text-center rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-4">
          <p className="text-base font-bold text-zinc-800 dark:text-zinc-200">
            No engineering dispatches found matching your filters.
          </p>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            Try adjusting your search query, selecting another category, or clearing active filters.
          </p>
          <button
            onClick={handleResetFilters}
            className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
          >
            Clear All Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {paginatedData.results.map((post) => (
            <ArticleCard
              key={post.id}
              post={post}
              onSelect={onSelectPost}
              onSelectAuthor={onSelectAuthor}
              onSelectCategory={(slug) => onFilterChange({ category: slug, page: 1 })}
              showReadingTime={false}
            />
          ))}
        </div>
      ) : (
        /* List View */
        <div className="space-y-4">
          {paginatedData.results.map((post) => (
            <div
              key={post.id}
              onClick={() => onSelectPost(post)}
              className="group cursor-pointer p-5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
            >
              <div className="flex items-start gap-5 flex-1 min-w-0">
                <div className="w-24 sm:w-32 aspect-[16/10] rounded-lg overflow-hidden bg-zinc-100 dark:bg-zinc-800 shrink-0">
                  <SafeImage
                    src={post.featured_image}
                    alt={post.title}
                    fallbackVariant="cover"
                    fallbackText={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">
                    <span className="text-indigo-600 dark:text-indigo-400 font-semibold uppercase">
                      {post.category.name}
                    </span>
                    {post.created_at && (
                      <>
                        <span>·</span>
                        <span className="tabular-nums whitespace-nowrap">
                          {formatPostDate(post.created_at, 'medium')}
                        </span>
                      </>
                    )}
                    <span>·</span>
                    <span className="tabular-nums whitespace-nowrap">{post.reading_time_minutes}m read</span>
                  </div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1">
                    {post.title}
                  </h3>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400 line-clamp-1 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>
              </div>

              {/* Author and stats */}
              <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-zinc-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectAuthor && onSelectAuthor(post.author);
                  }}
                  className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  <SafeImage
                    src={post.author.avatar}
                    alt={post.author.first_name}
                    fallbackVariant="avatar"
                    fallbackText={`${post.author.first_name} ${post.author.last_name}`.trim() || post.author.username}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                  <span>
                    {post.author.first_name} {post.author.last_name}
                  </span>
                </button>

                <div className="flex items-center gap-3 text-[11px] text-zinc-400 tabular-nums">
                  <span className="flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" />
                    {post.views_count.toLocaleString()}
                  </span>
                  {/* Likes display deactivated for now
                  <span className="flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5" />
                    {post.likes_count}
                  </span>
                  */}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. Django REST Framework Pagination */}
      <Pagination
        currentPage={filters.page || 1}
        pageSize={filters.page_size || 12}
        totalCount={paginatedData.count}
        onPageChange={(page) => onFilterChange({ page })}
      />
    </div>
  );
};
