import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Switch } from '@shared/components/switch/switch';
import { ToastService } from '@shared/components/toast/toast.service';

type Flag = 'review' | 'pdf' | 'sharing' | 'support';
interface Plan {
  id: number; name: string; recommended: boolean; price: number; discount: number;
  quizzes: number; chat: number; books: number; seats: number; flags: Record<Flag, boolean>;
}
type NumField = 'price' | 'discount' | 'quizzes' | 'chat' | 'books' | 'seats';

const FLAGS: Flag[] = ['review', 'pdf', 'sharing', 'support'];
const PREVIEW_FLAGS: Flag[] = ['review', 'pdf', 'support'];
const QUOTAS: NumField[] = ['quizzes', 'chat', 'books', 'seats'];

/** Stitch: "Plans Editor": editable plan cards (name, price, yearly discount, quotas, feature flags) + live comparison. */
@Component({
  selector: 'app-admin-plans-editor',
  imports: [Button, Icon, Switch, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.plansEditor'">
      <header class="cp-head">
        <div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <div class="cp-head__actions">
          <button appButton variant="soft" type="button" (click)="add()"><app-icon name="plus" [size]="18" />{{ t('add') }}</button>
          <button appButton type="button" (click)="publish()"><app-icon name="upload" [size]="18" />{{ t('publish') }}</button>
        </div>
      </header>

      <section class="cp-grid" style="--cp-cols: 3" [attr.aria-label]="t('plans')">
        @for (p of plans(); track p.id) {
          <article class="card cp-card plan" [class.is-recommended]="p.recommended">
            <div class="plan__head">
              <div class="plan__name">
                <div class="plan__label-row"><label class="plan__label" [for]="'pe-n-' + p.id">{{ t('planName') }}</label>@if (p.recommended) { <span class="chip tone-primary">{{ t('recommended') }}</span> }</div>
                <input [id]="'pe-n-' + p.id" class="input plan__name-input" [value]="p.name" (input)="patch(p.id, { name: $any($event.target).value })" />
              </div>
              <div class="plan__rec"><app-switch [checked]="p.recommended" (checkedChange)="setRecommended(p.id, $event)" [label]="t('recommended') + ' · ' + p.name" /><span>{{ t('recommended') }}</span></div>
            </div>
            <div class="plan__two">
              <div><label class="label" [for]="'pe-p-' + p.id">{{ t('price') }}</label><div class="affix"><span class="affix__lead">$</span><input [id]="'pe-p-' + p.id" class="input affix__lead-pad" type="number" min="0" [value]="p.price" (input)="num(p.id, 'price', $event)" /></div></div>
              <div><label class="label" [for]="'pe-d-' + p.id">{{ t('discount') }}</label><div class="affix"><input [id]="'pe-d-' + p.id" class="input affix__trail-pad" type="number" min="0" max="100" [value]="p.discount" (input)="num(p.id, 'discount', $event)" /><span class="affix__trail">%</span></div></div>
            </div>
            <div class="plan__block">
              <h3 class="plan__sub">{{ t('quotas') }}</h3>
              <div class="plan__two">
                @for (q of quotas; track q) {
                  <div><label class="plan__qlabel" [for]="'pe-' + q + p.id">{{ t('quota.' + q) }}</label><input [id]="'pe-' + q + p.id" class="input input--sm" type="number" min="0" [value]="p[q]" (input)="num(p.id, q, $event)" /></div>
                }
              </div>
            </div>
            <div class="plan__block">
              <h3 class="plan__sub">{{ t('flags') }}</h3>
              @for (f of flags; track f) {
                <div class="plan__flag"><span>{{ t('flag.' + f) }}</span><app-switch [checked]="p.flags[f]" (checkedChange)="setFlag(p.id, f, $event)" [label]="t('flag.' + f) + ' · ' + p.name" /></div>
              }
            </div>
          </article>
        }
      </section>

      <section class="card cp-card" [attr.aria-label]="t('compare.title')">
        <div class="cp-head">
          <div><h2 class="card__title">{{ t('compare.title') }}</h2><p class="cp-meta">{{ t('compare.text') }}</p></div>
          <span class="chip tone-primary"><app-icon name="eye" [size]="15" />{{ t('compare.live') }}</span>
        </div>
        <div class="table-scroll"><table class="data-table">
          <thead><tr><th>{{ t('compare.feature') }}</th>@for (p of plans(); track p.id) { <th [class.cmp-rec]="p.recommended">{{ p.name }}</th> }</tr></thead>
          <tbody>
            <tr><td>{{ t('compare.price') }}</td>@for (p of plans(); track p.id) { <td class="is-strong" [class.cmp-rec]="p.recommended">\${{ p.price }}{{ t('compare.perMonth') }}</td> }</tr>
            <tr><td>{{ t('compare.quota') }}</td>@for (p of plans(); track p.id) { <td>{{ t('compare.quotaValue', { quizzes: p.quizzes, chat: p.chat }) }}</td> }</tr>
            @for (f of previewFlags; track f) {
              <tr><td>{{ t('flag.' + f) }}</td>@for (p of plans(); track p.id) { <td>@if (p.flags[f]) { <app-icon class="cmp-yes" name="check-circle" [size]="18" /> } @else { <app-icon class="cmp-no" name="close" [size]="18" /> }</td> }</tr>
            }
          </tbody>
        </table></div>
      </section>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .plan { gap: 20px; }
    .plan.is-recommended { border: 2px solid var(--color-primary); box-shadow: var(--shadow-elevated); }
    .plan__head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
    .plan__name { flex: 1; min-width: 0; }
    .plan__label-row { display: flex; align-items: center; gap: 8px; min-height: 22px; margin-bottom: 4px; }
    .plan__label, .plan__qlabel { font-size: 12px; color: var(--color-text-muted); }
    .plan__label { font-weight: 600; }
    .plan__qlabel { display: block; margin-bottom: 4px; }
    .plan__name-input { font-weight: 600; }
    .plan__rec { display: flex; align-items: center; gap: 8px; padding-top: 24px; font-size: 12px; font-weight: 500; color: var(--color-text-muted); }
    .plan__two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .plan__block { display: flex; flex-direction: column; gap: 12px; padding-top: 16px; border-top: 1px solid var(--color-border); }
    .plan__sub { font-size: 12px; font-weight: 600; color: var(--color-text); }
    .plan__flag { display: flex; align-items: center; justify-content: space-between; gap: 12px; color: var(--color-text-muted); font-size: 14px; }
    .input--sm { padding-block: 7px; }
    .affix { position: relative; }
    .affix__lead, .affix__trail { position: absolute; top: 50%; transform: translateY(-50%); color: var(--color-text-subtle); pointer-events: none; }
    .affix__lead { inset-inline-start: 14px; } .affix__trail { inset-inline-end: 14px; }
    .affix__lead-pad { padding-inline-start: 30px; } .affix__trail-pad { padding-inline-end: 32px; }
    .cmp-rec { color: var(--color-primary); }
    .cmp-yes { color: var(--color-success); } .cmp-no { color: var(--color-text-subtle); }
    @container page (width < 560px) { .plan__head { flex-direction: column; } .plan__rec { padding-top: 0; } }
  `,
})
export class PlansEditor {
  private readonly toast = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  protected readonly flags = FLAGS;
  protected readonly previewFlags = PREVIEW_FLAGS;
  protected readonly quotas = QUOTAS;
  private nextId = 4;
  protected readonly plans = signal<Plan[]>([
    { id: 1, name: 'Basic', recommended: false, price: 5, discount: 15, quizzes: 20, chat: 100, books: 3, seats: 1, flags: { review: false, pdf: false, sharing: true, support: false } },
    { id: 2, name: 'Plus', recommended: true, price: 12, discount: 20, quizzes: 100, chat: 500, books: 15, seats: 3, flags: { review: true, pdf: true, sharing: true, support: false } },
    { id: 3, name: 'Premium', recommended: false, price: 24, discount: 25, quizzes: 500, chat: 2000, books: 50, seats: 6, flags: { review: true, pdf: true, sharing: true, support: true } },
  ]);

  protected patch(id: number, change: Partial<Plan>): void { this.plans.update((l) => l.map((p) => (p.id === id ? { ...p, ...change } : p))); }
  protected num(id: number, field: NumField, e: Event): void { this.patch(id, { [field]: Math.max(0, Number((e.target as HTMLInputElement).value) || 0) }); }
  protected setFlag(id: number, f: Flag, on: boolean): void { this.plans.update((l) => l.map((p) => (p.id === id ? { ...p, flags: { ...p.flags, [f]: on } } : p))); }
  protected setRecommended(id: number, on: boolean): void { this.plans.update((l) => l.map((p) => ({ ...p, recommended: p.id === id ? on : on ? false : p.recommended }))); }
  protected add(): void {
    this.plans.update((l) => [...l, { id: this.nextId++, name: this.transloco.translate('admin.plansEditor.newName', { n: l.length + 1 }), recommended: false, price: 0, discount: 0, quizzes: 10, chat: 50, books: 1, seats: 1, flags: { review: false, pdf: false, sharing: false, support: false } }]);
    this.toast.show(this.transloco.translate('admin.plansEditor.draftCreated'));
  }
  protected publish(): void { this.toast.show(this.transloco.translate('admin.plansEditor.published')); }
}
