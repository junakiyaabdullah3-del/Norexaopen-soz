import { GoogleGenAI } from '@google/genai';
import crypto from 'crypto';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';

export interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  projectType: string;
  deliverySpeed: string;
  budget: string;
  description: string;
  links: string[];
  privacyAccepted: boolean;
  createdAt: string;
}

export interface ReviewRecord {
  id: string;
  name: string;
  business: string;
  service: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface ChatHistoryTurn {
  role: 'user' | 'assistant';
  text: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const INQUIRIES_FILE = path.join(DATA_DIR, 'inquiries.json');
const REVIEWS_FILE = path.join(DATA_DIR, 'reviews.json');

const ALLOWED_PROJECT_TYPES = new Set([
  'Custom Software',
  'Android Apps',
  'Websites',
  'UI/UX Design',
  'Maintenance',
  'Other',
]);

const ALLOWED_SPEEDS = new Set(['Standard', 'Priority', 'Flexible']);

const ALLOWED_REVIEW_SERVICES = new Set([
  'PDF Tools',
  'Image Tools',
  'NexBill',
  'NEXORA Journal',
  'Custom Software',
  'Android Apps',
  'Websites',
  'UI/UX Design',
  'Maintenance',
]);

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJsonArray<T>(filePath: string): T[] {
  try {
    if (!fs.existsSync(filePath)) return [];
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeJsonArray<T>(filePath: string, data: T[]): void {
  ensureDataDir();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 160;
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[^\d]/g, '');
  return digits.length >= 7 && digits.length <= 15 && phone.length <= 32;
}

function parseSafeUrls(raw: unknown): { urls: string[]; error?: string } {
  if (typeof raw !== 'string') return { urls: [] };
  const trimmed = raw.trim();
  if (!trimmed) return { urls: [] };
  const parts = trimmed
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 5);
  const valid: string[] = [];
  for (const part of parts) {
    try {
      const parsed = new URL(part);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return { urls: [], error: `Only http:// or https:// links are allowed: ${part}` };
      }
      valid.push(parsed.toString());
    } catch {
      return { urls: [], error: `Please enter a valid URL starting with https:// (${part})` };
    }
  }
  return { urls: valid };
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim() || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey.trim(),
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function buildSystemInstruction(): string {
  return [
    'You are the NEXORA Assistant, the official helpful guide on the NEXORA company website.',
    'Language rule (AUTOMATIC): Always detect the exact language and script of the user message and reply naturally in that same language:',
    '- English message -> reply in clear, friendly English.',
    '- Hindi in Devanagari script -> reply in clear, natural Hindi (Devanagari script).',
    '- Urdu in Urdu script -> reply in polite, natural Urdu (Urdu script).',
    '- Hinglish (Hindi written in English/Roman letters) -> reply in friendly, natural Hinglish (Roman letters).',
    'Keep replies short and helpful (2 to 5 concise sentences or compact bullet points).',
    'Only share true facts about NEXORA. Never invent fake client counts, fake reviews, fake phone numbers, fake office addresses, or fake pricing guarantees.',
    'Facts you know about NEXORA:',
    '- Brand: NEXORA (mobile-first software studio and browser tool maker).',
    '- Services (01–05): 01 Custom Software, 02 Android Apps, 03 Websites, 04 UI/UX Design, 05 Maintenance.',
    '- Live Products & Tools right on this site:',
    '  1. PDF Tools (orange card): Merge multiple PDFs, reorder files, split or extract specific pages — 100% locally in browser with zero uploads.',
    '  2. Image Tools (teal card): Compress & resize JPEG/PNG/WebP images with live before/after preview and batch queue — 100% locally in browser with zero uploads.',
    '  3. NexBill (blue card): Free browser-based GST counter invoice & WhatsApp bill preview maker for shops (add items, GST %, UPI payment link note, print-ready slip).',
    '  4. NEXORA Journal (indigo card): Clean, fast, ad-free product updates and engineering notes.',
    '- Upcoming Products (In Development / Coming Soon): NexCanvas (visual creative utility) and RouteDeck (booking and transport platform).',
    '- Reviews: "Built for real counters" shows only real user-submitted reviews (no fake reviews or stock ratings).',
    '- How to start a project: Click "Start a Project" (separate page or popup modal), share name, email, phone, project type, delivery speed, budget, description (min 30 characters), optional links, and accept the Privacy Policy.',
    '- Legal pages in footer: Terms, Privacy, Refunds.',
    '- Pricing/timelines: Scoped individually after reviewing the submitted project brief.',
  ].join('\n');
}

export function createApiRouter(): express.Router {
  const router = express.Router();
  router.use(express.json({ limit: '64kb' }));

  // Health & setup status (never exposes secrets)
  router.get('/health', (_req: Request, res: Response) => {
    const aiConfigured = Boolean(
      process.env.GEMINI_API_KEY &&
        process.env.GEMINI_API_KEY.trim() &&
        process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    );
    res.json({
      ok: true,
      aiConfigured,
      inquiryStorage: 'local-server-json',
      reviewStorage: 'local-server-json',
    });
  });

  // Multilingual AI Assistant (Gemini Interactions API — auto language detect + fast minimal thinking)
  router.post('/chat', async (req: Request, res: Response) => {
    try {
      const body = req.body ?? {};
      const message = typeof body.message === 'string' ? body.message.trim() : '';

      if (!message) {
        res.status(400).json({ error: 'Please type a question first.' });
        return;
      }
      if (message.length > 1000) {
        res.status(400).json({ error: 'Message is too long. Please keep it under 1,000 characters.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'AI setup required: GEMINI_API_KEY is not configured yet. Add it in Settings > Secrets to enable live NEXORA Assistant replies.',
          setupRequired: true,
        });
        return;
      }

      const rawHistory: ChatHistoryTurn[] = Array.isArray(body.history)
        ? body.history
            .slice(-6)
            .filter(
              (t: unknown): t is ChatHistoryTurn =>
                typeof t === 'object' &&
                t !== null &&
                ((t as ChatHistoryTurn).role === 'user' ||
                  (t as ChatHistoryTurn).role === 'assistant') &&
                typeof (t as ChatHistoryTurn).text === 'string' &&
                (t as ChatHistoryTurn).text.trim().length > 0
            )
            .map((t: ChatHistoryTurn) => ({
              role: t.role,
              text: t.text.slice(0, 800),
            }))
        : [];

      const contextLines = rawHistory.map((turn) =>
        turn.role === 'user' ? `User: ${turn.text}` : `Assistant: ${turn.text}`
      );
      const inputPrompt =
        contextLines.length > 0
          ? `Recent conversation:\n${contextLines.join('\n')}\n\nUser: ${message}`
          : message;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 25000);

      let interaction;
      try {
        interaction = await ai.interactions.create(
          {
            model: 'gemini-3.5-flash-lite',
            input: inputPrompt,
            system_instruction: buildSystemInstruction(),
            generation_config: { thinking_level: 'minimal' },
            store: false,
          },
          { signal: controller.signal }
        );
      } finally {
        clearTimeout(timeoutId);
      }

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({
          error: 'The assistant returned an empty reply. Please try asking again.',
        });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unexpected server error';
      if (/abort/i.test(msg)) {
        res.status(504).json({
          error: 'The AI took too long to reply. Please try asking again.',
        });
        return;
      }
      if (/API_KEY_INVALID|PERMISSION_DENIED|401|403/i.test(msg)) {
        res.status(502).json({
          error:
            'Please check your GEMINI_API_KEY in Settings > Secrets and try again.',
          setupRequired: true,
        });
        return;
      }
      if (/RESOURCE_EXHAUSTED|429/i.test(msg)) {
        res.status(429).json({
          error:
            'AI rate limit reached right now. Please wait a moment and try again, or check your API plan in Settings > Secrets.',
        });
        return;
      }
      res.status(500).json({
        error: 'Could not reach the NEXORA Assistant right now. Please try again shortly.',
      });
    }
  });

  // Project Inquiries ("Start a Project" form)
  router.get('/inquiries', (_req: Request, res: Response) => {
    // Only return count publicly so submitted private emails/phones are never exposed
    const inquiries = readJsonArray<InquiryRecord>(INQUIRIES_FILE);
    res.json({ count: inquiries.length });
  });

  router.post('/inquiries', (req: Request, res: Response) => {
    const body = req.body ?? {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const projectType =
      typeof body.projectType === 'string' ? body.projectType.trim() : 'Custom Software';
    const deliverySpeed =
      typeof body.deliverySpeed === 'string' ? body.deliverySpeed.trim() : 'Standard';
    const budget = typeof body.budget === 'string' ? body.budget.trim() : '';
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const privacyAccepted = body.privacyAccepted === true;

    const fieldErrors: Record<string, string> = {};

    if (name.length < 2 || name.length > 100) {
      fieldErrors.name = 'Please enter your name (2–100 characters).';
    }
    if (!isValidEmail(email)) {
      fieldErrors.email = 'Please enter a valid email address.';
    }
    if (!isValidPhone(phone)) {
      fieldErrors.phone = 'Please enter a valid phone or WhatsApp number.';
    }
    if (!ALLOWED_PROJECT_TYPES.has(projectType)) {
      fieldErrors.projectType = 'Please select a valid project type.';
    }
    if (!ALLOWED_SPEEDS.has(deliverySpeed)) {
      fieldErrors.deliverySpeed = 'Please select a delivery speed.';
    }
    if (!budget || budget.length > 80) {
      fieldErrors.budget = 'Please choose an estimated budget range.';
    }
    if (description.length < 30) {
      fieldErrors.description = `Please write at least 30 characters (${description.length}/30).`;
    } else if (description.length > 3000) {
      fieldErrors.description = 'Description must be under 3,000 characters.';
    }
    const parsedLinks = parseSafeUrls(body.links);
    if (parsedLinks.error) {
      fieldErrors.links = parsedLinks.error;
    }
    if (!privacyAccepted) {
      fieldErrors.privacyAccepted = 'Please agree to the Privacy Policy before submitting.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      res.status(400).json({
        error: 'Please review the highlighted fields.',
        fieldErrors,
      });
      return;
    }

    const record: InquiryRecord = {
      id: `NXR-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      name,
      email,
      phone,
      projectType,
      deliverySpeed,
      budget,
      description,
      links: parsedLinks.urls,
      privacyAccepted: true,
      createdAt: new Date().toISOString(),
    };

    try {
      const existing = readJsonArray<InquiryRecord>(INQUIRIES_FILE);
      existing.unshift(record);
      writeJsonArray(INQUIRIES_FILE, existing.slice(0, 500));
      res.status(201).json({
        ok: true,
        referenceId: record.id,
        createdAt: record.createdAt,
        notice:
          'Saved to this app server. Connect an email service or database (such as Firebase Firestore) to receive instant notifications and keep cloud backups.',
      });
    } catch {
      res.status(500).json({
        error: 'Could not save your inquiry right now. Please try again.',
      });
    }
  });

  // Real Reviews ("Built for real counters" — strictly real user-submitted reviews)
  router.get('/reviews', (_req: Request, res: Response) => {
    const reviews = readJsonArray<ReviewRecord>(REVIEWS_FILE);
    res.json({ reviews });
  });

  router.post('/reviews', (req: Request, res: Response) => {
    const body = req.body ?? {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const business = typeof body.business === 'string' ? body.business.trim() : '';
    const service = typeof body.service === 'string' ? body.service.trim() : 'PDF Tools';
    const rating = Number(body.rating);
    const comment = typeof body.comment === 'string' ? body.comment.trim() : '';
    const honestConfirm = body.honestConfirm === true;

    const fieldErrors: Record<string, string> = {};
    if (name.length < 2 || name.length > 80) {
      fieldErrors.name = 'Please enter your name (2–80 characters).';
    }
    if (business.length > 80) {
      fieldErrors.business = 'Business or city must be under 80 characters.';
    }
    if (!ALLOWED_REVIEW_SERVICES.has(service)) {
      fieldErrors.service = 'Please select which tool or service you used.';
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      fieldErrors.rating = 'Please select a rating from 1 to 5 stars.';
    }
    if (comment.length < 15) {
      fieldErrors.comment = `Please write at least 15 characters (${comment.length}/15).`;
    } else if (comment.length > 600) {
      fieldErrors.comment = 'Review must be under 600 characters.';
    }
    if (!honestConfirm) {
      fieldErrors.honestConfirm = 'Please confirm this is your genuine experience.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      res.status(400).json({
        error: 'Please check the review fields.',
        fieldErrors,
      });
      return;
    }

    const review: ReviewRecord = {
      id: `REV-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      name,
      business,
      service,
      rating,
      comment,
      createdAt: new Date().toISOString(),
    };

    try {
      const existing = readJsonArray<ReviewRecord>(REVIEWS_FILE);
      existing.unshift(review);
      writeJsonArray(REVIEWS_FILE, existing.slice(0, 200));
      res.status(201).json({ ok: true, review });
    } catch {
      res.status(500).json({ error: 'Could not save your review right now.' });
    }
  });

  return router;
}
