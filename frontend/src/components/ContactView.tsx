import React, { useState } from 'react';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  ChevronDown,
  Mail,
  MapPin,
  MessageSquare,
  Send,
} from 'lucide-react';
import { api } from '../services/apiClient';
import { ContactMessagePayload } from '../types/api';

const FAQS = [
  {
    q: 'What is the review turnaround time for contributed manuscripts?',
    a: 'Our editorial board conducts an initial technical screening within 3 to 5 business days. If selected for peer review, you will be paired with an architect on our masthead to verify benchmarks and code samples.',
  },
  {
    q: 'Do you offer honorariums for accepted technical dispatches?',
    a: 'Yes. Deep architectural post-mortems and kernel-level performance studies receive competitive honorariums ranging from $600 to $1,500 depending on depth, benchmarks, and originality.',
  },
  {
    q: 'Can I sponsor an edition or advertise a developer tool?',
    a: 'We accept a strictly limited number of non-intrusive sponsorships for developer infrastructure tooling, provided the product aligns with our technical audience. We never publish ghostwritten promotional copy.',
  },
  {
    q: 'How are endpoints structured across the Django backend apps?',
    a: 'The API follows standard Django REST Framework conventions documented via Swagger / OpenAPI: accounts app provides JWT authentication at /api/v1/auth/token/, blog app delivers paginated posts & comments, and website app handles contact dispatches.',
  },
];

export const ContactView: React.FC = () => {
  const [formData, setFormData] = useState<ContactMessagePayload>({
    full_name: '',
    email: '',
    subject: '',
    content: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !formData.full_name.trim() ||
      !formData.email.trim() ||
      !formData.subject.trim() ||
      !formData.content.trim()
    ) {
      return;
    }

    setIsSubmitting(true);
    setStatus(null);
    try {
      const res = await api.submitContactMessage({
        full_name: formData.full_name.trim(),
        email: formData.email.trim(),
        subject: formData.subject.trim(),
        content: formData.content.trim(),
      });
      setStatus({ type: 'success', message: res.message });
      setFormData({
        full_name: '',
        email: '',
        subject: '',
        content: '',
      });
    } catch (err: any) {
      setStatus({
        type: 'error',
        message: err.message || 'Failed to dispatch message. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Page Header */}
      <section className="text-center max-w-2xl mx-auto space-y-3">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 balance-text">
          Contact Us
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
          Get in touch with Stackwire. Pitch an engineering post-mortem, report an erratum in our benchmarks, or inquire about infrastructure sponsorships.
        </p>
      </section>

      {/* Main Grid: Form (7 cols) + Lab Locations (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Column */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs">
          <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 mb-1">
            Send Us a Message
          </h2>
          <p className="text-xs text-zinc-500 mb-6">
            Contact us directly by sending a cooperation offer, or just a simple comment about us
          </p>

          {status && (
            <div
              className={`mb-6 p-4 rounded-xl text-xs flex items-start gap-3 ${
                status.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                  : 'bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300'
              }`}
            >
              {status.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              )}
              <span className="leading-relaxed">{status.message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  name="full_name"
                  required
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  placeholder="Alex Mercer"
                  className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="alex@scaleinfra.io"
                  className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Subject
              </label>
              <input
                type="text"
                name="subject"
                required
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="Cooperation offer or feedback"
                className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Content
              </label>
              <textarea
                name="content"
                rows={5}
                required
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="Write your message here..."
                className="w-full p-3 text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none leading-relaxed"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
            </button>
          </form>
        </div>

        {/* Lab Locations & Direct Channels (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800/80 space-y-4">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
              Editorial Offices & Labs
            </h3>

            <div className="space-y-4 text-xs text-zinc-600 dark:text-zinc-400">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-zinc-900 dark:text-zinc-100 block">San Francisco Lab</strong>
                  <span>580 Howard Street, Suite 400</span>
                  <br />
                  <span>San Francisco, CA 94105</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-zinc-900 dark:text-zinc-100 block">Zurich Research Bureau</strong>
                  <span>Technoparkstrasse 1</span>
                  <br />
                  <span>8005 Zürich, Switzerland</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-zinc-900 dark:text-zinc-100 block">Direct Inboxes</strong>
                  <span className="font-mono text-[11px]">editorial@stackwire.dev</span>
                  <br />
                  <span className="font-mono text-[11px]">benchmarks@stackwire.dev</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 text-xs">
            <h4 className="font-bold text-indigo-950 dark:text-indigo-200 mb-1.5">
              Secure Erratum Disclosure
            </h4>
            <p className="text-indigo-900/80 dark:text-indigo-300 leading-relaxed">
              Found a bug or timing anomaly in one of our published code listings? Include a minimal reproducible Dockerfile or compiler command. Verified errata receive immediate editorial changelog credit.
            </p>
          </div>
        </div>
      </div>

      {/* Frequently Asked Questions */}
      <section className="pt-10 border-t border-zinc-200 dark:border-zinc-800 space-y-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Frequently Asked Questions
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            Common questions regarding editorial submissions, peer review, and technical integration.
          </p>
        </div>

        <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div
                key={idx}
                onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                className="py-4 cursor-pointer group"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between text-left gap-4 cursor-pointer"
                >
                  <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-zinc-400 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none shrink-0 ${
                      isOpen ? 'rotate-180 text-indigo-600 dark:text-indigo-400' : ''
                    }`}
                  />
                </button>
                <div
                  aria-hidden={!isOpen}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden min-h-0">
                    <p
                      className={`pt-3 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed pr-8 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                        isOpen ? 'translate-y-0' : '-translate-y-1'
                      }`}
                    >
                      {faq.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
