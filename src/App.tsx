import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  FileText,
  ImageIcon,
  MessageCircle,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AssistantWidget } from './components/AssistantWidget.tsx';
import { Footer } from './components/Footer.tsx';
import { Header } from './components/Header.tsx';
import { LegalPage } from './components/LegalPages.tsx';
import { ProductsSection } from './components/ProductsSection.tsx';
import { ProgressRing } from './components/ProgressRing.tsx';
import { ReviewsSection } from './components/ReviewsSection.tsx';
import { ScrollFadeText, ScrollReveal } from './components/ScrollReveal.tsx';
import { StartProjectForm } from './components/StartProjectForm.tsx';
import {
  ABOUT_STATEMENT,
  HERO_FACTS,
  SERVICES,
  TRUE_STAT_CARDS,
} from './data/site.ts';
import type { PageRoute, ProjectType } from './types.ts';

function parseRouteFromHash(): PageRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').split('?')[0].toLowerCase();
  if (hash === 'start' || hash === 'privacy' || hash === 'terms' || hash === 'refunds') {
    return hash;
  }
  return 'home';
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>(() => parseRouteFromHash());
  const [openAccordion, setOpenAccordion] = useState<string>('01');
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [preselectedType, setPreselectedType] = useState<ProjectType>('Custom Software');
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const statsTrackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onHashChange = () => setRoute(parseRouteFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const navigate = (nextRoute: PageRoute, sectionId?: string) => {
    setRoute(nextRoute);
    if (nextRoute === 'home') {
      window.history.pushState(null, '', sectionId ? `#${sectionId}` : '#/');
      if (sectionId) {
        window.setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      window.history.pushState(null, '', `#/${nextRoute}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openProjectPopup = (type: ProjectType = 'Custom Software') => {
    setPreselectedType(type);
    setContactModalOpen(true);
  };

  const openProjectPage = (type: ProjectType = 'Custom Software') => {
    setPreselectedType(type);
    navigate('start');
  };

  const scrollStats = (dir: -1 | 1) => {
    const track = statsTrackRef.current;
    if (!track) return;
    track.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen ambient-page-bg text-[#0B172E] flex flex-col">
      {/* 1. Sticky Header: logo, "Contact Us", menu */}
      <Header
        currentRoute={route}
        onNavigate={navigate}
        onOpenContactPopup={() => openProjectPopup()}
      />

      <main className="flex-1">
        {route === 'start' ? (
          /* Separate "Start a Project" page (NOT a section on the home page) */
          <section className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="min-h-[40px] px-4 rounded-full bg-white border border-slate-200 text-sm font-semibold text-[#0B172E] inline-flex items-center gap-2 hover:bg-slate-50 transition-colors cursor-pointer mb-8"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </button>

            <div className="nexora-blue-gradient rounded-[32px] p-6 sm:p-10 text-white mb-6 shadow-[0_24px_56px_-28px_rgba(11,35,88,0.5)]">
              <p className="text-xs font-semibold tracking-[0.16em] uppercase text-blue-200 mb-2">
                Start a Project
              </p>
              <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-[-0.03em] leading-[1.08]">
                Tell us what you want to{' '}
                <span className="font-serif-accent font-semibold text-[#8FD0FF]">build.</span>
              </h1>
              <p className="text-sm sm:text-base text-blue-100 mt-3 max-w-xl leading-relaxed">
                Share a clear 30+ character brief below. We review every detail before replying with
                an honest scope and timeline—no obligation or automated spam.
              </p>
            </div>

            <div className="glass-card-strong rounded-[32px] p-6 sm:p-10">
              <StartProjectForm
                key={preselectedType}
                initialProjectType={preselectedType}
                onNavigate={navigate}
              />
            </div>
          </section>
        ) : route === 'privacy' || route === 'terms' || route === 'refunds' ? (
          <LegalPage page={route} onBack={navigate} />
        ) : (
          /* HOME PAGE — EXACT REQUESTED SECTION ORDER */
          <>
            {/* 2. Blue Hero with two buttons and a thin line with short facts below */}
            <section className="px-3 sm:px-6 pt-3 sm:pt-5">
              <div className="max-w-6xl mx-auto nexora-blue-gradient relative rounded-[32px] sm:rounded-[40px] px-6 sm:px-10 lg:px-14 pt-12 sm:pt-16 pb-8 sm:pb-10 text-white overflow-hidden shadow-[0_32px_70px_-32px_rgba(8,29,76,0.62)]">
                {/* Subtle curved frosted decorative arc */}
                <svg
                  className="pointer-events-none absolute -right-24 -top-24 w-[480px] h-[480px] opacity-25"
                  viewBox="0 0 400 400"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="200" cy="200" r="150" stroke="white" strokeWidth="1.5" strokeDasharray="6 8" />
                  <circle cx="200" cy="200" r="105" stroke="#8FD0FF" strokeWidth="1" />
                </svg>

                <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
                  {/* Left Hero Copy */}
                  <div className="lg:col-span-7 space-y-6">
                    <p className="inline-block text-[11px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-[#BEE0FF] border-b border-white/30 pb-1.5">
                      WHERE DESIGN MEETS CODE
                    </p>

                    <h1 className="font-display font-extrabold text-[clamp(2.55rem,6.5vw,4.75rem)] leading-[1.02] tracking-[-0.04em] text-white">
                      SOFTWARE THAT{' '}
                      <span className="font-serif-accent font-semibold text-[#8FD0FF] tracking-[-0.01em]">
                        matters.
                      </span>
                    </h1>

                    <p className="text-sm sm:text-lg text-blue-100/95 max-w-xl leading-relaxed">
                      Custom software, Android apps, and mobile-first websites crafted with
                      clarity—plus free, private PDF and image tools running right inside your
                      browser.
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => openProjectPage('Custom Software')}
                        className="min-h-[48px] px-7 rounded-full bg-white hover:bg-[#EAF4FF] text-[#0B2358] text-sm font-bold inline-flex items-center gap-2 shadow-lg shadow-slate-950/20 transition-all cursor-pointer"
                      >
                        Start a Project
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('home', 'products')}
                        className="min-h-[48px] px-7 rounded-full glass-pill-dark hover:bg-white/22 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        See Our Works
                      </button>
                    </div>
                  </div>

                  {/* Right Interactive Glassmorphism + Maximalism Preview Cluster */}
                  <div className="lg:col-span-5 grid grid-cols-2 gap-3.5 items-stretch">
                    <button
                      type="button"
                      onClick={() => navigate('home', 'products')}
                      className="glass-on-blue rounded-3xl p-4 text-left hover:bg-white/20 transition-all cursor-pointer col-span-2 flex items-center justify-between gap-4 animate-float-slow"
                    >
                      <div className="space-y-1">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-100">
                          Browser Privacy
                        </p>
                        <p className="font-display font-extrabold text-2xl text-white tabular-nums">
                          0 bytes uploaded
                        </p>
                        <p className="text-xs text-blue-100/90">
                          PDF & image tools process directly on your device
                        </p>
                      </div>
                      <ProgressRing
                        percent={100}
                        size={60}
                        strokeWidth={6}
                        color="#7CC4FF"
                        trackColor="rgba(255,255,255,0.2)"
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate('home', 'products')}
                      className="rounded-3xl p-4 text-left bg-[#F97316] hover:bg-[#EA580C] text-white shadow-lg shadow-orange-900/25 transition-all cursor-pointer flex flex-col justify-between min-h-[132px]"
                    >
                      <div className="w-9 h-9 rounded-xl bg-white/22 flex items-center justify-center">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-display font-bold text-base">PDF Tools</p>
                        <p className="text-[11px] text-orange-100">Merge & split live</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate('home', 'products')}
                      className="rounded-3xl p-4 text-left bg-[#0D9488] hover:bg-[#0F766E] text-white shadow-lg shadow-teal-950/30 transition-all cursor-pointer flex flex-col justify-between min-h-[132px]"
                    >
                      <div className="w-9 h-9 rounded-xl bg-white/22 flex items-center justify-center">
                        <ImageIcon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-display font-bold text-base">Image Tools</p>
                        <p className="text-[11px] text-teal-100">Compress & resize</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setAssistantOpen(true)}
                      className="glass-on-blue rounded-2xl p-3.5 text-left hover:bg-white/20 transition-all cursor-pointer col-span-2 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-white text-[#0B2358] flex items-center justify-center shrink-0">
                          <MessageCircle className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">NEXORA Assistant</p>
                          <p className="text-[11px] text-blue-100 truncate">
                            English · Hindi · Urdu · Hinglish
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-blue-100 shrink-0" />
                    </button>
                  </div>
                </div>

                {/* Thin hairline with short honest facts */}
                <div className="relative mt-10 pt-5 border-t border-white/20 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-blue-100/95">
                  {HERO_FACTS.map((fact, idx) => (
                    <span key={fact} className="inline-flex items-center gap-4">
                      <span>{fact}</span>
                      {idx < HERO_FACTS.length - 1 ? (
                        <span className="text-white/35" aria-hidden="true">
                          ·
                        </span>
                      ) : null}
                    </span>
                  ))}
                </div>
              </div>
            </section>

            {/* 3. About: scroll-fading large text */}
            <section id="about" className="max-w-5xl mx-auto px-4 sm:px-6 py-20 sm:py-28 scroll-mt-20">
              <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#1D6BFF] mb-5">
                About NEXORA
              </p>
              <ScrollFadeText
                text={ABOUT_STATEMENT}
                className="font-display font-bold text-[clamp(1.65rem,4.1vw,3.15rem)] leading-[1.2] tracking-[-0.03em]"
              />
            </section>

            {/* 4. Swipeable Stat/Info Cards (ONLY true facts about NEXORA & tools) */}
            <section id="facts" className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 sm:pb-24">
              <ScrollReveal>
                <div className="flex items-end justify-between gap-4 mb-6">
                  <div>
                    <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#1D6BFF] mb-2">
                      Honest Facts Only
                    </p>
                    <h2 className="font-display font-extrabold text-2xl sm:text-3xl tracking-[-0.03em] text-[#0B172E]">
                      Swipe what makes it{' '}
                      <span className="font-serif-accent font-semibold text-[#1D6BFF]">real.</span>
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => scrollStats(-1)}
                      aria-label="Scroll facts left"
                      className="w-10 h-10 rounded-full bg-white border border-slate-200 hover:bg-[#0B2358] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollStats(1)}
                      aria-label="Scroll facts right"
                      className="w-10 h-10 rounded-full bg-white border border-slate-200 hover:bg-[#0B2358] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div
                  ref={statsTrackRef}
                  className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-3 -mx-4 px-4 sm:mx-0 sm:px-0"
                >
                  {TRUE_STAT_CARDS.map((card) => (
                    <article
                      key={card.id}
                      className="glass-card rounded-[28px] p-6 min-w-[270px] sm:min-w-[300px] lg:min-w-[310px] snap-start flex flex-col justify-between gap-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="font-display font-extrabold text-4xl tracking-[-0.04em] text-[#0B172E] tabular-nums">
                          {card.value}
                        </span>
                        <ProgressRing
                          percent={card.ringPercent}
                          size={50}
                          strokeWidth={5}
                          color={card.ringColor}
                        />
                      </div>

                      <div className="space-y-2">
                        <h3 className="font-display font-bold text-lg text-[#0B172E]">
                          {card.label}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed">{card.detail}</p>
                        <p className="text-xs font-semibold text-slate-500 pt-2 border-t border-slate-200/70">
                          {card.note}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </ScrollReveal>
            </section>

            {/* 5. "What we build" Accordion 01–05 */}
            <section id="services" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 scroll-mt-20">
              <ScrollReveal>
                <div className="mb-8 sm:mb-10">
                  <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#1D6BFF] mb-2">
                    Capabilities
                  </p>
                  <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-[-0.03em] text-[#0B172E]">
                    What we{' '}
                    <span className="font-serif-accent font-semibold text-[#1D6BFF]">build.</span>
                  </h2>
                </div>

                <div className="space-y-3">
                  {SERVICES.map((svc) => {
                    const isOpen = openAccordion === svc.number;
                    return (
                      <div
                        key={svc.number}
                        className={`rounded-3xl transition-all duration-200 overflow-hidden ${
                          isOpen ? 'glass-card-strong' : 'glass-card hover:bg-white/90'
                        }`}
                      >
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpenAccordion(isOpen ? '' : svc.number)}
                          className="w-full px-5 sm:px-7 py-5 sm:py-6 flex items-center justify-between gap-4 text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-4 sm:gap-6 min-w-0">
                            <span
                              className="w-11 h-11 rounded-2xl font-display font-extrabold text-sm flex items-center justify-center shrink-0 tabular-nums text-white"
                              style={{ backgroundColor: svc.accentColor }}
                            >
                              {svc.number}
                            </span>
                            <div className="min-w-0">
                              <h3 className="font-display font-bold text-lg sm:text-2xl tracking-[-0.02em] text-[#0B172E]">
                                {svc.title}
                              </h3>
                              <p className="text-xs sm:text-sm text-slate-500 truncate sm:whitespace-normal">
                                {svc.tagline}
                              </p>
                            </div>
                          </div>

                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
                              isOpen ? 'bg-[#0B2358] text-white rotate-180' : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            <ChevronDown className="w-5 h-5" />
                          </div>
                        </button>

                        {isOpen ? (
                          <div className="px-5 sm:px-7 pb-6 pt-1 sm:pl-[92px] space-y-5 animate-modal-in">
                            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                              {svc.description}
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-[#0B172E]">
                              {svc.deliverables.map((item) => (
                                <div key={item} className="flex items-center gap-2">
                                  <span
                                    className="w-1.5 h-1.5 rounded-full shrink-0"
                                    style={{ backgroundColor: svc.accentColor }}
                                    aria-hidden="true"
                                  />
                                  <span>{item}</span>
                                </div>
                              ))}
                            </div>

                            <div className="flex flex-wrap gap-2.5 pt-1">
                              <button
                                type="button"
                                onClick={() => openProjectPage(svc.title)}
                                className="min-h-[42px] px-5 rounded-full bg-[#0B2358] hover:bg-[#1D6BFF] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                              >
                                Start a {svc.title} Project
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openProjectPopup(svc.title)}
                                className="min-h-[42px] px-5 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-[#0B172E] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                              >
                                Open Quick Popup
                              </button>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </ScrollReveal>
            </section>

            {/* 6. "Products we shipped" Carousel with Arrows + Live Working Browser Tools */}
            <ProductsSection onOpenProjectPopup={openProjectPopup} />

            {/* 7. "Built for real counters" Review Cards (only real reviews) */}
            <ReviewsSection />

            {/* 8. "Have an idea? Let's ship it." Blue CTA Box */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-16">
              <ScrollReveal>
                <div className="nexora-blue-gradient rounded-[32px] sm:rounded-[40px] px-6 sm:px-12 py-12 sm:py-16 text-white text-center relative overflow-hidden shadow-[0_28px_64px_-28px_rgba(11,35,88,0.58)]">
                  <div className="relative max-w-2xl mx-auto space-y-5">
                    <h2 className="font-display font-extrabold text-3xl sm:text-5xl tracking-[-0.03em] leading-[1.08]">
                      Have an idea? Let&apos;s{' '}
                      <span className="font-serif-accent font-semibold text-[#8FD0FF]">
                        ship it.
                      </span>
                    </h2>
                    <p className="text-sm sm:text-lg text-blue-100 leading-relaxed">
                      Tell us what you are building in a quick brief—either on our dedicated project
                      page or right inside a popup form.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => openProjectPage('Custom Software')}
                        className="min-h-[48px] px-7 rounded-full bg-white hover:bg-[#EAF4FF] text-[#0B2358] text-sm font-bold inline-flex items-center gap-2 shadow-lg transition-colors cursor-pointer"
                      >
                        Start a Project
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openProjectPopup('Custom Software')}
                        className="min-h-[48px] px-7 rounded-full glass-pill-dark hover:bg-white/22 text-white text-sm font-semibold transition-colors cursor-pointer"
                      >
                        Open Popup Form
                      </button>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            </section>
          </>
        )}
      </main>

      {/* 9. Footer: logo, short line, Page links, Social links, Terms, Privacy, Refunds */}
      <Footer
        onNavigate={navigate}
        onOpenContactPopup={() => openProjectPopup()}
        onNotify={showToast}
      />

      {/* Reusable "Start a Project" Popup Modal */}
      {contactModalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#0B172E]/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-popup-title"
        >
          <div
            className="fixed inset-0"
            onClick={() => setContactModalOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-full sm:max-w-2xl glass-card-strong rounded-t-3xl sm:rounded-3xl p-5 sm:p-7 max-h-[92vh] overflow-y-auto animate-modal-in">
            <div className="flex items-start justify-between gap-3 mb-5 pb-4 border-b border-slate-200/80">
              <div>
                <h2 id="project-popup-title" className="font-display font-extrabold text-2xl text-[#0B172E]">
                  Start Your{' '}
                  <span className="font-serif-accent font-semibold text-[#1D6BFF]">Project.</span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Quick popup brief—or switch to the full Start a Project page anytime.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close project popup"
                onClick={() => setContactModalOpen(false)}
                className="w-10 h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600 shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <StartProjectForm
              key={`popup-${preselectedType}`}
              initialProjectType={preselectedType}
              compact
              onNavigate={(target) => {
                setContactModalOpen(false);
                navigate(target);
              }}
            />
          </div>
        </div>
      ) : null}

      {/* Floating toast notification */}
      {toast ? (
        <div
          role="status"
          className="fixed bottom-20 left-4 right-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 z-50 max-w-md px-4 py-3 rounded-2xl bg-[#0B172E] text-white text-xs font-medium shadow-xl text-center animate-modal-in"
        >
          {toast}
        </div>
      ) : null}

      {/* Floating "NEXORA Assistant" button on every screen */}
      <AssistantWidget open={assistantOpen} onToggle={setAssistantOpen} />
    </div>
  );
}
