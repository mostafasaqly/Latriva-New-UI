import { TestBed } from '@angular/core/testing';
import { planPrice, SubscriptionService } from './subscription.service';

describe('SubscriptionService', () => {
  beforeEach(() => localStorage.removeItem('latriva.plan'));

  it('flags usage near and at the limit (Stitch: 24/30, 71/100, 3/3)', () => {
    const usage = TestBed.inject(SubscriptionService).usage();
    expect(usage.map((m) => m.state)).toEqual(['near', 'ok', 'full']);
    expect(usage.map((m) => m.percent)).toEqual([80, 71, 100]);
  });

  it('changes plan, ranks plans against it and remembers the choice', () => {
    const service = TestBed.inject(SubscriptionService);
    expect(service.current().id).toBe('basic');
    expect(service.nextPlan()?.id).toBe('plus');

    service.changePlan('plus');
    expect(service.rank('basic')).toBe(-1);
    expect(service.rank('premium')).toBe(1);
    expect(service.usage()[2].state).toBe('ok'); // 3 of 10 books
    expect(localStorage.getItem('latriva.plan')).toBe('plus');

    service.changePlan('premium');
    expect(service.nextPlan()).toBeUndefined();
    expect(service.usage().every((m) => m.limit === null)).toBe(true);
  });

  it('takes 20% off when billed yearly', () => {
    const plus = TestBed.inject(SubscriptionService).plans[1];
    expect(planPrice(plus, 'monthly')).toEqual({ perMonth: 12, perYear: 144 });
    expect(planPrice(plus, 'yearly')).toEqual({ perMonth: 9.6, perYear: 115.2 });
  });
});
