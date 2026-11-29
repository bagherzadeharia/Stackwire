import React from 'react';
import { ArrowRight, Lock, Shield } from 'lucide-react';

interface PrivacyPolicyViewProps {
  onNavigateToContact: () => void;
  onExplorePosts: () => void;
}

const POLICY_SECTIONS = [
  {
    number: '01',
    title: 'Information We Collect',
    paragraphs: [
      'When you register an account on Stackwire, we collect the details you provide directly, including your username, email address, first and last name, optional avatar URL, and public contributor biography.',
      'When you interact with the publication—such as publishing technical articles, posting comments, subscribing to our weekly dispatch, or submitting inquiries through the Contact Us page—we store the submitted content alongside necessary timestamps and attribution metadata.',
    ],
  },
  {
    number: '02',
    title: 'How We Use Your Information',
    paragraphs: [
      'Your account credentials and profile details are used strictly to authenticate your session, attribute authored posts and comments accurately, and let you manage your contributor profile.',
      'Email addresses provided through the newsletter form or editorial inquiry desk are used solely to deliver requested technical dispatches or respond directly to your correspondence.',
    ],
  },
  {
    number: '03',
    title: 'Session Tokens & Local Storage',
    paragraphs: [
      'Stackwire uses browser storage (localStorage) for essential application functionality rather than invasive third-party advertising trackers. Specifically, we store your JSON Web Token (JWT) session credentials, theme preference (light or dark mode), and profile cache to keep your reading and writing experience responsive.',
      'We do not sell personal data, embed third-party ad-network pixels, or share reader behavior across external broker networks.',
    ],
  },
  {
    number: '04',
    title: 'Data Retention & Security',
    paragraphs: [
      'Authenticated API communication relies on Bearer token authorization transmitted over HTTPS in production environments. Account passwords are never stored in plain text on the client.',
      'We retain published articles, public comments, and active subscriber records only for as long as necessary to operate the journal and comply with legal obligations.',
    ],
  },
  {
    number: '05',
    title: 'Your Rights & Controls',
    paragraphs: [
      'You can update your display name, biography, and profile picture at any time from your Account Profile settings when signed in.',
      'If you wish to request a copy of your stored account data, unsubscribe from dispatches, or request full account and comment removal, please reach out to our editorial desk.',
    ],
  },
];

export const PrivacyPolicyView: React.FC<PrivacyPolicyViewProps> = ({
  onNavigateToContact,
  onExplorePosts,
}) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      {/* Page Header */}
      <section className="space-y-4 pb-8 border-b border-zinc-200/80 dark:border-zinc-800/80">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
          <Shield className="w-3.5 h-3.5" />
          <span>Legal &amp; Data Governance</span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 balance-text leading-[1.15]">
          Privacy Policy
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-3xl">
          Stackwire is committed to protecting reader and contributor privacy. This policy explains what information we collect, how session data is handled, and the controls available to you.
        </p>
      </section>

      {/* Policy Sections */}
      <div className="space-y-10">
        {POLICY_SECTIONS.map((section) => (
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

      {/* Questions / Contact CTA */}
      <section className="p-8 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
            <Lock className="w-3.5 h-3.5" />
            <span>Privacy Inquiries</span>
          </div>
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            Questions about your data or privacy rights?
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Reach out to the Stackwire team for data export, correction, or deletion requests.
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
