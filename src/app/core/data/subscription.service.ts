import { computed, Injectable, signal } from '@angular/core';
import {
  COMPARE_MOCK,
  PLANS_MOCK,
  subscriptionMock,
  YEARLY_DISCOUNT,
} from './mock/subscription.mock';
import { Billing, Plan, PLAN_IDS, PlanId, UsageKey } from './subscription.models';

const STORAGE_KEY = 'latriva.plan';

/** Share of a limit from which usage counts as "almost at your limit". */
export const NEAR_LIMIT = 0.8;

export interface UsageMeter {
  readonly key: UsageKey;
  readonly used: number;
  /** `null`: unlimited. */
  readonly limit: number | null;
  /** 0–100. */
  readonly percent: number;
  readonly state: 'ok' | 'near' | 'full';
}

/** Price shown for a plan: per month, and the yearly total when billed yearly. */
export function planPrice(plan: Plan, billing: Billing): { perMonth: number; perYear: number } {
  const perMonth =
    billing === 'yearly' ? Math.round(plan.price * (1 - YEARLY_DISCOUNT) * 100) / 100 : plan.price;
  return { perMonth, perYear: Math.round(perMonth * 12 * 100) / 100 };
}

/**
 * The student's plan and usage. TEMPORARY: mock data; a plan change is kept in localStorage
 * so the page and the sidebar agree until the billing API exists.
 */
@Injectable({ providedIn: 'root' })
export class SubscriptionService {
  private readonly state = signal(subscriptionMock());
  private readonly planId = signal<PlanId>(readPlan() ?? this.state().plan);

  readonly plans = PLANS_MOCK;
  readonly compare = COMPARE_MOCK;
  readonly yearlyDiscount = YEARLY_DISCOUNT;
  readonly renewsOn = computed(() => this.state().renewsOn);

  readonly current = computed(() => this.plans.find((p) => p.id === this.planId())!);

  /** The next plan up, or undefined on the top plan. */
  readonly nextPlan = computed(() => this.plans[PLAN_IDS.indexOf(this.planId()) + 1]);

  readonly usage = computed<UsageMeter[]>(() => {
    const { limits } = this.current();
    const used = this.state().used;
    return (Object.keys(used) as UsageKey[]).map((key) => {
      const limit = limits[key];
      const ratio = limit === null ? 0 : used[key] / limit;
      return {
        key,
        used: used[key],
        limit,
        percent: Math.min(100, Math.round(ratio * 100)),
        state: ratio >= 1 ? 'full' : ratio >= NEAR_LIMIT ? 'near' : 'ok',
      };
    });
  });

  /** Higher than the current plan: an upgrade; lower: a downgrade. */
  rank(id: PlanId): number {
    return PLAN_IDS.indexOf(id) - PLAN_IDS.indexOf(this.planId());
  }

  changePlan(id: PlanId): void {
    this.planId.set(id);
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // Storage unavailable (private mode): the change lasts for this visit.
    }
  }
}

function readPlan(): PlanId | null {
  const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(STORAGE_KEY);
  return PLAN_IDS.includes(raw as PlanId) ? (raw as PlanId) : null;
}
