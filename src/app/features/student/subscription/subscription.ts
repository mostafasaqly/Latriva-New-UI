import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Billing, Plan } from '@core/data/subscription.models';
import { planPrice, SubscriptionService } from '@core/data/subscription.service';
import { LanguageService } from '@core/i18n/language.service';
import { Button } from '@shared/components/button/button';
import { ConfirmDialog } from '@shared/components/confirm-dialog/confirm-dialog';
import { Icon } from '@shared/components/icon/icon';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';
import { Segmented, SegmentedItem } from '@shared/components/segmented/segmented';
import { formatAmount } from './format-amount';
import { PlanCard } from './plan-card';
import { PlanCompare } from './plan-compare';

type Translate = (key: string, params?: Record<string, unknown>) => string;

const BILLINGS: readonly Billing[] = ['monthly', 'yearly'];

/** Student plan, usage and plan comparison (Stitch: "Subscription"). */
@Component({
  selector: 'app-student-subscription',
  imports: [
    TranslocoDirective,
    Button,
    ConfirmDialog,
    Icon,
    ProgressBar,
    Segmented,
    PlanCard,
    PlanCompare,
  ],
  providers: [provideTranslocoScope('student')],
  templateUrl: './subscription.html',
  styleUrl: './subscription.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Subscription {
  private readonly language = inject(LanguageService).language;
  protected readonly subscription = inject(SubscriptionService);

  protected readonly billing = signal<Billing>('monthly');
  protected readonly current = this.subscription.current;
  protected readonly next = this.subscription.nextPlan;
  protected readonly usage = this.subscription.usage;

  /** Plan waiting for confirmation, and the last change made (announced). */
  protected readonly pending = signal<Plan | null>(null);
  protected readonly dialogOpen = signal(false);
  protected readonly changed = signal<Plan | null>(null);

  protected readonly currentPrice = computed(() => formatAmount(this.current().price));

  protected readonly renewsOn = computed(() => {
    const date = new Date(this.subscription.renewsOn() + 'T12:00:00');
    const locale = this.language() === 'ar' ? 'ar-u-nu-latn' : 'en';
    return {
      full: new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(date),
      short: new Intl.DateTimeFormat(locale, { month: 'long', day: 'numeric' }).format(date),
    };
  });

  protected billingItems(t: Translate): SegmentedItem[] {
    return BILLINGS.map((value) => ({
      value,
      label: t('billing.' + value, { percent: this.subscription.yearlyDiscount * 100 }),
    }));
  }

  protected setBilling(value: string): void {
    if ((BILLINGS as readonly string[]).includes(value)) this.billing.set(value as Billing);
  }

  protected ask(plan: Plan): void {
    this.pending.set(plan);
    this.dialogOpen.set(true);
  }

  protected confirm(): void {
    const plan = this.pending();
    if (!plan) return;
    this.subscription.changePlan(plan.id);
    this.changed.set(plan);
  }

  /** Price text of the plan waiting for confirmation, for the dialog. */
  protected pendingPrice(): string {
    const plan = this.pending();
    if (!plan) return '';
    const price = planPrice(plan, this.billing());
    return '$' + formatAmount(this.billing() === 'yearly' ? price.perYear : price.perMonth);
  }
}
