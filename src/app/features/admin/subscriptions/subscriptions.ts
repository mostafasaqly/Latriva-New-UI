import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  linkedSignal,
  signal,
  untracked,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import {
  PAID_PLAN_IDS,
  PaidPlanId,
  PLAN_TONE,
  PlanSettings,
  Subscriber,
  SUBSCRIBER_STATUS_TONE,
  SUBSCRIBER_STATUSES,
  SubscriberStatus,
} from '@core/data/admin/admin.models';
import { AdminBillingService } from '@core/data/admin/admin-billing.service';
import { Avatar } from '@shared/components/avatar/avatar';
import { Button } from '@shared/components/button/button';
import { ConfirmDialog } from '@shared/components/confirm-dialog/confirm-dialog';
import { Icon } from '@shared/components/icon/icon';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { injectFormat, ROLE_TONE } from '../admin';
import { Select, SelectOption } from '@shared/components/select/select';

/** Limits a plan card edits; empty means unlimited. */
const LIMITS = ['quizzes', 'chat', 'books'] as const;

/**
 * Admin "Subscriptions": revenue figures, the editable price and limits of each paid plan (one
 * of them recommended on the pricing page) and the subscriber list with cancel / reactivate.
 */
@Component({
  selector: 'app-admin-subscriptions',
  imports: [
    Select,
    SelectOption,
    ReactiveFormsModule,
    TranslocoDirective,
    Avatar,
    Button,
    ConfirmDialog,
    Icon,
    StatCard,
  ],
  providers: [provideTranslocoScope('admin')],
  templateUrl: './subscriptions.html',
  styleUrl: './subscriptions.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminSubscriptions {
  private readonly data = inject(AdminBillingService);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly format = injectFormat();
  protected readonly stats = this.data.stats;
  protected readonly mrr = this.data.mrr;
  protected readonly paying = this.data.paying;
  protected readonly plans = this.data.plans;
  protected readonly limits = LIMITS;
  protected readonly planIds = PAID_PLAN_IDS;
  protected readonly planTone = PLAN_TONE;
  protected readonly roleTone = ROLE_TONE;
  protected readonly statuses = SUBSCRIBER_STATUSES;
  protected readonly statusTone = SUBSCRIBER_STATUS_TONE;

  /* ---------- plans and pricing ---------- */
  protected readonly form = this.fb.group({
    basic: this.planGroup(),
    plus: this.planGroup(),
    premium: this.planGroup(),
  });

  protected readonly recommended = linkedSignal(() => this.data.recommended());
  protected readonly saved = signal(false);

  constructor() {
    effect(() => {
      const plans = this.plans();
      untracked(() => this.fill(plans));
    });
  }

  private planGroup() {
    const limit = () =>
      this.fb.control<number | null>(null, [Validators.min(1), Validators.max(100000)]);
    return this.fb.group({
      price: this.fb.control<number | null>(null, [
        Validators.required,
        Validators.min(0),
        Validators.max(10000),
      ]),
      quizzes: limit(),
      chat: limit(),
      books: limit(),
    });
  }

  private fill(plans: readonly PlanSettings[]): void {
    for (const plan of plans) {
      this.form.controls[plan.id].reset({
        price: plan.price,
        quizzes: plan.quizzes,
        chat: plan.chat,
        books: plan.books,
      });
    }
  }

  protected invalid(plan: PaidPlanId, field: 'price' | (typeof LIMITS)[number]): boolean {
    const c = this.form.controls[plan].controls[field];
    return c.touched && c.invalid;
  }

  protected setRecommended(plan: PaidPlanId): void {
    this.recommended.set(plan);
    this.saved.set(false);
  }

  protected savePricing(): void {
    this.saved.set(false);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.host.nativeElement.querySelector<HTMLElement>('.plans [aria-invalid="true"]')?.focus();
      return;
    }
    const value = this.form.getRawValue();
    const whole = (n: number | null) => (n === null ? null : Math.round(n));
    this.data.savePlans(
      this.plans().map((p) => ({
        ...p,
        price: Math.round((value[p.id].price ?? 0) * 100) / 100,
        quizzes: whole(value[p.id].quizzes),
        chat: whole(value[p.id].chat),
        books: whole(value[p.id].books),
      })),
      this.recommended(),
    );
    this.saved.set(true);
  }

  /* ---------- subscribers ---------- */
  protected readonly search = signal('');
  protected readonly plan = signal<PaidPlanId | ''>('');
  protected readonly status = signal<SubscriberStatus | ''>('');

  protected readonly subscribers = computed(() => {
    const q = this.search().trim().toLowerCase();
    return this.data
      .subscribers()
      .filter(
        (s) =>
          (!this.plan() || s.plan === this.plan()) &&
          (!this.status() || s.status === this.status()) &&
          (!q || s.name.toLowerCase().includes(q)),
      );
  });

  protected readonly filtered = computed(() => !!(this.search() || this.plan() || this.status()));

  protected clearFilters(): void {
    this.search.set('');
    this.plan.set('');
    this.status.set('');
  }

  protected readonly cancelling = signal<Subscriber | null>(null);
  protected readonly confirmOpen = signal(false);

  protected askCancel(subscriber: Subscriber): void {
    this.cancelling.set(subscriber);
    this.confirmOpen.set(true);
  }

  protected confirmCancel(): void {
    const subscriber = this.cancelling();
    if (subscriber) this.data.setSubscriberStatus(subscriber.id, 'cancelled');
  }

  protected reactivate(subscriber: Subscriber): void {
    this.data.setSubscriberStatus(subscriber.id, 'active');
  }
}
