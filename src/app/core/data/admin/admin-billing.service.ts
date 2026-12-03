import { computed, Injectable } from '@angular/core';
import { PaidPlanId, Payment, PlanSettings, Subscriber } from './admin.models';
import {
  paymentsSeed,
  PLANS_SEED,
  PLATFORM_STATS,
  RECOMMENDED_SEED,
  subscribersSeed,
} from './admin.mock';
import { stored } from './stored';

export interface RevenueMonth {
  /** First day of the month (ISO). */
  readonly month: string;
  readonly value: number;
}

/** Stripe-like card fee used for the "processing fee" of a payment (2.9% + $0.30). */
export function processingFee(amount: number): number {
  return Math.round((amount * 0.029 + 0.3) * 100) / 100;
}

/**
 * Plans, subscribers and payments (admin "Subscriptions" and "Payments").
 * TEMPORARY: mock data in localStorage until the billing API exists.
 */
@Injectable({ providedIn: 'root' })
export class AdminBillingService {
  private readonly planStore = stored<PlanSettings[]>('plans', () => [...PLANS_SEED]);
  private readonly recommendedStore = stored<PaidPlanId>('recommendedPlan', () => RECOMMENDED_SEED);
  private readonly subscriberStore = stored('subscribers', () => subscribersSeed(new Date()));
  private readonly paymentStore = stored('payments', () => paymentsSeed(new Date()));

  readonly plans = this.planStore.value;
  readonly recommended = this.recommendedStore.value;
  readonly subscribers = this.subscriberStore.value;
  readonly payments = this.paymentStore.value;

  /** Monthly recurring revenue: subscribers × price of every paid plan. */
  readonly mrr = computed(() => this.plans().reduce((sum, p) => sum + p.subscribers * p.price, 0));
  readonly paying = computed(() => this.plans().reduce((sum, p) => sum + p.subscribers, 0));

  /** Users per plan, free included, for the overview donut. */
  readonly distribution = computed(() => [
    { plan: 'free' as const, users: PLATFORM_STATS.freeUsers },
    ...this.plans().map((p) => ({ plan: p.id, users: p.subscribers })),
  ]);

  readonly stats = PLATFORM_STATS;

  /** Last 12 months of MRR, oldest first; the current month is the live MRR. */
  revenue(now = new Date()): RevenueMonth[] {
    const values = [...PLATFORM_STATS.revenueHistory, this.mrr()];
    return values.map((value, i) => {
      const month = new Date(now.getFullYear(), now.getMonth() - (values.length - 1 - i), 1, 12);
      return { month: month.toISOString(), value };
    });
  }

  savePlans(plans: PlanSettings[], recommended: PaidPlanId): void {
    this.planStore.set(plans);
    this.recommendedStore.set(recommended);
  }

  setSubscriberStatus(id: string, status: Subscriber['status'], now = new Date()): void {
    this.subscriberStore.update((subs) =>
      subs.map((s) => {
        if (s.id !== id) return s;
        if (status === 'cancelled') {
          const { renewsAt: _, ...rest } = s;
          return { ...rest, status };
        }
        const days = s.billing === 'yearly' ? 365 : 30;
        return { ...s, status, renewsAt: new Date(now.getTime() + days * 864e5).toISOString() };
      }),
    );
  }

  payment(id: string): Payment | undefined {
    return this.payments().find((p) => p.id === id);
  }

  /** Refunds a paid payment. */
  refund(id: string): void {
    this.paymentStore.update((payments) =>
      payments.map((p) => (p.id === id && p.status === 'paid' ? { ...p, status: 'refunded' } : p)),
    );
  }
}
