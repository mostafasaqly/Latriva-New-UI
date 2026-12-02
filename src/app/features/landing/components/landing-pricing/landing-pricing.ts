import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { RouterLink } from '@angular/router';
import { Button } from '@shared/components/button/button';
import { SectionHeading } from '@shared/components/section-heading/section-heading';
import { PRICING_PLANS, YEARLY_DISCOUNT } from '../../landing.data';

export type BillingCycle = 'monthly' | 'yearly';

@Component({
  selector: 'app-landing-pricing',
  imports: [TranslocoDirective, CurrencyPipe, RouterLink, Button, SectionHeading],
  templateUrl: './landing-pricing.html',
  styleUrl: './landing-pricing.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LandingPricing {
  protected readonly billing = signal<BillingCycle>('monthly');
  protected readonly discountPercent = Math.round(YEARLY_DISCOUNT * 100);

  protected readonly plans = computed(() => {
    const yearly = this.billing() === 'yearly';
    return PRICING_PLANS.map((plan) => {
      const price = yearly ? plan.monthlyPrice * (1 - YEARLY_DISCOUNT) : plan.monthlyPrice;
      // $5 stays "$5"; $9.6 shows as "$9.60", never "$9.6".
      return { ...plan, price, digits: Number.isInteger(price) ? '1.0-0' : '1.2-2' };
    });
  });

  protected setBilling(cycle: BillingCycle): void {
    this.billing.set(cycle);
  }
}
