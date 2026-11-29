import React from 'react';
import { ArrowRight, Copyright, FileText } from 'lucide-react';

interface CopyrightPolicyViewProps {
  onNavigateToContact: () => void;
  onExplorePosts: () => void;
}

const COPYRIGHT_SECTIONS = [
  {
    number: '01',
    title: 'Ownership of Editorial Content',
    paragraphs: [
      'All articles, architectural diagrams, benchmark write-ups, typography, branding, and visual assets published on Stackwire are the intellectual property of Stackwire Engineering Review or their respective credited authors, unless explicitly stated otherwise.',
      'Copyright protection applies across all published formats, including web pages, downloadable reference sheets, RSS feeds, and email dispatches.',
    ],
  },
  {
    number: '02',
    title: 'Permitted Quotation & Attribution',
    paragraphs: [
      'Engineers, educators, and technical publications may quote brief excerpts from Stackwire articles for commentary, review, research, or internal engineering documentation, provided clear attribution is given to both the author and Stackwire with a direct link to the original post.',
      'Republishing full articles, mirroring entire sections of the archive, or translating full posts for external distribution requires prior written permission from our editorial desk.',
    ],
  },
  {
    number: '03',
    title: 'Code Examples & Reference Snippets',
    paragraphs: [
      'Unless a specific repository or license header states otherwise, standalone code snippets and configuration examples embedded inside technical tutorials may be adapted and used in your personal or commercial engineering projects.',
      'All reference snippets are provided as educational engineering examples without warranty of any kind.',
    ],
  },
  {
    number: '04',
    title: 'Automated Scraping & Commercial Reuse',
    paragraphs: [
      'Systematic scraping, bulk archiving, or unauthorized redistribution of Stackwire editorial content for commercial aggregation platforms is prohibited without an explicit licensing agreement.',
    ],
  },
  {
    number: '05',
    title: 'Copyright Notices & Takedown Requests',
    paragraphs: [
      'If you believe any material published on Stackwire infringes upon your copyright or requires corrected attribution, please contact us with the specific URL, a description of the work, and your contact details so our team can review and resolve the matter promptly.',
    ],
  },
];

export const CopyrightPolicyView: React.FC<CopyrightPolicyViewProps> = ({
  onNavigateToContact,
  onExplorePosts,
}) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      {/* Page Header */}
      <section className="space-y-4 pb-8 border-b border-zinc-200/80 dark:border-zinc-800/80">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
          <Copyright className="w-3.5 h-3.5" />
          <span>Intellectual Property &amp; Licensing</span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 balance-text leading-[1.15]">
          Copyright Policy
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-3xl">
          This policy outlines ownership, attribution standards, code snippet usage, and licensing terms for articles and technical materials published on Stackwire.
        </p>
      </section>

      {/* Policy Sections */}
      <div className="space-y-10">
        {COPYRIGHT_SECTIONS.map((section) => (
          <section
            key={section.number}
            className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 space-y-3 shadow-xs"
          >
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                {section.number}
              </span>
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                {section.title}
              </h2>
            </div>
            <div className="space-y-3">
              {section.paragraphs.map((text, idx) => (
                <p
                  key={idx}
                  className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed"
                >
                  {text}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Permissions & Inquiries CTA */}
      <section className="p-8 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
            <FileText className="w-3.5 h-3.5" />
            <span>Licensing &amp; Permissions</span>
          </div>
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            Need republishing permission or want to report an issue?
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Contact our editorial team for syndication inquiries, attribution updates, or copyright notices.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onNavigateToContact}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Contact Us</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onExplorePosts}
            className="px-4 py-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors whitespace-nowrap cursor-pointer"
          >
            Browse Posts
          </button>
        </div>
      </section>
    </div>
  );
};
