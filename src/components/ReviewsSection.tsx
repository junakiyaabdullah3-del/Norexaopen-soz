import { AlertCircle, CheckCircle2, Loader2, MessageSquarePlus, Star, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { REVIEW_SERVICES } from '../data/site.ts';
import type { ReviewItem } from '../types.ts';
import { ScrollReveal } from './ScrollReveal.tsx';

export function ReviewsSection() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [business, setBusiness] = useState('');
  const [service, setService] = useState(REVIEW_SERVICES[0]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [honestConfirm, setHonestConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [justPosted, setJustPosted] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/reviews')
      .then((res) => res.json())
      .then((data) => {
        if (active && Array.isArray(data?.reviews)) {
          setReviews(data.reviews);
        }
      })
      .catch(() => {
        // Leave empty transparently if server unreachable
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (name.trim().length < 2) {
      setFormError('Please enter your name.');
      return;
    }
    if (comment.trim().length < 15) {
      setFormError(`Please share at least 15 characters (${comment.trim().length}/15).`);
      return;
    }
    if (!honestConfirm) {
      setFormError('Please confirm this is your genuine experience.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          business: business.trim(),
          service,
          rating,
          comment: comment.trim(),
          honestConfirm,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setFormError(data?.error || 'Could not post review.');
        return;
      }
      if (data?.review) {
        setReviews((prev) => [data.review as ReviewItem, ...prev]);
      }
      setName('');
      setBusiness('');
      setComment('');
      setRating(5);
      setHonestConfirm(false);
      setJustPosted(true);
      setTimeout(() => {
        setJustPosted(false);
        setModalOpen(false);
      }, 1200);
    } catch {
      setFormError('Could not connect to server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="reviews" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 scroll-mt-20">
      <ScrollReveal>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#1D6BFF] mb-2">
              Real Feedback Only
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-[-0.03em] text-[#0B172E]">
              Built for real{' '}
              <span className="font-serif-accent font-semibold text-[#1D6BFF]">counters.</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="self-start sm:self-auto min-h-[44px] px-5 rounded-full bg-white hover:bg-[#0B2358] text-[#0B172E] hover:text-white border border-slate-200/90 text-sm font-semibold inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <MessageSquarePlus className="w-4 h-4" />
            Write a Real Review
          </button>
        </div>

        {loading ? (
          <div className="glass-card rounded-3xl p-8 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading reviews...
          </div>
        ) : reviews.length === 0 ? (
          <div className="glass-card rounded-3xl p-8 sm:p-10 text-center max-w-3xl mx-auto">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-[#1D6BFF]/10 text-[#1D6BFF] flex items-center justify-center mb-4">
              <Star className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-xl text-[#0B172E]">
              No real reviews posted yet
            </h3>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed mt-2 max-w-xl mx-auto">
              We never publish fake names, invented quotes, or bought ratings. Tried our PDF or
              Image tools—or shipped a project with NEXORA? Leave the first real review below.
            </p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="mt-6 min-h-[46px] px-6 rounded-full bg-[#0B2358] hover:bg-[#1D6BFF] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-md transition-colors cursor-pointer"
            >
              <MessageSquarePlus className="w-4 h-4" />
              Share Your Experience
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {reviews.map((item) => (
              <article key={item.id} className="glass-card rounded-3xl p-6 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5" aria-label={`${item.rating} out of 5 stars`}>
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < item.rating ? 'text-amber-500 fill-amber-400' : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-medium text-slate-500">{item.service}</span>
                  </div>
                  <p className="text-sm text-[#0B172E] leading-relaxed">“{item.comment}”</p>
                </div>

                <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0B172E] truncate">{item.name}</p>
                    <p className="text-xs text-slate-500 truncate">
                      {item.business || 'User-submitted review'}
                    </p>
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0 tabular-nums">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </ScrollReveal>

      {/* Review Submission Modal */}
      {modalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#0B172E]/45 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
        >
          <div
            className="fixed inset-0"
            onClick={() => setModalOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-full sm:max-w-lg glass-card-strong rounded-t-3xl sm:rounded-3xl p-6 max-h-[92vh] overflow-y-auto animate-modal-in">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 id="review-modal-title" className="font-display font-bold text-xl text-[#0B172E]">
                Share a real review
              </h3>
              <button
                type="button"
                aria-label="Close review dialog"
                onClick={() => setModalOpen(false)}
                className="w-10 h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {justPosted ? (
              <div className="p-6 text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <p className="font-display font-bold text-lg text-[#0B172E]">
                  Thank you — review published!
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {formError ? (
                  <div className="flex items-start gap-2 p-3 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800">
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                ) : null}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-700 block mb-1">Your Name *</span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder="Your real name"
                      className="w-full min-h-[44px] px-3.5 rounded-2xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]/35"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-700 block mb-1">
                      Shop / Business / City
                    </span>
                    <input
                      type="text"
                      value={business}
                      onChange={(e) => setBusiness(e.target.value)}
                      placeholder="Optional"
                      className="w-full min-h-[44px] px-3.5 rounded-2xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]/35"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-700 block mb-1">Used</span>
                    <select
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 rounded-2xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]/35"
                    >
                      {REVIEW_SERVICES.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div>
                    <span className="text-xs font-semibold text-slate-700 block mb-1">Rating</span>
                    <div className="flex items-center gap-1 min-h-[44px]">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          aria-label={`Rate ${star} stars`}
                          className="w-9 h-9 rounded-full hover:bg-amber-50 flex items-center justify-center cursor-pointer"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              star <= rating ? 'text-amber-500 fill-amber-400' : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 block mb-1">
                    Your Review * (min 15 chars)
                  </span>
                  <textarea
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="What worked well or what could be better?"
                    required
                    className="w-full p-3.5 rounded-2xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]/35"
                  />
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={honestConfirm}
                    onChange={(e) => setHonestConfirm(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#1D6BFF] cursor-pointer"
                  />
                  <span className="text-xs text-slate-600">
                    I confirm this review reflects my own genuine experience with NEXORA.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[46px] rounded-full bg-[#0B2358] hover:bg-[#1D6BFF] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Publishing...
                    </>
                  ) : (
                    'Publish Real Review'
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </section>
  );
}
