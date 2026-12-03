import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { map } from 'rxjs';
import { PAYMENT_STATUS_TONE, Payment } from '@core/data/admin/admin.models';
import { AdminBillingService, processingFee } from '@core/data/admin/admin-billing.service';
import { Button } from '@shared/components/button/button';
import { ConfirmDialog } from '@shared/components/confirm-dialog/confirm-dialog';
import { Drawer } from '@shared/components/drawer/drawer';
import { Icon } from '@shared/components/icon/icon';
import { IconName } from '@shared/components/icon/icons';
import { injectFormat } from '../admin';

const METHOD_ICON: Readonly<Record<Payment['method'], IconName>> = {
  card: 'card',
  wallet: 'wallet',
  bank: 'home',
};

/**
 * Stitch "Admin Payment Details Drawer": amount, status, transaction facts and fees, with a
 * refund (paid payments only) and a downloadable receipt. Route `payments/:id`.
 */
@Component({
  selector: 'app-payment-drawer',
  imports: [TranslocoDirective, Button, ConfirmDialog, Drawer, Icon],
  providers: [provideTranslocoScope('admin')],
  templateUrl: './payment-drawer.html',
  styleUrl: './payment-drawer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaymentDrawer {
  private readonly data = inject(AdminBillingService);
  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);

  protected readonly format = injectFormat();
  protected readonly statusTone = PAYMENT_STATUS_TONE;
  protected readonly methodIcon = METHOD_ICON;

  private readonly id = toSignal(inject(ActivatedRoute).paramMap.pipe(map((p) => p.get('id') ?? '')), {
    initialValue: '',
  });
  protected readonly payment = computed(() => this.data.payment(this.id()));

  /** Fee is only charged on money that moved (paid or refunded). */
  protected readonly fee = computed(() => {
    const p = this.payment();
    return p && (p.status === 'paid' || p.status === 'refunded') ? processingFee(p.amount) : 0;
  });

  protected readonly confirmOpen = signal(false);

  protected close(): void {
    void this.router.navigate(['/admin/payments']);
  }

  protected refund(): void {
    const p = this.payment();
    if (p) this.data.refund(p.id);
  }

  /** Plain-text receipt in the current language. */
  protected downloadReceipt(): void {
    const p = this.payment();
    if (!p) return;
    const t = (key: string, params?: Record<string, unknown>) =>
      this.transloco.translate(`admin.${key}`, params);
    const lines = [
      `Latriva · ${t('paymentDrawer.receipt')}`,
      '',
      `${t('paymentDrawer.fields.id')}: ${p.id}`,
      `${t('paymentDrawer.fields.user')}: ${p.user}`,
      `${t('paymentDrawer.fields.plan')}: ${t('common.plans.' + p.plan)}`,
      `${t('paymentDrawer.fields.method')}: ${t('payments.methods.' + p.method)} (${this.reference(p)})`,
      `${t('paymentDrawer.fields.date')}: ${this.format.date(p.at)}`,
      `${t('paymentDrawer.fields.status')}: ${t('payments.statuses.' + p.status)}`,
      `${t('paymentDrawer.amount')}: ${this.format.money(p.amount)}`,
    ];
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `latriva-receipt-${p.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  /** "•••• 4242" for cards and wallets; the bank transfer reference as is. */
  protected reference(p: Payment): string {
    return p.method === 'bank' ? p.reference : `•••• ${p.reference}`;
  }
}
