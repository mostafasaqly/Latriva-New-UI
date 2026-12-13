import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Switch } from '@shared/components/switch/switch';

interface Plan { id: string; price: number; students: number; ai: number; features: string[]; popular: boolean; active: boolean }

/** Stitch: "Plans Editor": edit price, limits and features of each subscription plan. */
@Component({
  selector: 'app-admin-plans-editor',
  imports: [Button, Icon, Switch, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.plansEditor'">
      <header class="cp-head"><div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <div class="cp-head__actions"><button appButton type="button" (click)="saved.set(true)"><app-icon name="check" [size]="18" />{{ t('save') }}</button></div></header>
      @if (saved()) { <p class="chip tone-success" role="status"><app-icon name="check" [size]="14" />{{ t('saved') }}</p> }
      <div class="cp-grid" style="--cp-cols: 3">
        @for (p of plans(); track p.id) {
          <section class="card cp-card" [class.is-off]="!p.active">
            <div class="cp-row"><h2 class="card__title cp-row__main">{{ t('names.' + p.id) }}</h2>@if (p.popular) { <span class="chip tone-primary">{{ t('popular') }}</span> }<app-switch [checked]="p.active" (checkedChange)="patch(p.id, { active: !p.active })" [label]="t('names.' + p.id)" /></div>
            <div><label class="label" [for]="'pe-p-' + p.id">{{ t('price') }}</label><input [id]="'pe-p-' + p.id" class="input" type="number" min="0" [value]="p.price" (input)="patch(p.id, { price: +$any($event.target).value })" /></div>
            <div><label class="label" [for]="'pe-s-' + p.id">{{ t('students') }}</label><input [id]="'pe-s-' + p.id" class="input" type="number" min="1" [value]="p.students" (input)="patch(p.id, { students: +$any($event.target).value })" /></div>
            <div><label class="label" [for]="'pe-a-' + p.id">{{ t('ai') }}</label><input [id]="'pe-a-' + p.id" class="input" type="number" min="0" [value]="p.ai" (input)="patch(p.id, { ai: +$any($event.target).value })" /></div>
            <ul class="cp-stack feat">@for (f of p.features; track f) { <li><app-icon name="check-circle" [size]="16" />{{ t('features.' + f) }}</li> }</ul>
          </section>
        }
      </div>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .is-off { opacity: .6; } .feat { margin: 0; padding: 0; list-style: none; gap: 8px; li { display: flex; align-items: center; gap: 8px; color: var(--color-text-secondary); } }
  `,
})
export class PlansEditor {
  protected readonly saved = signal(false);
  protected readonly plans = signal<Plan[]>([
    { id: 'free', price: 0, students: 1, ai: 10, features: ['quizzes', 'review'], popular: false, active: true },
    { id: 'premium', price: 12, students: 1, ai: 200, features: ['quizzes', 'review', 'ai', 'analytics'], popular: true, active: true },
    { id: 'family', price: 29, students: 4, ai: 800, features: ['quizzes', 'review', 'ai', 'analytics', 'parent'], popular: false, active: true },
  ]);
  protected patch(id: string, change: Partial<Plan>): void { this.saved.set(false); this.plans.update((l) => l.map((p) => (p.id === id ? { ...p, ...change } : p))); }
}
