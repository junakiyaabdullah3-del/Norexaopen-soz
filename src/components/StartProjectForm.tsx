import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  MessageCircle,
  Send,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  BUDGET_OPTIONS,
  DELIVERY_SPEEDS,
  PROJECT_TYPES,
  SITE_CONFIG,
} from '../data/site.ts';
import type { DeliverySpeed, PageRoute, ProjectType } from '../types.ts';

interface StartProjectFormProps {
  initialProjectType?: ProjectType;
  onNavigate?: (route: PageRoute) => void;
  onSuccess?: () => void;
  compact?: boolean;
}

interface SubmittedState {
  referenceId: string;
  notice: string;
  summaryText: string;
  whatsappHref: string;
}

export function StartProjectForm({
  initialProjectType = 'Custom Software',
  onNavigate,
  onSuccess,
  compact = false,
}: StartProjectFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [projectType, setProjectType] = useState<ProjectType>(initialProjectType);
  const [deliverySpeed, setDeliverySpeed] = useState<DeliverySpeed>('Standard');
  const [budget, setBudget] = useState(BUDGET_OPTIONS[1]);
  const [description, setDescription] = useState('');
  const [links, setLinks] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<SubmittedState | null>(null);
  const [copied, setCopied] = useState(false);

  const descLen = description.trim().length;
  const descReady = descLen >= 30;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});

    const clientErrors: Record<string, string> = {};
    if (name.trim().length < 2) clientErrors.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      clientErrors.email = 'Please enter a valid email address.';
    }
    if (phone.replace(/[^\d]/g, '').length < 7) {
      clientErrors.phone = 'Please enter a valid phone or WhatsApp number.';
    }
    if (descLen < 30) {
      clientErrors.description = `Please write at least 30 characters (${descLen}/30).`;
    }
    if (!privacyAccepted) {
      clientErrors.privacyAccepted = 'Please accept the Privacy Policy.';
    }

    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setErrorMessage('Please complete the required fields below.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          projectType,
          deliverySpeed,
          budget,
          description: description.trim(),
          links: links.trim(),
          privacyAccepted,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data?.fieldErrors && typeof data.fieldErrors === 'object') {
          setFieldErrors(data.fieldErrors);
        }
        setErrorMessage(data?.error || 'Could not submit your brief right now.');
        return;
      }

      const summaryText = [
        `NEXORA Project Brief (${data.referenceId})`,
        `Name: ${name.trim()}`,
        `Email: ${email.trim()}`,
        `Phone: ${phone.trim()}`,
        `Project Type: ${projectType}`,
        `Delivery Speed: ${deliverySpeed}`,
        `Budget: ${budget}`,
        `Links: ${links.trim() || 'None'}`,
        `Description: ${description.trim()}`,
      ].join('\n');

      const whatsappHref = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
        summaryText
      )}`;

      setSubmitted({
        referenceId: data.referenceId,
        notice: data.notice,
        summaryText,
        whatsappHref,
      });

      // Open WhatsApp with all form details pre-filled
      const waLink = document.createElement('a');
      waLink.href = whatsappHref;
      waLink.target = '_blank';
      waLink.rel = 'noopener noreferrer';
      document.body.appendChild(waLink);
      waLink.click();
      document.body.removeChild(waLink);

      onSuccess?.();
    } catch {
      setErrorMessage('Network error: please make sure the app server is running and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!submitted) return;
    try {
      await navigator.clipboard.writeText(submitted.summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (submitted) {
    const mailtoHref = `mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(
      `Project Brief ${submitted.referenceId} — ${projectType}`
    )}&body=${encodeURIComponent(submitted.summaryText)}`;

    return (
      <div className="space-y-5 py-2">
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
          <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-display font-bold text-lg text-emerald-950">
              Brief received — thank you!
            </h3>
            <p className="text-sm text-emerald-800">
              Reference ID: <strong className="tabular-nums">{submitted.referenceId}</strong>
            </p>
            <p className="text-xs text-emerald-700 leading-relaxed pt-1">
              WhatsApp should open automatically with all your project details pre-filled. If it
              was blocked by your browser, tap <strong>Send on WhatsApp</strong> below.
            </p>
            <p className="text-xs text-emerald-700 leading-relaxed">{submitted.notice}</p>
          </div>
        </div>

        <pre className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 whitespace-pre-wrap font-sans leading-relaxed max-h-52 overflow-y-auto">
          {submitted.summaryText}
        </pre>

        <div className="flex flex-wrap gap-2.5">
          <a
            href={submitted.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-5 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white text-sm font-bold inline-flex items-center gap-2 shadow-md shadow-emerald-600/20 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Send on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="min-h-[44px] px-5 rounded-full bg-[#0B2358] hover:bg-[#1D6BFF] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Brief' : 'Copy Summary'}
          </button>
          <a
            href={mailtoHref}
            className="min-h-[44px] px-5 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-[#0B172E] text-sm font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <Mail className="w-4 h-4" />
            Open in Email App
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmitted(null);
              setDescription('');
              setLinks('');
              setPrivacyAccepted(false);
            }}
            className="min-h-[44px] px-5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition-colors cursor-pointer"
          >
            Submit Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={compact ? 'space-y-4' : 'space-y-5'} noValidate>
      {errorMessage ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-800"
        >
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block">
          <span className="text-xs font-semibold text-slate-700 block mb-1.5">
            Your Name *
          </span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            required
            className={`w-full min-h-[46px] px-4 rounded-2xl bg-white border text-sm text-[#0B172E] focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]/35 ${
              fieldErrors.name ? 'border-red-400' : 'border-slate-200'
            }`}
          />
          {fieldErrors.name ? (
            <span className="text-xs text-red-600 mt-1 block">{fieldErrors.name}</span>
          ) : null}
        </label>

        <label className="block">
          <span className="text-xs font-semibold text-slate-700 block mb-1.5">
            Email Address *
          </span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            className={`w-full min-h-[46px] px-4 rounded-2xl bg-white border text-sm text-[#0B172E] focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]/35 ${
              fieldErrors.email ? 'border-red-400' : 'border-slate-200'
            }`}
          />
          {fieldErrors.email ? (
            <span className="text-xs text-red-600 mt-1 block">{fieldErrors.email}</span>
          ) : null}
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block">
          <span className="text-xs font-semibold text-slate-700 block mb-1.5">
            Phone / WhatsApp *
          </span>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXX XXXXX"
            required
            className={`w-full min-h-[46px] px-4 rounded-2xl bg-white border text-sm text-[#0B172E] focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]/35 ${
              fieldErrors.phone ? 'border-red-400' : 'border-slate-200'
            }`}
          />
          {fieldErrors.phone ? (
            <span className="text-xs text-red-600 mt-1 block">{fieldErrors.phone}</span>
          ) : null}
        </label>

        <label className="block">
          <span className="text-xs font-semibold text-slate-700 block mb-1.5">
            Project Type *
          </span>
          <select
            value={projectType}
            onChange={(e) => setProjectType(e.target.value as ProjectType)}
            className="w-full min-h-[46px] px-4 rounded-2xl bg-white border border-slate-200 text-sm text-[#0B172E] focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]/35"
          >
            {PROJECT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <span className="text-xs font-semibold text-slate-700 block mb-1.5">
            Delivery Speed *
          </span>
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-slate-100 border border-slate-200/80">
            {DELIVERY_SPEEDS.map((spd) => (
              <button
                key={spd.value}
                type="button"
                onClick={() => setDeliverySpeed(spd.value)}
                className={`min-h-[40px] rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  deliverySpeed === spd.value
                    ? 'bg-[#0B2358] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-white/80'
                }`}
              >
                {spd.label}
              </button>
            ))}
          </div>
        </div>

        <label className="block">
          <span className="text-xs font-semibold text-slate-700 block mb-1.5">
            Estimated Budget *
          </span>
          <select
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="w-full min-h-[46px] px-4 rounded-2xl bg-white border border-slate-200 text-sm text-[#0B172E] focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]/35"
          >
            {BUDGET_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-semibold text-slate-700">
            Project Description * (min 30 characters)
          </span>
          <span
            className={`text-[11px] font-semibold tabular-nums ${
              descReady ? 'text-emerald-700' : 'text-slate-500'
            }`}
          >
            {descLen}/30 min
          </span>
        </div>
        <textarea
          rows={compact ? 3 : 4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Tell us what you want to build, who will use it, and any must-have features..."
          required
          className={`w-full p-4 rounded-2xl bg-white border text-sm text-[#0B172E] focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]/35 resize-y ${
            fieldErrors.description ? 'border-red-400' : 'border-slate-200'
          }`}
        />
        {fieldErrors.description ? (
          <span className="text-xs text-red-600 mt-1 block">{fieldErrors.description}</span>
        ) : null}
      </label>

      <label className="block">
        <span className="text-xs font-semibold text-slate-700 block mb-1.5">
          Reference Links (optional)
        </span>
        <input
          type="text"
          value={links}
          onChange={(e) => setLinks(e.target.value)}
          placeholder="https://example.com (separate multiple links with commas)"
          className={`w-full min-h-[46px] px-4 rounded-2xl bg-white border text-sm text-[#0B172E] focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]/35 ${
            fieldErrors.links ? 'border-red-400' : 'border-slate-200'
          }`}
        />
        {fieldErrors.links ? (
          <span className="text-xs text-red-600 mt-1 block">{fieldErrors.links}</span>
        ) : null}
      </label>

      <div className="space-y-1">
        <label className="flex items-start gap-3 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={privacyAccepted}
            onChange={(e) => setPrivacyAccepted(e.target.checked)}
            className="mt-0.5 w-5 h-5 rounded border-slate-300 accent-[#1D6BFF] cursor-pointer shrink-0"
          />
          <span className="text-xs text-slate-600 leading-relaxed">
            I agree that NEXORA can store these project details to respond to my inquiry under the{' '}
            <button
              type="button"
              onClick={() => onNavigate?.('privacy')}
              className="text-[#1D6BFF] font-semibold hover:underline cursor-pointer"
            >
              Privacy Policy
            </button>
            .
          </span>
        </label>
        {fieldErrors.privacyAccepted ? (
          <span className="text-xs text-red-600 block pl-8">{fieldErrors.privacyAccepted}</span>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto min-h-[48px] px-7 rounded-full bg-gradient-to-r from-[#0B2358] to-[#1D6BFF] hover:from-[#0E2E73] hover:to-[#1557D6] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-lg shadow-blue-700/20 transition-all cursor-pointer disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Sending Brief...
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            Submit Project Brief
          </>
        )}
      </button>

      <p className="text-[11px] text-slate-500 leading-relaxed">
        Submitting saves your brief and opens WhatsApp (
        <span className="font-medium text-slate-700">
          https://wa.me/{SITE_CONFIG.whatsappNumber}
        </span>
        ) with all form details pre-filled. A visible &ldquo;Send on WhatsApp&rdquo; link also
        appears afterward in case your browser blocks pop-ups. Replace{' '}
        <code className="text-slate-700">91XXXXXXXXXX</code> in{' '}
        <code className="text-slate-700">src/data/site.ts</code> with your real WhatsApp number
        before going live.
      </p>
    </form>
  );
}
