import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';

const INVOICES = [
  { id: 'INV-2026-104', date: 'Oct 28, 2026', amount: 5, status: 'paid' },
  { id: 'INV-2026-098', date: 'Sep 28, 2026', amount: 5, status: 'paid' },
  { id: 'INV-2026-089', date: 'Aug 28, 2026', amount: 5, status: 'paid' },
  { id: 'INV-2026-074', date: 'Jul 28, 2026', amount: 5, status: 'refunded' },
  { id: 'INV-2026-061', date: 'Jun 28, 2026', amount: 5, status: 'paid' },
] as const;

/** Stitch: "Invoices & Billing History": plan, next charge, card and downloadable receipts. */
@Component({
  selector: 'app-student-invoices',
  imports: [Button, Icon, RouterLink, TranslocoDirective],
  providers: [provideTranslocoScope('student')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'student.invoices'">
      <header class="cp-head">
        <div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <a appButton variant="soft" routerLink="/student/subscription"><app-icon name="settings" [size]="18" />{{ t('manage') }}</a>
      </header>
      <section class="cp-kpis" style="grid-template-columns: repeat(auto-fit, minmax(260px, 1fr))">
        <article class="card cp-card"><p class="cp-row"><span class="icon-tile tone-primary"><app-icon name="award" [size]="20" /></span><span class="cp-title cp-row__main">{{ t('plan') }}</span><span class="chip tone-success">{{ t('active') }}</span></p><p class="cp-figure">{{ t('planValue') }}</p><p class="cp-meta">{{ t('planNote') }}</p></article>
        <article class="card cp-card"><p class="cp-row"><span class="icon-tile tone-warning"><app-icon name="calendar" [size]="20" /></span><span class="cp-title cp-row__main">{{ t('next') }}</span></p><p class="cp-figure">Nov 28, 2026</p><p class="cp-meta">{{ t('nextNote', { amount: '$5.00' }) }}</p></article>
        <article class="card cp-card"><p class="cp-row"><span class="icon-tile tone-neutral"><app-icon name="card" [size]="20" /></span><span class="cp-title cp-row__main">{{ t('method') }}</span><button type="button" class="link">{{ t('update') }}</button></p><p class="cp-figure">Visa •••• 4242</p><p class="cp-meta">{{ t('expires', { date: '09/2029' }) }}</p></article>
      </section>
      <section class="card table-card">
        <div class="head"><div><h2 class="card__title">{{ t('history') }}</h2><p class="card__subtitle">{{ t('historyText') }}</p></div><span class="chip tone-neutral">{{ t('count', { count: invoices.length }) }}</span></div>
        <div class="table-scroll"><table class="data-table">
          <thead><tr><th scope="col">{{ t('cols.id') }}</th><th scope="col">{{ t('cols.date') }}</th><th scope="col">{{ t('cols.description') }}</th><th scope="col">{{ t('cols.amount') }}</th><th scope="col">{{ t('cols.status') }}</th><th scope="col" class="is-end">{{ t('cols.action') }}</th></tr></thead>
          <tbody>
            @for (i of invoices; track i.id) {
              <tr>
                <td class="is-strong">{{ i.id }}</td><td>{{ i.date }}</td><td>{{ t('desc') }}</td><td class="is-strong">\${{ i.amount.toFixed(2) }}</td>
                <td><span class="chip" [class]="i.status === 'paid' ? 'tone-success' : 'tone-neutral'">{{ t('statuses.' + i.status) }}</span></td>
                <td class="is-end"><button type="button" class="link dl" (click)="download(i.id)"><app-icon name="download" [size]="16" />{{ t('download') }}</button></td>
              </tr>
            }
          </tbody>
        </table></div>
      </section>
    </ng-container>
  `,
  styles: `:host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; } .head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 20px 24px; border-bottom: 1px solid var(--color-border-subtle); } .dl { display: inline-flex; align-items: center; gap: 6px; }`,
})
export class Invoices {
  protected readonly invoices = INVOICES;
  protected download(id: string): void {
    const url = URL.createObjectURL(new Blob([`Latriva receipt ${id}\n`], { type: 'text/plain' }));
    Object.assign(document.createElement('a'), { href: url, download: `${id}.txt` }).click();
    URL.revokeObjectURL(url);
  }
}
