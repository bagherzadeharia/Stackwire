import React from 'react';
import { ArrowRight, Cpu, Database, HardDrive, Layers, Server } from 'lucide-react';
import { Category } from '../types/api';

interface CategoriesViewProps {
  categories: Category[];
  onSelectCategory: (slug: string) => void;
}

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  'systems-architecture': <Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />,
  'backend-engineering': <Server className="w-5 h-5 text-blue-600 dark:text-blue-400" />,
  'database-internals': <Database className="w-5 h-5 text-amber-600 dark:text-amber-400" />,
  'ai-hardware-kernels': <Cpu className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
  'devops-sre': <HardDrive className="w-5 h-5 text-purple-600 dark:text-purple-400" />,
};

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  categories,
  onSelectCategory,
}) => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div className="max-w-2xl space-y-2">
        <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
          Curated Technical Taxonomies
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          Engineering Categories
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
          Explore specialized deep dives organized by technical domain, systems level, and infrastructure discipline.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategory(cat.slug)}
            className="relative overflow-hidden group cursor-pointer text-left p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 hover:border-indigo-600 dark:hover:border-indigo-500 transition-all duration-300 flex flex-col justify-between shadow-xs hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-indigo-600 [clip-path:circle(0%_at_0_0)] group-hover:[clip-path:circle(150%_at_0_0)] group-focus-visible:[clip-path:circle(150%_at_0_0)] transition-[clip-path] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
            />
            <div className="relative z-10 w-full">
              <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 group-hover:bg-white/95 group-focus-visible:bg-white/95 flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-105">
                {CATEGORY_ICONS[cat.slug] || <Layers className="w-5 h-5 text-indigo-500" />}
              </div>

              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-white group-focus-visible:text-white transition-colors duration-300">
                {cat.name}
              </h3>

              <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400 group-hover:text-indigo-100 group-focus-visible:text-indigo-100 leading-relaxed line-clamp-3 transition-colors duration-300">
                {cat.description}
              </p>
            </div>

            <div className="relative z-10 w-full mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800 group-hover:border-indigo-500/60 group-focus-visible:border-indigo-500/60 flex items-center justify-end text-xs transition-colors duration-300">
              <span className="font-semibold text-indigo-600 dark:text-indigo-400 group-hover:text-white group-focus-visible:text-white flex items-center gap-1 group-hover:translate-x-0.5 transition-all duration-300">
                <span>Browse</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
