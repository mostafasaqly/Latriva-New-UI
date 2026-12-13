import { ChangeDetectionStrategy, Component } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Avatar } from '@shared/components/avatar/avatar';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';

const SEATS = [{ name: 'Omar Hassan', grade: 10 }, { name: 'Layla Hassan', grade: 8 }, { name: 'Yusuf Hassan', grade: 9 }];
const INVOICES = [{ id: 'INV-2026-010', date: 'Oct 1, 2026', amount: 29 }, { id: 'INV-2026-009', date: 'Sep 1, 2026', amount: 29 }, { id: 'INV-2026-008', date: 'Aug 1, 2026', amount: 29 }];

/** Stitch: "Billing & Family Plan": plan, seats used, payment method and invoices. */
@Component({
  selector: 'app-parent-billing',
  imports: [Avatar, Button, Icon, ProgressBar, TranslocoDirective],
  providers: [provideTranslocoScope('parent')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'parent.billing'">
      <header><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></header>
      <div class="cp-split" style="--cp-side: 380px">
        <div class="cp-stack">
          <section class="card cp-card"><div class="cp-row"><span class="icon-tile tone-primary"><app-icon name="family" [size]="20" /></span><div class="cp-row__main"><h2 class="card__title">{{ t('plan') }}</h2><p class="cp-meta">{{ t('renews', { date: 'Nov 1, 2026' }) }}</p></div><span class="chip tone-success">{{ t('active') }}</span></div>
            <p class="cp-row"><strong class="cp-figure">&#36;29</strong><span class="cp-meta">{{ t('perMonth') }}</span></p>
            <div><p class="cp-row"><span class="cp-muted cp-row__main">{{ t('seats') }}</span><strong>3 / 4</strong></p><app-progress-bar [value]="75" [label]="t('seats')" /></div>
            <div class="cp-row"><button appButton type="button">{{ t('change') }}</button><button appButton variant="outline-danger" type="button">{{ t('cancel') }}</button></div></section>
          <section class="card table-card"><div class="pad"><h2 class="card__title">{{ t('invoices') }}</h2></div>
            <div class="table-scroll"><table class="data-table"><thead><tr><th>{{ t('cols.id') }}</th><th>{{ t('cols.date') }}</th><th>{{ t('cols.amount') }}</th><th></th></tr></thead><tbody>
              @for (i of invoices; track i.id) { <tr><td>{{ i.id }}</td><td>{{ i.date }}</td><td>&#36;{{ i.amount }}</td><td><button type="button" class="row-action" [attr.aria-label]="t('download')"><app-icon name="download" [size]="14" /></button></td></tr> }</tbody></table></div></section>
        </div>
        <div class="cp-stack">
          <section class="card cp-card"><h2 class="card__title">{{ t('children') }}</h2>
            <ul class="cp-stack list">@for (s of seats; track s.name) { <li class="cp-row"><app-avatar [name]="s.name" /><div class="cp-row__main"><p class="cp-title">{{ s.name }}</p><p class="cp-meta">{{ t('grade', { n: s.grade }) }}</p></div></li> }</ul>
            <button appButton variant="outline" type="button"><app-icon name="user-plus" [size]="16" />{{ t('addChild') }}</button></section>
          <section class="card cp-card"><h2 class="card__title">{{ t('payment') }}</h2><p class="cp-row"><span class="icon-tile tone-neutral"><app-icon name="card" [size]="20" /></span><span class="cp-row__main"><span class="cp-title">Visa •••• 4242</span><span class="cp-meta">{{ t('expires', { date: '08/28' }) }}</span></span></p><button appButton variant="soft" type="button">{{ t('updateCard') }}</button></section>
        </div>
      </div>
    </ng-container>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .pad { padding: 20px 20px 0; } .list { margin: 0; padding: 0; list-style: none; }
    .cp-figure { font-size: 36px; }
  `,
})
export class BillingFamilyPlan { protected readonly seats = SEATS; protected readonly invoices = INVOICES; }
