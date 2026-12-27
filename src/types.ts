export type PageRoute = 'home' | 'start' | 'privacy' | 'terms' | 'refunds';

export type ToolKey = 'pdf' | 'image' | 'bill' | 'journal';

export type ProjectType =
  | 'Custom Software'
  | 'Android Apps'
  | 'Websites'
  | 'UI/UX Design'
  | 'Maintenance'
  | 'Other';

export type DeliverySpeed = 'Standard' | 'Priority' | 'Flexible';

export interface ReviewItem {
  id: string;
  name: string;
  business: string;
  service: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ServiceItem {
  number: string;
  title: ProjectType;
  tagline: string;
  description: string;
  deliverables: string[];
  accentColor: string;
}

export interface StatCardItem {
  id: string;
  value: string;
  ringPercent: number;
  ringColor: string;
  label: string;
  detail: string;
  note: string;
}

export interface JournalArticle {
  id: string;
  title: string;
  category: string;
  date: string;
  summary: string;
  body: string[];
}
