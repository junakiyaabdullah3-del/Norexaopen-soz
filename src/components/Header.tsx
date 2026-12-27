import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { PageRoute } from '../types.ts';
import { NexoraLogo } from './NexoraLogo.tsx';

interface HeaderProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute, sectionId?: string) => void;
  onOpenContactPopup: () => void;
}

export function Header({ currentRoute, onNavigate, onOpenContactPopup }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLink = (route: PageRoute, sectionId?: string) => {
    setMenuOpen(false);
    onNavigate(route, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 h-[62px] bg-white/78 backdrop-blur-xl border-b border-white/80 shadow-[0_6px_24px_-16px_rgba(11,29,68,0.18)]">
      <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand logo */}
        <button
          type="button"
          onClick={() => handleLink('home')}
          className="flex items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D6BFF] rounded-xl cursor-pointer whitespace-nowrap shrink-0"
          aria-label="NEXORA home"
        >
          <NexoraLogo compact />
        </button>

        {/* Zone 2: Clean desktop links */}
        <nav
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          aria-label="Primary navigation"
        >
          <button
            type="button"
            onClick={() => handleLink('home', 'services')}
            className="hover:text-[#0B172E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Services
          </button>
          <button
            type="button"
            onClick={() => handleLink('home', 'products')}
            className="hover:text-[#0B172E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Products
          </button>
          <button
            type="button"
            onClick={() => handleLink('home', 'reviews')}
            className="hover:text-[#0B172E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Reviews
          </button>
          <button
            type="button"
            onClick={() => handleLink('start')}
            className={`hover:text-[#0B172E] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentRoute === 'start' ? 'text-[#1D6BFF] font-semibold' : ''
            }`}
          >
            Start a Project
          </button>
        </nav>

        {/* Zone 3: Contact Us + Menu */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenContactPopup}
            className="min-h-[40px] px-4 rounded-full bg-[#0B2358] hover:bg-[#1D6BFF] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 shadow-sm cursor-pointer"
          >
            Contact Us
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="min-w-[40px] min-h-[40px] rounded-full bg-white/80 hover:bg-white border border-slate-200/80 text-[#0B172E] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Slide-down frosted glass navigation sheet */}
      {menuOpen ? (
        <div className="fixed inset-x-0 top-[62px] z-50 px-4 pt-2 pb-6">
          <div
            className="fixed inset-0 top-[62px] bg-[#0B172E]/25 backdrop-blur-[2px]"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <nav
            aria-label="Full navigation menu"
            className="relative max-w-md ml-auto mr-0 md:mr-4 glass-card-strong rounded-3xl p-4 space-y-1 animate-modal-in"
          >
            {[
              { label: 'Home', action: () => handleLink('home') },
              { label: 'About NEXORA', action: () => handleLink('home', 'about') },
              { label: 'What We Build (01–05)', action: () => handleLink('home', 'services') },
              { label: 'Products & Browser Tools', action: () => handleLink('home', 'products') },
              { label: 'Built for Real Counters', action: () => handleLink('home', 'reviews') },
              { label: 'Start a Project Page', action: () => handleLink('start') },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.action}
                className="w-full min-h-[44px] px-4 rounded-2xl text-left text-sm font-semibold text-[#0B172E] hover:bg-[#1D6BFF]/8 hover:text-[#1D6BFF] transition-colors flex items-center justify-between cursor-pointer"
              >
                <span>{item.label}</span>
              </button>
            ))}

            <div className="border-t border-slate-200/80 my-2 pt-2 grid grid-cols-3 gap-1">
              {(
                [
                  { route: 'terms', label: 'Terms' },
                  { route: 'privacy', label: 'Privacy' },
                  { route: 'refunds', label: 'Refunds' },
                ] as const
              ).map((legal) => (
                <button
                  key={legal.route}
                  type="button"
                  onClick={() => handleLink(legal.route)}
                  className="min-h-[40px] rounded-xl text-xs font-medium text-slate-600 hover:text-[#0B172E] hover:bg-slate-100/80 transition-colors cursor-pointer"
                >
                  {legal.label}
                </button>
              ))}
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
