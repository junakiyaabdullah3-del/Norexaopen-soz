import { AlertCircle, Bot, Loader2, MessageCircle, Send, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ASSISTANT_QUICK_QUESTIONS } from '../data/site.ts';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'error';
  text: string;
}

interface AssistantWidgetProps {
  open: boolean;
  onToggle: (open: boolean) => void;
}

export function AssistantWidget({ open, onToggle }: AssistantWidgetProps) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hi! Ask me anything in English, Hindi, Urdu, or Hinglish—I automatically reply in your language.',
    },
  ]);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, sending]);

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 30000);

    try {
      const historyPayload = messages
        .filter((m) => m.id !== 'welcome' && (m.role === 'user' || m.role === 'assistant'))
        .slice(-6)
        .map((m) => ({ role: m.role as 'user' | 'assistant', text: m.text }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          language: 'Auto',
          history: historyPayload,
        }),
        signal: controller.signal,
      });

      const data = await response.json();

      if (!response.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'error',
            text:
              data?.error ||
              'Assistant could not reply right now. Please check setup in Settings > Secrets.',
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: String(data.reply || ''),
        },
      ]);
    } catch (err: unknown) {
      const aborted = err instanceof DOMException && err.name === 'AbortError';
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'error',
          text: aborted
            ? 'Reply timed out—please try sending your question again.'
            : 'Network error: unable to reach the NEXORA Assistant right now.',
        },
      ]);
    } finally {
      window.clearTimeout(timer);
      setSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <>
      {/* Floating compact trigger button (stays on every screen) */}
      <button
        type="button"
        onClick={() => onToggle(!open)}
        aria-expanded={open}
        aria-label={open ? 'Close NEXORA Assistant' : 'Open NEXORA Assistant'}
        className="fixed bottom-4 right-4 z-50 h-12 px-4 sm:px-5 rounded-full nexora-blue-gradient text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 shadow-[0_14px_34px_-10px_rgba(13,47,114,0.58)] border border-white/30 hover:scale-[1.03] active:scale-[0.98] transition-transform cursor-pointer"
      >
        {open ? <X className="w-4 h-4" /> : <MessageCircle className="w-4 h-4" />}
        <span className="whitespace-nowrap">NEXORA Assistant</span>
      </button>

      {/* Frosted glass chat drawer */}
      {open ? (
        <div
          role="dialog"
          aria-label="NEXORA Assistant chat"
          className="fixed bottom-20 right-3 left-3 sm:left-auto sm:right-4 z-50 sm:w-[390px] max-h-[72vh] flex flex-col glass-card-strong rounded-3xl overflow-hidden animate-modal-in border border-white/95"
        >
          {/* Chat header */}
          <div className="nexora-blue-gradient px-4 py-3.5 text-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-2xl bg-white/18 border border-white/30 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <p className="font-display font-bold text-sm truncate">NEXORA Assistant</p>
                <p className="text-[11px] text-blue-100 truncate">
                  Auto language · English, Hindi, Urdu, Hinglish
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onToggle(false)}
              aria-label="Close chat"
              className="w-8 h-8 rounded-full hover:bg-white/15 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 4 Quick Questions strip above messages so new replies always appear at the bottom */}
          <div className="px-3 py-2.5 bg-white/85 border-b border-slate-200/70 space-y-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 px-0.5">
              Quick questions
            </p>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {ASSISTANT_QUICK_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={sending}
                  onClick={() => void sendMessage(q)}
                  className="text-[11px] font-medium px-3 py-1.5 rounded-full bg-slate-50 hover:bg-blue-50 text-[#0B2358] border border-blue-200/70 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Messages — newest question & AI reply always appear cleanly at the bottom */}
          <div className="flex-1 overflow-y-auto p-3.5 bg-[#F4F6FA]/75 min-h-[220px] flex flex-col">
            <div className="mt-auto space-y-2.5">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'error' ? (
                    <div className="max-w-[92%] rounded-2xl p-3 bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2 leading-relaxed">
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>{msg.text}</span>
                    </div>
                  ) : (
                    <div
                      className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'bg-[#1D6BFF] text-white rounded-br-md shadow-sm'
                          : 'bg-white text-[#0B172E] border border-slate-200/70 rounded-bl-md shadow-sm'
                      }`}
                    >
                      {msg.text}
                    </div>
                  )}
                </div>
              ))}

              {sending ? (
                <div className="flex justify-start">
                  <div className="rounded-2xl px-3.5 py-2.5 bg-white border border-slate-200/70 text-xs text-slate-500 inline-flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1D6BFF]" />
                    Replying...
                  </div>
                </div>
              ) : null}

              <div ref={bottomRef} />
            </div>
          </div>

          {/* Input composer */}
          <form
            onSubmit={handleSubmit}
            className="p-2.5 bg-white border-t border-slate-200/70 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Write in any language (EN / HI / UR / Hinglish)..."
              className="flex-1 min-h-[42px] px-3.5 rounded-full bg-slate-100 text-[13px] text-[#0B172E] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]/35"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              className="w-10 h-10 rounded-full bg-[#1D6BFF] hover:bg-[#0B2358] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-40"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : null}
    </>
  );
}
