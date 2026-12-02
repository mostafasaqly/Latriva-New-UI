import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { Billing, Plan } from '@core/data/subscription.models';
import { planPrice } from '@core/data/subscription.service';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { formatAmount } from './format-amount';

/** One plan of "Choose your plan": name, price for the billing period, highlights, action. */
@Component({
  selector: 'app-plan-card',
  imports: [TranslocoDirective, Button, Icon],
  templateUrl: './plan-card.html',
  styleUrl: './plan-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'card',
    '[class.is-recommended]': 'plan().recommended',
    '[attr.aria-current]': "rank() === 0 ? 'true' : null",
  },
})
export class PlanCard {
  readonly plan = input.required<Plan>();
  readonly billing = input.required<Billing>();
  /** Position against the current plan: 0 current, > 0 upgrade, < 0 downgrade. */
  readonly rank = input.required<number>();
  readonly choose = output();

  protected readonly price = computed(() => {
    const price = planPrice(this.plan(), this.billing());
    return { perMonth: formatAmount(price.perMonth), perYear: formatAmount(price.perYear) };
  });
}
