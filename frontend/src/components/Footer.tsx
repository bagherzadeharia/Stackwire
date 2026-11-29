import React from 'react';
import { CodeXml } from 'lucide-react';

import { AppRouteTab } from './Navbar';

interface FooterProps {
  onNavigate: (tab: AppRouteTab) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
}) => {
  return (
    <footer className="mt-20 border-t border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand Col (8 cols) */}
          <div className="md:col-span-7 lg:col-span-8 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                <CodeXml className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
              </div>
              <span className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100 font-['Space_Grotesk']">
                Stackwire
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-sm">
              An engineering-first technical publication dedicated to distributed systems, Linux kernel primitives, compiler passes, and high-concurrency backend architectures.
            </p>
          </div>

          {/* Navigation Links (4 cols) */}
          <div className="md:col-span-5 lg:col-span-4 space-y-3 text-xs">
            <h4 className="font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider text-[11px]">
              More from Stackwire
            </h4>
            <ul className="space-y-2 text-zinc-600 dark:text-zinc-400">
              <li>
                <a
                  href="/privacy-policy"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                      return;
                    }
                    e.preventDefault();
                    onNavigate('privacy');
                  }}
                  className="hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="/copyright-policy"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                      return;
                    }
                    e.preventDefault();
                    onNavigate('copyright');
                  }}
                  className="hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                >
                  Copyright Policy
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Quiet Sub-Footer */}
        <div className="mt-12 pt-6 border-t border-zinc-200/60 dark:border-zinc-800/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
          <p>© {new Date().getFullYear()} Stackwire Engineering Review. Licensed for technical distribution.</p>
        </div>
      </div>
    </footer>
  );
};
