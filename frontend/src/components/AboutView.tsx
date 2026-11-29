import React from 'react';
import { Mail } from 'lucide-react';

interface StaffMember {
  id: number;
  name: string;
  position: string;
  email: string;
}

const STAFF_MEMBERS: StaffMember[] = [
  {
    id: 1,
    name: 'Aria Bagherzadeh',
    position: 'CEO, Senior Tech Journalist',
    email: 'aria.bagherzadeh@gmail.com',
  },
  {
    id: 2,
    name: 'Elaine Benes',
    position: 'Editorial Director',
    email: 'elaine.benes@gmail.com',
  },
  {
    id: 3,
    name: 'Elliot Alderson',
    position: 'Chief Information Security Officer (CISO)',
    email: 'elliot.alderson@gmail.com',
  },
  {
    id: 4,
    name: 'Richard Hendricks',
    position: 'CTO',
    email: 'richard.hendricks@gmail.com',
  },
  {
    id: 5,
    name: 'Pam Beesly',
    position: 'Creative Director',
    email: 'pam.beesly@gmail.com',
  },
  {
    id: 6,
    name: 'Toby Flenderson',
    position: 'Chief of Human Resources',
    email: 'toby.flenderson@gmail.com',
  },
  {
    id: 7,
    name: 'Ross Geller',
    position: 'Senior Science Journalist',
    email: 'ross.geller@gmail.com',
  },
];

export const AboutView: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Hero Intro */}
      <section className="space-y-4">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 balance-text leading-[1.15]">
          About Us
        </h1>
        <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-4xl">
          Stackwire was founded on a singular conviction: as software infrastructure grows increasingly complex, engineers need deep, verifiable architectural forensics rather than superficial listicles or recycled marketing press releases.
        </p>
      </section>

      {/* Editorial Standards */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          Our Three Pillars
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              01. Reproducibility
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Every benchmark, flamegraph, and memory allocation metric published in our articles includes complete reproducible test harness code and environment configs.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              02. No Artificial Fluff
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              We prohibit vague generalizations, regurgitated documentation summaries, and clickbait headlines. If a topic can be explained in three paragraphs, we do not stretch it to ten.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              03. Production Proven
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Our authors are active infrastructure practitioners, compiler contributors, and database consultants who test their theses under real multi-gigabit workloads.
            </p>
          </div>
        </div>
      </section>

      {/* Staff */}
      <section className="space-y-6 pt-6 border-t border-zinc-200 dark:border-zinc-800">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Staff
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            Leadership and editorial staff directing Stackwire.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {STAFF_MEMBERS.map((member) => (
            <div
              key={member.id}
              className="p-6 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80"
            >
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                {member.name}
              </h3>
              <p className="mt-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                {member.position}
              </p>
              <a
                href={`mailto:${member.email}`}
                className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-mono text-zinc-500 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span>{member.email}</span>
              </a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
