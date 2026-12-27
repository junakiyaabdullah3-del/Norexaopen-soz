import { ArrowLeft, BookOpen } from 'lucide-react';
import { useState } from 'react';
import { JOURNAL_ARTICLES } from '../../data/site.ts';
import type { JournalArticle } from '../../types.ts';

export function JournalPanel() {
  const [selected, setSelected] = useState<JournalArticle | null>(null);

  if (selected) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setSelected(null)}
          className="min-h-[38px] px-4 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-[#0B172E] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          All Notes
        </button>

        <article className="p-5 sm:p-7 rounded-3xl bg-white border border-slate-200/80 space-y-4">
          <div className="flex items-center gap-2 text-xs font-medium text-indigo-700">
            <span>{selected.category}</span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-500">{selected.date}</span>
          </div>
          <h3 className="font-display font-extrabold text-2xl sm:text-3xl tracking-[-0.02em] text-[#0B172E]">
            {selected.title}
          </h3>
          <div className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed max-w-2xl">
            {selected.body.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-indigo-700">
          NEXORA Journal — Clean, fast, ad-free product updates
        </p>
        <span className="text-xs font-medium text-slate-500">
          {JOURNAL_ARTICLES.length} published notes
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {JOURNAL_ARTICLES.map((post) => (
          <article
            key={post.id}
            onClick={() => setSelected(post)}
            className="p-5 rounded-3xl bg-white border border-slate-200/80 hover:border-indigo-300 transition-all cursor-pointer flex flex-col justify-between gap-4 shadow-sm"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500">
                <span className="text-indigo-700 font-semibold">{post.category}</span>
                <span aria-hidden="true">·</span>
                <span>{post.date}</span>
              </div>
              <h3 className="font-display font-bold text-lg text-[#0B172E] leading-snug">
                {post.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{post.summary}</p>
            </div>

            <span className="text-xs font-semibold text-indigo-700 inline-flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              Read note
            </span>
          </article>
        ))}
      </div>
    </div>
  );
}
