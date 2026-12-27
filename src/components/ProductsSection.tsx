import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Columns2,
  FileText,
  Image as ImageIcon,
  IndianRupee,
  Newspaper,
  Pause,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ProjectType, ToolKey } from '../types.ts';
import { ScrollReveal } from './ScrollReveal.tsx';
import { ImageToolPanel } from './tools/ImageToolPanel.tsx';
import { JournalPanel } from './tools/JournalPanel.tsx';
import { NexBillPanel } from './tools/NexBillPanel.tsx';
import { PdfToolPanel } from './tools/PdfToolPanel.tsx';

interface ProductsSectionProps {
  onOpenProjectPopup?: (projectType: ProjectType) => void;
}

interface ProductCardDef {
  id: string;
  status: string;
  title: string;
  description: string;
  meta: string;
  ctaLabel: string;
  bannerStyle: string;
  accentText: string;
  icon: 'pdf' | 'image' | 'bill' | 'journal' | 'canvas' | 'route';
  toolKey?: ToolKey;
  comingSoon?: boolean;
}

const TOOL_ORDER: ToolKey[] = ['pdf', 'image', 'bill', 'journal'];
const TOOL_CYCLE_MS = 5500;

const PRODUCT_CARDS: ProductCardDef[] = [
  {
    id: 'pdf-tools',
    status: 'LIVE',
    title: 'PDF Tools',
    description:
      'Merge multiple PDFs in custom order, or split and extract exact pages right inside your browser with zero uploads.',
    meta: 'Merge · Split · Private',
    ctaLabel: 'Open PDF Tools',
    bannerStyle:
      'linear-gradient(145deg, #f97316 0%, #ea580c 52%, #b9380b 100%)',
    accentText: 'text-[#C2410C]',
    icon: 'pdf',
    toolKey: 'pdf',
  },
  {
    id: 'image-tools',
    status: 'LIVE',
    title: 'Image Tools',
    description:
      'Compress photos, resize pixel dimensions, lock aspect ratios, and export WebP, JPEG, or PNG with live size comparison.',
    meta: 'Compress · Resize · Batch',
    ctaLabel: 'Open Image Tools',
    bannerStyle:
      'linear-gradient(145deg, #14b8a6 0%, #0d9488 52%, #0b5d66 100%)',
    accentText: 'text-[#0F766E]',
    icon: 'image',
    toolKey: 'image',
  },
  {
    id: 'nexbill',
    status: 'LIVE DEMO',
    title: 'NexBill',
    description:
      'Quick GST billing preview for shop counters—add items, compute CGST/SGST live, include a UPI ID note, and copy a WhatsApp slip.',
    meta: 'GST Billing · WhatsApp · Print Slip',
    ctaLabel: 'Open NexBill',
    bannerStyle:
      'linear-gradient(145deg, #1d6bff 0%, #1659e0 55%, #0a3c9e 100%)',
    accentText: 'text-[#1D6BFF]',
    icon: 'bill',
    toolKey: 'bill',
  },
  {
    id: 'nexora-journal',
    status: 'LIVE',
    title: 'NEXORA Journal',
    description:
      'Product updates and short engineering notes from NEXORA — clean, fast, and completely ad-free.',
    meta: 'Product Notes · No Ads · Clean Read',
    ctaLabel: 'Read NEXORA Journal',
    bannerStyle:
      'linear-gradient(145deg, #6366f1 0%, #4338ca 52%, #312e81 100%)',
    accentText: 'text-indigo-700',
    icon: 'journal',
    toolKey: 'journal',
  },
  {
    id: 'nexcanvas',
    status: 'COMING SOON',
    title: 'NexCanvas',
    description:
      'A new NEXORA visual utility is in the works. Clean layouts, quick exports, something useful — launching soon.',
    meta: 'In Development',
    ctaLabel: 'Launching soon',
    bannerStyle:
      'linear-gradient(145deg, #3f4a5c 0%, #2b3443 58%, #1d2430 100%)',
    accentText: 'text-slate-500',
    icon: 'canvas',
    comingSoon: true,
  },
  {
    id: 'routedeck',
    status: 'COMING SOON',
    title: 'RouteDeck',
    description:
      'Booking and transport operations, simplified. Our next platform is currently being built — stay tuned for launch.',
    meta: 'In Development',
    ctaLabel: 'Launching soon',
    bannerStyle:
      'linear-gradient(145deg, #144a85 0%, #0d3a6d 58%, #072347 100%)',
    accentText: 'text-slate-500',
    icon: 'route',
    comingSoon: true,
  },
];

const TOOL_ACCENT_COLOR: Record<ToolKey, string> = {
  pdf: '#EA580C',
  image: '#0D9488',
  bill: '#1D6BFF',
  journal: '#4F46E5',
};

function renderCardIcon(icon: ProductCardDef['icon']) {
  switch (icon) {
    case 'pdf':
      return <FileText className="w-7 h-7 text-white" />;
    case 'image':
      return <ImageIcon className="w-7 h-7 text-white" />;
    case 'bill':
      return <IndianRupee className="w-7 h-7 text-white" />;
    case 'journal':
      return <span className="font-display font-extrabold text-2xl text-white">Aa</span>;
    case 'canvas':
      return <Columns2 className="w-7 h-7 text-white" />;
    case 'route':
      return <ArrowLeftRight className="w-7 h-7 text-white" />;
  }
}

export function ProductsSection({ onOpenProjectPopup }: ProductsSectionProps) {
  const [activeTool, setActiveTool] = useState<ToolKey>('pdf');
  const [autoPlay, setAutoPlay] = useState(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [userInteracting, setUserInteracting] = useState(false);
  const [progressKey, setProgressKey] = useState(0);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const workbenchRef = useRef<HTMLDivElement | null>(null);

  const scrollHorizontalToCard = (tool: ToolKey) => {
    const track = trackRef.current;
    if (!track) return;
    const cardIdx = PRODUCT_CARDS.findIndex((c) => c.toolKey === tool);
    if (cardIdx < 0) return;
    const child = track.children[cardIdx] as HTMLElement | undefined;
    if (child) {
      // Scroll ONLY the horizontal carousel track, never hijacking vertical page scroll
      track.scrollTo({ left: Math.max(0, child.offsetLeft - 16), behavior: 'smooth' });
    }
  };

  // Auto-cycle live tools one after another (stops cleanly on pause or user interaction)
  useEffect(() => {
    if (!autoPlay || userInteracting) return;

    const timer = window.setInterval(() => {
      setActiveTool((prev) => {
        const nextIndex = (TOOL_ORDER.indexOf(prev) + 1) % TOOL_ORDER.length;
        const nextTool = TOOL_ORDER[nextIndex];
        scrollHorizontalToCard(nextTool);
        return nextTool;
      });
      setProgressKey((k) => k + 1);
    }, TOOL_CYCLE_MS);

    return () => window.clearInterval(timer);
  }, [autoPlay, userInteracting]);

  const handleManualSelect = (tool: ToolKey, scrollVertical: boolean) => {
    setActiveTool(tool);
    setAutoPlay(false); // Pause auto-cycle once user intentionally picks a tool
    setProgressKey((k) => k + 1);
    scrollHorizontalToCard(tool);
    if (scrollVertical) {
      workbenchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollTrack = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * 340, behavior: 'smooth' });
  };

  const toggleAutoPlay = () => {
    setAutoPlay((prev) => {
      const next = !prev;
      if (next) {
        setUserInteracting(false);
        setProgressKey((k) => k + 1);
      }
      return next;
    });
  };

  const isCycling = autoPlay && !userInteracting;

  return (
    <section id="products" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 scroll-mt-20">
      <ScrollReveal>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#1D6BFF] mb-2">
              Live Tools & Upcoming Builds
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-[-0.03em] text-[#0B172E]">
              Products we{' '}
              <span className="font-serif-accent font-semibold text-[#1D6BFF]">shipped.</span>
            </h2>
          </div>

          {/* Carousel arrows + Auto-cycle toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleAutoPlay}
              aria-pressed={autoPlay}
              className={`min-h-[44px] px-4 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                autoPlay
                  ? 'bg-[#0B2358] text-white border-[#0B2358]'
                  : 'bg-white text-[#0B172E] border-slate-200 hover:bg-slate-50'
              }`}
            >
              {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{autoPlay ? 'Auto' : 'Paused'}</span>
            </button>

            <button
              type="button"
              onClick={() => scrollTrack(-1)}
              aria-label="Previous product"
              className="w-11 h-11 rounded-full bg-white hover:bg-[#0B2358] text-[#0B172E] hover:text-white border border-slate-200/90 shadow-sm flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack(1)}
              aria-label="Next product"
              className="w-11 h-11 rounded-full bg-white hover:bg-[#0B2358] text-[#0B172E] hover:text-white border border-slate-200/90 shadow-sm flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Horizontal Carousel */}
        <div
          ref={trackRef}
          onMouseEnter={() => setUserInteracting(true)}
          onMouseLeave={() => setUserInteracting(false)}
          onTouchStart={() => setUserInteracting(true)}
          className="flex gap-4 sm:gap-5 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-3 -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          {PRODUCT_CARDS.map((card) => {
            const isActive = card.toolKey === activeTool;
            return (
              <article
                key={card.id}
                onClick={() => {
                  if (card.toolKey) {
                    handleManualSelect(card.toolKey, true);
                  } else {
                    onOpenProjectPopup?.('Custom Software');
                  }
                }}
                className={`w-[84vw] sm:w-[320px] lg:w-[340px] shrink-0 snap-start rounded-[28px] overflow-hidden bg-white border transition-all duration-200 cursor-pointer flex flex-col hover:-translate-y-1 shadow-[0_18px_40px_-24px_rgba(11,29,68,0.22)] ${
                  isActive ? 'border-[#1D6BFF] ring-2 ring-[#1D6BFF]/25' : 'border-slate-200/80'
                }`}
              >
                <div
                  className="relative h-[196px] p-5 flex items-center justify-center overflow-hidden"
                  style={{ background: card.bannerStyle }}
                >
                  <div
                    className="pointer-events-none absolute inset-0 opacity-15"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, rgba(255,255,255,0.6) 1px, transparent 1px)',
                      backgroundSize: '33.333% 100%',
                    }}
                    aria-hidden="true"
                  />

                  <span className="absolute top-4 left-4 text-[10px] font-extrabold tracking-[0.08em] uppercase bg-white text-[#0B172E] px-3 py-1.5 rounded-full shadow-sm">
                    {card.status}
                  </span>

                  <div className="relative w-24 h-24 rounded-[26px] bg-white/15 backdrop-blur-md border border-white/30 flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]">
                    {renderCardIcon(card.icon)}
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-2.5">
                    <h3 className="font-display font-extrabold text-[22px] tracking-[-0.025em] text-[#0B172E]">
                      {card.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{card.description}</p>
                    <p className="text-xs font-medium text-slate-500 pt-1">{card.meta}</p>
                  </div>

                  <div className="pt-1 flex items-center justify-between gap-2">
                    <span
                      className={`text-sm font-bold inline-flex items-center gap-1.5 ${card.accentText}`}
                    >
                      <span>{card.ctaLabel}</span>
                      {card.comingSoon ? null : <ArrowRight className="w-4 h-4" />}
                    </span>
                    {card.comingSoon ? (
                      <span className="text-xs font-semibold text-[#1D6BFF]">Ask us →</span>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Live Interactive Browser Workbench — auto-cycles cleanly through all 4 tools */}
        <div
          ref={workbenchRef}
          onMouseEnter={() => setUserInteracting(true)}
          onMouseLeave={() => setUserInteracting(false)}
          onFocusCapture={() => setAutoPlay(false)}
          onPointerDownCapture={(e) => {
            // Let users interact with inputs/buttons inside tool panel without switching away
            const target = e.target as HTMLElement;
            if (target.closest('[data-tool-content]')) {
              setAutoPlay(false);
            }
          }}
          className="mt-8 glass-card-strong rounded-[32px] overflow-hidden scroll-mt-24"
        >
          {/* Animated auto-cycle progress hairline */}
          <div className="h-1 w-full bg-slate-200/70 overflow-hidden" aria-hidden="true">
            {isCycling ? (
              <div
                key={`${activeTool}-${progressKey}`}
                className="h-full w-full origin-left"
                style={{
                  backgroundColor: TOOL_ACCENT_COLOR[activeTool],
                  animation: `nexora-progress ${TOOL_CYCLE_MS}ms linear forwards`,
                }}
              />
            ) : (
              <div
                className="h-full w-full opacity-40"
                style={{ backgroundColor: TOOL_ACCENT_COLOR[activeTool] }}
              />
            )}
          </div>

          <div className="p-4 sm:p-7">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-5 mb-5 border-b border-slate-200/80">
              <div className="flex items-center gap-1.5 p-1 rounded-full bg-slate-100 border border-slate-200/80 overflow-x-auto no-scrollbar max-w-full">
                <button
                  type="button"
                  onClick={() => handleManualSelect('pdf', false)}
                  className={`min-h-[40px] px-4 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeTool === 'pdf'
                      ? 'bg-[#EA580C] text-white shadow-sm'
                      : 'text-slate-700 hover:text-[#0B172E]'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  PDF Tools
                </button>
                <button
                  type="button"
                  onClick={() => handleManualSelect('image', false)}
                  className={`min-h-[40px] px-4 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeTool === 'image'
                      ? 'bg-[#0D9488] text-white shadow-sm'
                      : 'text-slate-700 hover:text-[#0B172E]'
                  }`}
                >
                  <ImageIcon className="w-4 h-4" />
                  Image Tools
                </button>
                <button
                  type="button"
                  onClick={() => handleManualSelect('bill', false)}
                  className={`min-h-[40px] px-4 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeTool === 'bill'
                      ? 'bg-[#1D6BFF] text-white shadow-sm'
                      : 'text-slate-700 hover:text-[#0B172E]'
                  }`}
                >
                  <IndianRupee className="w-4 h-4" />
                  NexBill
                </button>
                <button
                  type="button"
                  onClick={() => handleManualSelect('journal', false)}
                  className={`min-h-[40px] px-4 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeTool === 'journal'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-700 hover:text-[#0B172E]'
                  }`}
                >
                  <Newspaper className="w-4 h-4" />
                  Journal
                </button>
              </div>

              <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 shrink-0">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  {isCycling
                    ? 'Auto-switching tools · Tap any tool to pause'
                    : 'Private browser tools — files stay on your device'}
                </span>
              </div>
            </div>

            <div data-tool-content="true" key={activeTool} className="animate-modal-in">
              {activeTool === 'pdf' ? (
                <PdfToolPanel />
              ) : activeTool === 'image' ? (
                <ImageToolPanel />
              ) : activeTool === 'bill' ? (
                <NexBillPanel />
              ) : (
                <JournalPanel />
              )}
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
