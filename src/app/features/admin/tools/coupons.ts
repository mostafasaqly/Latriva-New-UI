import { ChangeDetectionStrategy, Component, computed, signal, inject } from '@angular/core';
import { ConfirmService } from '@shared/components/toast/confirm.service';
import { ToastService } from '@shared/components/toast/toast.service';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { Switch } from '@shared/components/switch/switch';

interface Coupon { id: number; code: string; pct: number; used: number; max: number; expires: string; active: boolean }

/** Stitch: "Coupons & Discounts": create codes, track redemptions and switch them on or off. */
@Component({
  selector: 'app-admin-coupons',
  imports: [Button, Icon, StatCard, Switch, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.coupons'">
      <header class="cp-head"><div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <div class="cp-head__actions"><button appButton type="button" (click)="adding.set(!adding())"><app-icon name="plus" [size]="18" />{{ t('new') }}</button></div></header>
      @if (adding()) {
        <form class="card cp-card add" (submit)="$event.preventDefault(); add(c.value, p.value, m.value); c.value = ''">
          <div><label class="label" for="cp-c">{{ t('form.code') }}</label><input #c id="cp-c" class="input" required /></div>
          <div><label class="label" for="cp-p">{{ t('form.percent') }}</label><input #p id="cp-p" class="input" type="number" min="1" max="100" value="10" /></div>
          <div><label class="label" for="cp-m">{{ t('form.max') }}</label><input #m id="cp-m" class="input" type="number" min="1" value="100" /></div>
          <button appButton type="submit">{{ t('form.save') }}</button>
        </form>
      }
      <section class="cp-kpis">
        <app-stat-card layout="inline" icon="award" tone="primary" [label]="t('active')" [value]="activeCount()" />
        <app-stat-card layout="inline" icon="users" tone="success" [label]="t('redemptions')" [value]="redemptions()" />
        <app-stat-card layout="inline" icon="dollar" tone="warning" [label]="t('avg')" [value]="avg()" unit="%" />
      </section>
      <section class="card table-card"><div class="table-scroll"><table class="data-table"><thead><tr><th>{{ t('cols.code') }}</th><th>{{ t('cols.discount') }}</th><th>{{ t('cols.usage') }}</th><th>{{ t('cols.expires') }}</th><th>{{ t('cols.status') }}</th><th></th></tr></thead><tbody>
        @for (c of list(); track c.id) {
          <tr><td><code class="chip tone-primary">{{ c.code }}</code></td><td><strong>{{ c.pct }}%</strong></td><td>{{ c.used }} / {{ c.max }}</td><td>{{ c.expires }}</td>
            <td><app-switch [checked]="c.active" (checkedChange)="toggle(c.id)" [label]="c.code" /></td>
            <td><button type="button" class="row-action row-action--danger" [attr.aria-label]="t('delete')" (click)="remove(c.id)"><app-icon name="trash" [size]="14" /></button></td></tr>
        } @empty { <tr><td colspan="6" class="empty-state">{{ t('empty') }}</td></tr> }
      </tbody></table></div></section>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .add { display: grid; grid-template-columns: 2fr 1fr 1fr auto; gap: 16px; align-items: end; }
    @container page (width < 700px) { .add { grid-template-columns: 1fr 1fr; } }
  `,
})
export class Coupons {
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private async ok(): Promise<boolean> {
    const t = (k: string) => this.transloco.translate('common.confirm.' + k);
    return this.confirm.ask({ heading: t('deleteHeading'), text: t('deleteText'), confirmLabel: t('delete'), danger: true });
  }
  protected readonly adding = signal(false);
  protected readonly list = signal<Coupon[]>([
    { id: 1, code: 'WELCOME20', pct: 20, used: 312, max: 1000, expires: '2027-01-31', active: true },
    { id: 2, code: 'BACKTOSCHOOL', pct: 30, used: 980, max: 1000, expires: '2026-10-01', active: false },
    { id: 3, code: 'FAMILY15', pct: 15, used: 87, max: 500, expires: '2027-03-15', active: true },
  ]);
  protected readonly activeCount = computed(() => this.list().filter((c) => c.active).length);
  protected readonly redemptions = computed(() => this.list().reduce((n, c) => n + c.used, 0));
  protected readonly avg = computed(() => Math.round(this.list().reduce((n, c) => n + c.pct, 0) / (this.list().length || 1)));
  protected toggle(id: number): void { this.list.update((l) => l.map((c) => (c.id === id ? { ...c, active: !c.active } : c))); }
  protected async remove(id: number): Promise<void> {
    if (!(await this.ok())) return;
    this.list.update((l) => l.filter((c) => c.id !== id));
    this.toast.deleted();
  }
  protected add(code: string, pct: string, max: string): void {
    if (!code.trim()) return;
    this.list.update((l) => [{ id: Date.now(), code: code.trim().toUpperCase(), pct: +pct, used: 0, max: +max, expires: '2027-12-31', active: true }, ...l]);
    this.adding.set(false);
  }
}
