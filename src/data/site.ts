import type { DeliverySpeed, ProjectType, ServiceItem, StatCardItem } from '../types.ts';

export const SITE_CONFIG = {
  brand: 'NEXORA',
  tagline: 'Mobile-first software, Android apps, and honest browser utilities.',
  email: 'hello@nexora.example', // Replace with your live business email
  whatsappNumber: '91XXXXXXXXXX', // Replace with your real WhatsApp number (country code + digits only)
  socialLinks: [
    { key: 'email', label: 'Email', href: '', configured: false },
    { key: 'whatsapp', label: 'WhatsApp', href: '', configured: false },
    { key: 'github', label: 'GitHub', href: '', configured: false },
    { key: 'linkedin', label: 'LinkedIn', href: '', configured: false },
    { key: 'instagram', label: 'Instagram', href: '', configured: false },
  ],
};

export const HERO_FACTS = [
  'Browser-side PDF & image tools',
  'Zero file uploads',
  'English, Hindi, Urdu & Hinglish AI',
  'Mobile-first builds',
];

export const ABOUT_STATEMENT =
  'We build clear, dependable software for real shops, growing teams, and everyday screens. Every tool we ship runs cleanly on mobile first, respects user privacy by processing files right inside the browser, and skips clutter, fake numbers, and bloated menus.';

export const TRUE_STAT_CARDS: StatCardItem[] = [
  {
    id: 'local-processing',
    value: '100%',
    ringPercent: 100,
    ringColor: '#0D9488',
    label: 'Local Browser Processing',
    detail: 'PDF merge/split and image compress/resize run inside your own device memory.',
    note: 'Zero bytes sent to any server',
  },
  {
    id: 'shipped-tools',
    value: '04',
    ringPercent: 86,
    ringColor: '#F97316',
    label: 'Live Tools & Reads',
    detail: 'PDF Tools, Image Tools, NexBill invoice preview, and NEXORA Journal are live right now.',
    note: 'No sign-up · Free to try',
  },
  {
    id: 'ai-languages',
    value: '04',
    ringPercent: 88,
    ringColor: '#1D6BFF',
    label: 'Auto-Detect Languages',
    detail: 'NEXORA Assistant replies automatically in English, Hindi, Urdu, or Hinglish.',
    note: 'Fast live AI via server proxy',
  },
  {
    id: 'core-services',
    value: '05',
    ringPercent: 92,
    ringColor: '#0F2957',
    label: 'Build Capabilities',
    detail: 'Custom Software, Android Apps, Websites, UI/UX Design, and ongoing Maintenance.',
    note: 'Clear scope before coding',
  },
  {
    id: 'brief-min',
    value: '30+',
    ringPercent: 72,
    ringColor: '#EA580C',
    label: 'Character Brief Standard',
    detail: 'Our project form checks key details upfront so you get an accurate reply faster.',
    note: 'Dedicated page + quick popup',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    number: '01',
    title: 'Custom Software',
    tagline: 'Tailored tools for daily operations',
    description:
      'Billing helpers, inventory dashboards, workflow automation, and internal web portals built around how your team actually works—not generic templates.',
    deliverables: ['Requirements & workflow map', 'Responsive web application', 'Data export & clean backup setup', 'Handover guide'],
    accentColor: '#1D6BFF',
  },
  {
    number: '02',
    title: 'Android Apps',
    tagline: 'Fast, touch-ready mobile experiences',
    description:
      'Native-feeling Android apps designed for real-world phones, low-bandwidth connections, simple thumb navigation, and clear offline-first behavior where needed.',
    deliverables: ['Mobile UI screens & flows', 'Android build & APK testing', 'API & notification wiring', 'Play Store launch prep'],
    accentColor: '#0D9488',
  },
  {
    number: '03',
    title: 'Websites',
    tagline: 'Mobile-first sites built to load fast',
    description:
      'Company websites, landing pages, product showcases, and booking or inquiry flows crafted with crisp typography, glassmorphic polish, and clean SEO basics.',
    deliverables: ['Mobile + desktop layouts', 'Working forms & contact flows', 'Performance optimization', 'Basic SEO & social meta tags'],
    accentColor: '#F97316',
  },
  {
    number: '04',
    title: 'UI/UX Design',
    tagline: 'Interfaces people understand in seconds',
    description:
      'Clear navigation, accessible contrast, tap-friendly buttons, and reusable design systems that turn confusing screens into smooth daily tools.',
    deliverables: ['Wireframes & user flows', 'Interactive visual design', 'Reusable component system', 'Developer-ready specs'],
    accentColor: '#0E3580',
  },
  {
    number: '05',
    title: 'Maintenance',
    tagline: 'Keep shipped software running smoothly',
    description:
      'Bug fixes, dependency updates, speed tuning, layout tweaks, and new feature iterations so your live website or app stays dependable after launch.',
    deliverables: ['Bug & layout fixes', 'Security & library updates', 'Performance checkups', 'Small feature additions'],
    accentColor: '#0F766E',
  },
];

export const PROJECT_TYPES: ProjectType[] = [
  'Custom Software',
  'Android Apps',
  'Websites',
  'UI/UX Design',
  'Maintenance',
  'Other',
];

export const DELIVERY_SPEEDS: { value: DeliverySpeed; label: string; hint: string }[] = [
  { value: 'Standard', label: 'Standard', hint: 'Planned schedule' },
  { value: 'Priority', label: 'Priority', hint: 'Faster turnaround' },
  { value: 'Flexible', label: 'Flexible', hint: 'No fixed rush' },
];

export const BUDGET_OPTIONS = [
  'Under ₹25,000 ($300)',
  '₹25,000 – ₹75,000 ($300 – $900)',
  '₹75,000 – ₹2,00,000 ($900 – $2,400)',
  '₹2,00,000+ ($2,400+)',
  'Not sure yet — suggest scope',
];

export const REVIEW_SERVICES = [
  'PDF Tools',
  'Image Tools',
  'NexBill',
  'NEXORA Journal',
  'Custom Software',
  'Android Apps',
  'Websites',
  'UI/UX Design',
  'Maintenance',
];

export const ASSISTANT_QUICK_QUESTIONS = [
  'What services do you build?',
  'Are the PDF & Image tools really free and private?',
  'How do I start a project with NEXORA?',
  'App ya website kaise banwayein? (Hinglish)',
];

export const JOURNAL_ARTICLES = [
  {
    id: 'local-pdf-privacy',
    title: 'Why our PDF & Image tools never upload your files',
    category: 'Product Note',
    date: 'December 2026',
    summary:
      'Invoices, ID scans, and product photos stay inside your browser memory using pdf-lib and HTML5 Canvas.',
    body: [
      'Most online document tools ask you to upload private files to a remote server just to merge two pages or shrink a photo.',
      'In NEXORA, both PDF Tools (merge, reorder, split/extract) and Image Tools (compress, resize, format conversion) run 100% client-side inside your device memory.',
      'That means faster processing on mobile networks, zero waiting for uploads, and no copies stored anywhere online.',
    ],
  },
  {
    id: 'nexbill-preview',
    title: 'Introducing NexBill: fast GST slip maker in the browser',
    category: 'Launch Update',
    date: 'December 2026',
    summary:
      'Built for real shop counters—add line items, calculate CGST/SGST live, and copy a clean WhatsApp bill summary.',
    body: [
      'Small retail counters often just need a clean itemized bill with tax breakdown and a ready-to-send WhatsApp message.',
      'NexBill lets you preview and generate counter slips right inside this page, add a UPI ID note, and print neatly without heavy setup.',
    ],
  },
  {
    id: 'no-fake-reviews',
    title: 'Why you will never see fake numbers on NEXORA',
    category: 'Principles',
    date: 'December 2026',
    summary:
      'Every card on this site lists only verifiable facts about our tools and real feedback submitted by actual users.',
    body: [
      'It is tempting to drop invented client counts and placeholder 5-star testimonials onto a landing page—we chose not to.',
      'Our "Built for real counters" section stays honest and only shows real reviews posted by people who tried our tools or worked with us.',
    ],
  },
];
