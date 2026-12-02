import { Role } from '@core/auth/role';

// Structure of the landing page. Texts are NOT here: each `key` points into
// public/i18n/landing/<lang>.json (scope "landing").

export interface NavLink {
  /** Key under `landing.nav`. */
  readonly key: string;
  readonly fragment: string;
}

export interface Feature {
  /** Key under `landing.features.items`. */
  readonly key: string;
  readonly icon: string;
  readonly tint: 'indigo' | 'amber' | 'emerald' | 'blue';
}

export interface Audience {
  /** Each audience card uses its role's color token and texts under `landing.audience.items`. */
  readonly role: Role;
  readonly icon: string;
}

export interface Step {
  /** Key under `landing.how.steps`. */
  readonly key: string;
  readonly icon: string;
}

export interface PricingPlan {
  /** Key under `landing.pricing.plans`. */
  readonly key: string;
  /** Monthly price in USD. */
  readonly monthlyPrice: number;
  /** Keys under `landing.pricing.plans.<key>.features`. */
  readonly features: readonly string[];
  readonly recommended: boolean;
}

export const NAV_LINKS: readonly NavLink[] = [
  { key: 'features', fragment: 'features' },
  { key: 'howItWorks', fragment: 'how-it-works' },
  { key: 'pricing', fragment: 'pricing' },
];

export const HERO_AUDIENCES: readonly string[] = ['students', 'teachers', 'parents'];

export const FEATURES: readonly Feature[] = [
  { key: 'quizzes', icon: 'images/landing/feature-quiz.svg', tint: 'indigo' },
  { key: 'chat', icon: 'images/landing/feature-book.svg', tint: 'amber' },
  { key: 'flashcards', icon: 'images/landing/feature-flashcards.svg', tint: 'emerald' },
  { key: 'reviews', icon: 'images/landing/feature-reviews.svg', tint: 'blue' },
  { key: 'analytics', icon: 'images/landing/feature-analytics.svg', tint: 'indigo' },
  { key: 'lastNight', icon: 'images/landing/feature-last-night.svg', tint: 'amber' },
];

export const AUDIENCES: readonly Audience[] = [
  { role: 'student', icon: 'images/landing/audience-students.svg' },
  { role: 'teacher', icon: 'images/landing/audience-teachers.svg' },
  { role: 'parent', icon: 'images/landing/audience-parents.svg' },
];

export const STEPS: readonly Step[] = [
  { key: 'upload', icon: 'images/landing/step-upload.svg' },
  { key: 'learn', icon: 'images/landing/step-learn.svg' },
  { key: 'improve', icon: 'images/landing/step-trend.svg' },
];

const PLAN_FEATURES = ['quizzes', 'chat', 'books', 'extra'] as const;

export const PRICING_PLANS: readonly PricingPlan[] = [
  { key: 'basic', monthlyPrice: 5, features: PLAN_FEATURES, recommended: false },
  { key: 'plus', monthlyPrice: 12, features: PLAN_FEATURES, recommended: true },
  { key: 'premium', monthlyPrice: 24, features: PLAN_FEATURES, recommended: false },
];

/** Discount applied to the effective monthly price when billed yearly. */
export const YEARLY_DISCOUNT = 0.2;

/** Company pages are not built yet: they render as plain text until each gets a route. */
export const FOOTER_COMPANY_LINKS: readonly { key: string; route?: string }[] = [
  { key: 'about' },
  { key: 'contact' },
  { key: 'privacy' },
];
