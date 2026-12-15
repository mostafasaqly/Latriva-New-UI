import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Switch } from '@shared/components/switch/switch';
import { ToastService } from '@shared/components/toast/toast.service';

interface Grade { id: string; label: string | null; min: number; max: number; tone: string }
type Weight = 'quizzes' | 'flashcards' | 'practice';

/** Stitch: "Grading Policies": editable grade scale, mastery thresholds, assessment weights, weak-chapter trigger. */
@Component({
  selector: 'app-admin-grading-policies',
  imports: [Button, Icon, Switch, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.policies'">
      <header class="cp-head">
        <div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <div class="cp-head__actions"><button appButton type="button" (click)="save()"><app-icon name="check" [size]="18" />{{ t('save') }}</button></div>
      </header>

      <div class="split">
        <section class="card table-card">
          <div class="head"><div><h2 class="card__title">{{ t('scale') }}</h2><p class="cp-meta">{{ t('scaleText') }}</p></div><span class="chip tone-primary"><app-icon name="settings" [size]="14" />{{ t('tiers', { n: grades().length }) }}</span></div>
          <div class="table-scroll"><table class="data-table"><thead><tr><th>{{ t('cols.grade') }}</th><th>{{ t('cols.min') }}</th><th>{{ t('cols.max') }}</th><th class="is-end">{{ t('cols.badge') }}</th></tr></thead><tbody>
            @for (g of grades(); track g.id) {
              <tr>
                <td class="is-strong">{{ g.label ?? t('needsSupport') }}</td>
                <td><input class="input num" type="number" min="0" max="100" [attr.aria-label]="(g.label ?? t('needsSupport')) + ' ' + t('cols.min')" [value]="g.min" (input)="setGrade(g.id, 'min', $event)" /></td>
                <td><input class="input num" type="number" min="0" max="100" [attr.aria-label]="(g.label ?? t('needsSupport')) + ' ' + t('cols.max')" [value]="g.max" (input)="setGrade(g.id, 'max', $event)" /></td>
                <td class="is-end"><span class="chip" [class]="'chip tone-' + g.tone">{{ badge(g) }}</span></td>
              </tr>
            }
          </tbody></table></div>
        </section>

        <div class="side">
          <section class="card cp-card">
            <div class="head"><div><h2 class="card__title">{{ t('mastery') }}</h2><p class="cp-meta">{{ t('masteryText') }}</p></div><app-icon class="accent" name="award" [size]="22" /></div>
            <div class="rows">
              <div class="mrow"><span class="mrow__name"><app-icon class="c-ok" name="check-circle" [size]="20" />{{ t('tiersNames.mastered') }}</span><span class="chip tone-success">≥ {{ masteredMin() }}%</span></div>
              <div class="mrow"><span class="mrow__name"><app-icon class="accent" name="trending-up" [size]="20" />{{ t('tiersNames.proficient') }}</span><span class="chip tone-primary">{{ proficientMin() }}–{{ masteredMin() - 1 }}%</span></div>
              <div class="mrow"><span class="mrow__name"><app-icon class="c-warn" name="timer" [size]="20" />{{ t('tiersNames.developing') }}</span><span class="chip tone-warning">&lt; {{ proficientMin() }}%</span></div>
            </div>
          </section>

          <section class="card cp-card">
            <div class="head"><div><h2 class="card__title">{{ t('weights') }}</h2><p class="cp-meta">{{ t('weightsText') }}</p></div><span class="chip" [class]="total() === 100 ? 'chip tone-success' : 'chip tone-danger'">{{ t('total', { pct: total() }) }}</span></div>
            <div class="rows rows--gap">
              @for (w of weightKeys; track w) {
                <div class="wrow"><label class="wrow__label" [for]="'gp-' + w">{{ t('weight.' + w) }}</label><div class="wrow__field"><input [id]="'gp-' + w" class="input num num--end" type="number" min="0" max="100" [value]="weights()[w]" (input)="setWeight(w, $event)" /><span class="cp-meta">%</span></div></div>
              }
            </div>
            <div class="bar" aria-hidden="true">@for (w of weightKeys; track w) { <span [class]="'bar__seg bar__seg--' + w" [style.width.%]="share(w)"></span> }</div>
          </section>

          <section class="card cp-card trigger">
            <div class="trigger__main"><span class="icon-tile tone-warning"><app-icon name="alert" [size]="20" /></span><div><h2 class="card__title">{{ t('trigger') }}</h2><p class="cp-meta">{{ t('triggerText', { pct: weakBelow() }) }}</p></div></div>
            <app-switch [(checked)]="triggerOn" [label]="t('trigger')" />
          </section>
        </div>
      </div>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .split { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 24px; align-items: start; @container page (width < 1100px) { grid-template-columns: minmax(0, 1fr); } }
    .side { display: flex; flex-direction: column; gap: 24px; min-width: 0; }
    .head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 20px 24px; }
    .cp-card .head { padding: 0; }
    .table-card .head { border-bottom: 1px solid var(--color-border); }
    .num { width: 80px; padding-block: 8px; } .num--end { text-align: end; }
    .accent { color: var(--color-primary); } .c-ok { color: var(--color-success); } .c-warn { color: var(--color-warning, #d97706); }
    .rows { display: flex; flex-direction: column; gap: 12px; } .rows--gap { gap: 16px; }
    .mrow { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface-muted); }
    .mrow__name { display: flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 500; color: var(--color-text); }
    .wrow { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
    .wrow__label { font-size: 14px; font-weight: 500; color: var(--color-text); }
    .wrow__field { display: flex; align-items: center; gap: 8px; }
    .bar { display: flex; height: 10px; overflow: hidden; border-radius: 99px; background: var(--color-surface-sunken); }
    .bar__seg { height: 100%; transition: width .2s; }
    .bar__seg--quizzes { background: var(--color-primary); } .bar__seg--flashcards { background: var(--color-success); } .bar__seg--practice { background: var(--color-warning, #f59e0b); }
    .trigger { flex-direction: row; align-items: flex-start; justify-content: space-between; }
    .trigger__main { display: flex; align-items: flex-start; gap: 12px; }
    p { margin: 4px 0 0; }
  `,
})
export class GradingPolicies {
  private readonly toast = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  protected readonly weightKeys: Weight[] = ['quizzes', 'flashcards', 'practice'];
  protected readonly masteredMin = signal(85);
  protected readonly proficientMin = signal(70);
  protected readonly triggerOn = signal(true);
  protected readonly grades = signal<Grade[]>([
    { id: 'ap', label: 'A+', min: 95, max: 100, tone: 'success' },
    { id: 'a', label: 'A', min: 90, max: 94, tone: 'success' },
    { id: 'am', label: 'A-', min: 85, max: 89, tone: 'success' },
    { id: 'bp', label: 'B+', min: 80, max: 84, tone: 'primary' },
    { id: 'b', label: 'B', min: 75, max: 79, tone: 'primary' },
    { id: 'c', label: 'C', min: 65, max: 74, tone: 'warning' },
    { id: 'low', label: null, min: 0, max: 64, tone: 'danger' },
  ]);
  protected readonly weights = signal<Record<Weight, number>>({ quizzes: 60, flashcards: 25, practice: 15 });
  protected readonly total = computed(() => this.weightKeys.reduce((n, k) => n + this.weights()[k], 0));
  protected readonly weakBelow = computed(() => this.grades().find((g) => g.id === 'c')?.min ?? 65);

  protected badge(g: Grade): string { return g.label ? `${g.label} (${g.min}–${g.max}%)` : `<${g.max + 1}%`; }
  protected share(w: Weight): number { const t = this.total() || 100; return (this.weights()[w] / t) * 100; }
  protected setWeight(w: Weight, e: Event): void { this.weights.update((x) => ({ ...x, [w]: this.clamp(e) })); }
  protected setGrade(id: string, field: 'min' | 'max', e: Event): void { this.grades.update((l) => l.map((g) => (g.id === id ? { ...g, [field]: this.clamp(e) } : g))); }
  private clamp(e: Event): number { return Math.min(100, Math.max(0, Math.round(Number((e.target as HTMLInputElement).value) || 0))); }
  protected save(): void {
    if (this.total() !== 100) { this.toast.show(this.transloco.translate('admin.policies.totalError', { pct: this.total() }), 'danger'); return; }
    this.toast.show(this.transloco.translate('admin.policies.saved'));
  }
}
