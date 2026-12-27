import { ArrowLeft } from 'lucide-react';
import type { PageRoute } from '../types.ts';

interface LegalPageProps {
  page: 'privacy' | 'terms' | 'refunds';
  onBack: (route: PageRoute) => void;
}

const CONTENT = {
  privacy: {
    kicker: 'Legal · Privacy',
    title: 'Privacy Policy',
    accent: 'clearly.',
    updated: 'Last updated: December 2026',
    sections: [
      {
        heading: '1. Browser Tools Never Upload Your Files',
        body: 'NEXORA PDF Tools (merge and split) and Image Tools (compress and resize) execute completely inside your own web browser memory. Your documents and photos are never sent to our servers or stored anywhere online.',
      },
      {
        heading: '2. Project Inquiry Form Data',
        body: 'When you submit the Start a Project form, we store the details you provide (name, email, phone/WhatsApp, project type, delivery speed, budget, description, and optional links) solely to respond to your request and prepare a project scope.',
      },
      {
        heading: '3. Reviews & Assistant Messages',
        body: 'Submitted reviews display the name, optional business/city, rating, service selected, and comment you voluntarily enter. Messages sent to the NEXORA Assistant are relayed through our server to the Gemini API to generate your reply.',
      },
      {
        heading: '4. Your Data Choices',
        body: 'You may request updates or removal of any inquiry or review you submitted by reaching out through the Contact Us button on this website.',
      },
    ],
  },
  terms: {
    kicker: 'Legal · Terms',
    title: 'Terms of Use',
    accent: 'fairly.',
    updated: 'Last updated: December 2026',
    sections: [
      {
        heading: '1. Free Browser Utilities',
        body: 'Our PDF and Image tools are provided free of charge for personal and business use. Please always verify output files and keep backups of important original documents before replacing them.',
      },
      {
        heading: '2. Project Scoping & Deliverables',
        body: 'Submitting the Start a Project form does not create a binding contract or charge you. Every custom software, Android app, website, UI/UX, or maintenance engagement starts only after written approval of scope, timeline, and pricing.',
      },
      {
        heading: '3. Honest Reviews Policy',
        body: 'Only genuine reviews from real users and clients are permitted. We reserve the right to remove spam, abusive language, or fabricated submissions.',
      },
      {
        heading: '4. AI Assistant Guidance',
        body: 'Replies from the NEXORA Assistant are informational only. Final project estimates, schedules, and agreements are always confirmed directly by our team.',
      },
    ],
  },
  refunds: {
    kicker: 'Legal · Refunds',
    title: 'Refund Policy',
    accent: 'honestly.',
    updated: 'Last updated: December 2026',
    sections: [
      {
        heading: '1. Browser Tools',
        body: 'NEXORA PDF Tools and Image Tools are free to use on this site, so no payments or refunds apply to them.',
      },
      {
        heading: '2. Custom Project Deposits',
        body: 'For paid development work (software, apps, websites, design, or maintenance), milestone payments and cancellation terms are specified clearly in your individual written proposal before work begins.',
      },
      {
        heading: '3. Work Not Yet Started',
        body: 'If you cancel a scheduled phase before work begins on that milestone, unused advance funds are refunded after deducting any third-party licenses or services explicitly purchased on your behalf.',
      },
      {
        heading: '4. Delivered Milestones',
        body: 'Completed and approved milestones—or work already delivered according to the agreed brief—are generally non-refundable. If anything falls short of the written scope, we fix it before closing the milestone.',
      },
    ],
  },
} as const;

export function LegalPage({ page, onBack }: LegalPageProps) {
  const doc = CONTENT[page];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <button
        type="button"
        onClick={() => onBack('home')}
        className="min-h-[40px] px-4 rounded-full bg-white border border-slate-200 text-sm font-semibold text-[#0B172E] inline-flex items-center gap-2 hover:bg-slate-50 transition-colors cursor-pointer mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </button>

      <div className="glass-card-strong rounded-3xl p-6 sm:p-10 space-y-8">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#1D6BFF] mb-2">
            {doc.kicker}
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-[-0.03em] text-[#0B172E]">
            {doc.title}{' '}
            <span className="font-serif-accent font-semibold text-[#1D6BFF]">{doc.accent}</span>
          </h1>
          <p className="text-xs text-slate-500 mt-2">{doc.updated}</p>
        </div>

        <div className="space-y-6">
          {doc.sections.map((section) => (
            <div key={section.heading} className="pb-6 border-b border-slate-200/70 last:border-b-0 last:pb-0">
              <h2 className="font-display font-bold text-lg text-[#0B172E] mb-2">
                {section.heading}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{section.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
