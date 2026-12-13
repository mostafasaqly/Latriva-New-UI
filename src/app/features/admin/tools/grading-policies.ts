import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { GRADE_SCALE, TIER_TONE } from '@core/data/grading';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';

/** Stitch: "Grading Policies": the grade scale and the weights behind a subject's overall score. */
@Component({
  selector: 'app-admin-grading-policies',
  imports: [Button, Icon, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.policies'">
      <header class="cp-head"><div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <div class="cp-head__actions"><button appButton type="button" [disabled]="quiz() + review() !== 100" (click)="saved.set(true)"><app-icon name="check" [size]="18" />{{ t('save') }}</button></div></header>
      @if (saved()) { <p class="chip tone-success" role="status"><app-icon name="check" [size]="14" />{{ t('saved') }}</p> }
      <div class="cp-split" style="--cp-side: 380px">
        <section class="card table-card"><div class="pad"><h2 class="card__title">{{ t('scale') }}</h2></div><div class="table-scroll"><table class="data-table"><thead><tr><th>{{ t('cols.grade') }}</th><th>{{ t('cols.range') }}</th><th>{{ t('cols.points') }}</th><th>{{ t('cols.tier') }}</th></tr></thead><tbody>
          @for (b of scale; track b.grade) { <tr><td><span class="chip" [class]="'tone-' + tone[b.tier]">{{ b.grade }}</span></td><td>{{ b.min }}–{{ b.max }}%</td><td>{{ b.points }}</td><td>{{ t('tiers.' + b.tier) }}</td></tr> }</tbody></table></div></section>
        <section class="card cp-card"><h2 class="card__title">{{ t('weights') }}</h2><p class="cp-meta">{{ t('weightsText') }}</p>
          <div><label class="label" for="gp-q">{{ t('quizWeight') }}: {{ quiz() }}%</label><input id="gp-q" type="range" min="0" max="100" step="5" [value]="quiz()" (input)="setQuiz(+$any($event.target).value)" /></div>
          <div><label class="label" for="gp-r">{{ t('reviewWeight') }}: {{ review() }}%</label><input id="gp-r" type="range" min="0" max="100" step="5" [value]="review()" (input)="setReview(+$any($event.target).value)" /></div>
          <p class="chip" [class]="quiz() + review() === 100 ? 'tone-success' : 'tone-danger'">{{ t('total', { pct: quiz() + review() }) }}</p>
          <div><label class="label" for="gp-p">{{ t('passMark') }}</label><input id="gp-p" class="input" type="number" min="0" max="100" value="60" /></div>
        </section>
      </div>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .pad { padding: 20px 20px 0; } input[type=range] { width: 100%; accent-color: var(--color-primary); }
  `,
})
export class GradingPolicies {
  protected readonly scale = GRADE_SCALE; protected readonly tone = TIER_TONE;
  protected readonly saved = signal(false);
  protected readonly quiz = signal(60);
  protected readonly review = computed(() => this.rev());
  private readonly rev = signal(40);
  protected setQuiz(v: number): void { this.saved.set(false); this.quiz.set(v); this.rev.set(100 - v); }
  protected setReview(v: number): void { this.saved.set(false); this.rev.set(v); this.quiz.set(100 - v); }
}
