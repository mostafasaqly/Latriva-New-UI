import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import {
  PAYMENT_METHODS,
  PAYMENT_STATUS_TONE,
  PAYMENT_STATUSES,
  PaymentMethod,
  PaymentStatus,
} from '@core/data/admin/admin.models';
import { AdminBillingService } from '@core/data/admin/admin-billing.service';
import { Icon } from '@shared/components/icon/icon';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { injectPlural } from '@shared/utils/plural';
import { injectFormat } from '../admin';
import { Select, SelectOption } from '@shared/components/select/select';

const MONTH_MS = 30 * 864e5;

/**
 * Admin "Payments": every transaction with its status, filtered by search, status and method.
 * The details drawer (refund, receipt) is the child route `payments/:id`.
 */
@Component({
  selector: 'app-admin-payments',
  imports: [Select, SelectOption, RouterLink, RouterOutlet, TranslocoDirective, Icon, StatCard],
  providers: [provideTranslocoScope('admin')],
  templateUrl: './payments.html',
  styleUrl: './payments.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPayments {
  private readonly data = inject(AdminBillingService);

  protected readonly format = injectFormat();
  protected readonly plural = injectPlural();
  protected readonly statuses = PAYMENT_STATUSES;
  protected readonly methods = PAYMENT_METHODS;
  protected readonly statusTone = PAYMENT_STATUS_TONE;

  /** Figures of the last 30 days. */
  protected readonly kpis = computed(() => {
    const since = Date.now() - MONTH_MS;
    const recent = this.data.payments().filter((p) => new Date(p.at).getTime() >= since);
    const sum = (status: PaymentStatus) =>
      recent.filter((p) => p.status === status).reduce((total, p) => total + p.amount, 0);
    const count = (status: PaymentStatus) => recent.filter((p) => p.status === status).length;
    return {
      revenue: sum('paid'),
      paid: count('paid'),
      failed: count('failed'),
      refunded: sum('refunded'),
    };
  });

  protected readonly search = signal('');
  protected readonly status = signal<PaymentStatus | ''>('');
  protected readonly method = signal<PaymentMethod | ''>('');

  protected readonly payments = computed(() => {
    const q = this.search().trim().toLowerCase();
    return this.data
      .payments()
      .filter(
        (p) =>
          (!this.status() || p.status === this.status()) &&
          (!this.method() || p.method === this.method()) &&
          (!q || p.id.toLowerCase().includes(q) || p.user.toLowerCase().includes(q)),
      );
  });

  protected readonly filtered = computed(() => !!(this.search() || this.status() || this.method()));

  protected clearFilters(): void {
    this.search.set('');
    this.status.set('');
    this.method.set('');
  }
}
