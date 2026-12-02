import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { PLAN_IDS } from '@core/data/subscription.models';
import { SubscriptionService } from '@core/data/subscription.service';
import { Icon } from '@shared/components/icon/icon';

/** "Compare plans" table: limits first, then what each plan includes. Plus is highlighted. */
@Component({
  selector: 'app-plan-compare',
  imports: [TranslocoDirective, Icon],
  templateUrl: './plan-compare.html',
  styleUrl: './plan-compare.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'card', role: 'region', 'aria-labelledby': 'compare-title' },
})
export class PlanCompare {
  protected readonly subscription = inject(SubscriptionService);
  protected readonly planIds = PLAN_IDS;

  /** Cell content: number, unlimited or included. */
  protected cell(value: number | boolean | null): 'yes' | 'no' | 'unlimited' | number {
    return value === true ? 'yes' : value === false ? 'no' : value === null ? 'unlimited' : value;
  }
}
