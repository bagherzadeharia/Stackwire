import React from 'react';
import { ArrowUpDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { Category, PostFilterParams } from '../types/api';

interface ArticlesFilterBarProps {
  categories: Category[];
  filters: PostFilterParams;
  onFilterChange: (newFilters: Partial<PostFilterParams>) => void;
  totalCount: number;
}

export const ArticlesFilterBar: React.FC<ArticlesFilterBarProps> = ({
  categories,
  filters,
  onFilterChange,
  totalCount,
}) => {
  const currentCategory = filters.category || 'all';
  const currentOrdering = filters.ordering || '-created_at';
  const currentSearch = filters.search || '';

  return (
    <div className="w-full space-y-4">
      {/* Top row: Search and Ordering */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search input with clean affordance */}
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={currentSearch}
            onChange={(e) => onFilterChange({ search: e.target.value, page: 1 })}
            placeholder="Search systems, kernel, Django, papers..."
            className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
          />
          {currentSearch && (
            <button
              onClick={() => onFilterChange({ search: '', page: 1 })}
              className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Right side: Ordering select & Count */}
        <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
          <span className="hidden sm:inline text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
            {totalCount} {totalCount === 1 ? 'article' : 'articles'}
          </span>

          <div className="relative flex items-center gap-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-700 dark:text-zinc-300">
            <ArrowUpDown className="w-3.5 h-3.5 text-zinc-400" />
            <select
              value={currentOrdering}
              onChange={(e) => onFilterChange({ ordering: e.target.value as any, page: 1 })}
              className="bg-transparent border-none text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none cursor-pointer pr-1"
            >
              <option value="-created_at">Latest Dispatches</option>
              <option value="-views_count">Most Read</option>
              <option value="-likes_count">Most Recommended</option>
              <option value="created_at">Oldest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Segmented Category Filter Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
        <button
          onClick={() => onFilterChange({ category: 'all', page: 1 })}
          className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
            currentCategory === 'all'
              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 font-semibold shadow-xs'
              : 'bg-zinc-100 text-zinc-600 hover:text-zinc-900 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
          }`}
        >
          All Topics
        </button>

        {categories.map((cat) => {
          const isActive = currentCategory === cat.slug;
          return (
            <button
              key={cat.id}
              onClick={() => onFilterChange({ category: cat.slug, page: 1 })}
              className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                isActive
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 font-semibold shadow-xs'
                  : 'bg-zinc-100 text-zinc-600 hover:text-zinc-900 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
