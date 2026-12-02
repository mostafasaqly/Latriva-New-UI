import { CompareRow, Plan, SubscriptionState } from '../subscription.models';

/** Yearly billing takes this share off the monthly price. */
export const YEARLY_DISCOUNT = 0.2;

/** Plans as drawn in Stitch (prices are placeholders until the admin sets them). */
export const PLANS_MOCK: readonly Plan[] = [
  {
    id: 'basic',
    price: 5,
    limits: { quizzes: 30, chat: 100, books: 3 },
    highlights: ['quizzes', 'chat', 'books', 'flashcards'],
  },
  {
    id: 'plus',
    price: 12,
    limits: { quizzes: 150, chat: 500, books: 10 },
    highlights: ['quizzes', 'chat', 'books', 'reviewAnalytics'],
    recommended: true,
  },
  {
    id: 'premium',
    price: 24,
    limits: { quizzes: null, chat: null, books: null },
    highlights: ['quizzes', 'chat', 'books', 'supportSharing'],
  },
];

const all = { basic: true, plus: true, premium: true };
const fromPlus = { basic: false, plus: true, premium: true };
const premiumOnly = { basic: false, plus: false, premium: true };

export const COMPARE_MOCK: readonly CompareRow[] = [
  { key: 'quizzes', values: { basic: 30, plus: 150, premium: null } },
  { key: 'chat', values: { basic: 100, plus: 500, premium: null } },
  { key: 'books', values: { basic: 3, plus: 10, premium: null } },
  { key: 'flashcards', values: all },
  { key: 'weakChapters', values: all },
  { key: 'bilingual', values: all },
  { key: 'lastNightReview', values: fromPlus },
  { key: 'analytics', values: fromPlus },
  { key: 'pdfUploads', values: fromPlus },
  { key: 'sharing', values: premiumOnly },
  { key: 'support', values: premiumOnly },
];

/** The student is on Basic; renewal is a few weeks away so the dates stay live. */
export function subscriptionMock(now = new Date()): SubscriptionState {
  const renews = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 26);
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    plan: 'basic',
    renewsOn: `${renews.getFullYear()}-${pad(renews.getMonth() + 1)}-${pad(renews.getDate())}`,
    used: { quizzes: 24, chat: 71, books: 3 },
  };
}
