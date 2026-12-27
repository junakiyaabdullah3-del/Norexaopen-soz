import { ArrowUpRight, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { SITE_CONFIG } from '../data/site.ts';
import type { PageRoute } from '../types.ts';
import { NexoraLogo } from './NexoraLogo.tsx';

interface FooterProps {
  onNavigate: (route: PageRoute, sectionId?: string) => void;
  onOpenContactPopup: () => void;
  onNotify: (msg: string) => void;
}

export function Footer({ onNavigate, onOpenContactPopup, onNotify }: FooterProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleSocialClick = async (key: string, label: string, href: string, configured: boolean) => {
    if (configured && href) {
      window.open(href, '_blank', 'noopener,noreferrer');
      return;
    }
    if (key === 'email') {
      try {
        await navigator.clipboard.writeText(SITE_CONFIG.email);
        setCopiedEmail(true);
        setTimeout(() => setCopiedEmail(false), 2000);
        onNotify(`Placeholder email copied (${SITE_CONFIG.email}). Update SITE_CONFIG.email in src/data/site.ts with your live address.`);
      } catch {
        onOpenContactPopup();
      }
      return;
    }
    onNotify(`${label} link is not connected yet. Add your live ${label} URL inside src/data/site.ts.`);
  };

  return (
    <footer className="mt-8 border-t border-slate-200/80 bg-white/75 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-24 sm:pb-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-slate-200/80">
          {/* Brand column */}
          <div className="md:col-span-5 space-y-3">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="cursor-pointer inline-flex"
              aria-label="NEXORA home"
            >
              <NexoraLogo />
            </button>
            <p className="text-sm text-slate-600 leading-relaxed max-w-sm">
              {SITE_CONFIG.tagline}
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenContactPopup}
                className="min-h-[40px] px-4 rounded-full bg-[#0B2358] hover:bg-[#1D6BFF] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Start a Project
              </button>
              <button
                type="button"
                onClick={() => void handleSocialClick('email', 'Email', '', false)}
                className="min-h-[40px] px-4 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedEmail ? 'Email Copied' : 'Copy Email'}
              </button>
            </div>
          </div>

          {/* Page links */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-bold tracking-[0.12em] uppercase text-slate-500">
              Pages
            </h3>
            <ul className="space-y-2 text-sm text-slate-700">
              <li>
                <button type="button" onClick={() => onNavigate('home')} className="hover:text-[#1D6BFF] transition-colors cursor-pointer">
                  Home
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('home', 'services')} className="hover:text-[#1D6BFF] transition-colors cursor-pointer">
                  What we build
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('home', 'products')} className="hover:text-[#1D6BFF] transition-colors cursor-pointer">
                  Products & tools
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('home', 'reviews')} className="hover:text-[#1D6BFF] transition-colors cursor-pointer">
                  Reviews
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('start')} className="hover:text-[#1D6BFF] transition-colors cursor-pointer">
                  Start a Project
                </button>
              </li>
            </ul>
          </div>

          {/* Social links */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-bold tracking-[0.12em] uppercase text-slate-500">
              Social
            </h3>
            <ul className="space-y-2 text-sm text-slate-700">
              {SITE_CONFIG.socialLinks.map((social) => (
                <li key={social.key}>
                  <button
                    type="button"
                    onClick={() =>
                      void handleSocialClick(social.key, social.label, social.href, social.configured)
                    }
                    className="inline-flex items-center gap-1 hover:text-[#1D6BFF] transition-colors cursor-pointer"
                  >
                    <span>{social.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal links */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-bold tracking-[0.12em] uppercase text-slate-500">
              Legal
            </h3>
            <ul className="space-y-2 text-sm text-slate-700">
              <li>
                <button type="button" onClick={() => onNavigate('terms')} className="hover:text-[#1D6BFF] transition-colors cursor-pointer">
                  Terms
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('privacy')} className="hover:text-[#1D6BFF] transition-colors cursor-pointer">
                  Privacy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('refunds')} className="hover:text-[#1D6BFF] transition-colors cursor-pointer">
                  Refunds
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} NEXORA. All rights reserved.</p>
          <p>Free PDF & image tools run locally in your browser.</p>
        </div>
      </div>
    </footer>
  );
}
