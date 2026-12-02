/** Shapes the Subscription page reads (API shape). */

export type PlanId = 'basic' | 'plus' | 'premium';
export const PLAN_IDS: readonly PlanId[] = ['basic', 'plus', 'premium'];

export type Billing = 'monthly' | 'yearly';

/** Monthly limits; `null` means unlimited. */
export interface PlanLimits {
  readonly quizzes: number | null;
  readonly chat: number | null;
  readonly books: number | null;
}

export type UsageKey = keyof PlanLimits;

export interface Plan {
  readonly id: PlanId;
  /** Price per month in USD, billed monthly. */
  readonly price: number;
  readonly limits: PlanLimits;
  /** Keys of the highlights listed on the plan card (texts in the translations). */
  readonly highlights: readonly string[];
  readonly recommended?: boolean;
}

/** One row of "Compare plans": a number, unlimited (`null`) or included (true / false). */
export interface CompareRow {
  readonly key: string;
  readonly values: Readonly<Record<PlanId, number | boolean | null>>;
}

export interface SubscriptionState {
  readonly plan: PlanId;
  /** ISO date of the next renewal (limits reset then too). */
  readonly renewsOn: string;
  readonly used: Readonly<Record<UsageKey, number>>;
}
