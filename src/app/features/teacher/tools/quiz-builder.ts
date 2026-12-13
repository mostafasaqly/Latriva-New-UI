import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';
import { Select, SelectOption } from '@shared/components/select/select';
import { Switch } from '@shared/components/switch/switch';

type Level = 'easy' | 'medium' | 'hard';
interface Q { id: number; text: string; options: string[]; correct: number; level: Level; points: number }
const LEVEL_TONE: Record<Level, string> = { easy: 'success', medium: 'success', hard: 'warning' };

/** Stitch: "Teacher Quiz Builder": quiz details, a list of multiple-choice questions, live summary. */
@Component({
  selector: 'app-teacher-quiz-builder',
  imports: [Button, Icon, ProgressBar, Select, SelectOption, Switch, TranslocoDirective],
  providers: [provideTranslocoScope('teacher')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'teacher.builder'">
      <header class="cp-head">
        <div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <div class="cp-head__actions">
          <button appButton variant="soft" type="button" (click)="save('draft')"><app-icon name="file" [size]="18" />{{ t('saveDraft') }}</button>
          <button appButton type="button" [disabled]="!questions().length" (click)="save('published')"><app-icon name="upload" [size]="18" />{{ t('publish') }}</button>
        </div>
      </header>
      @if (message()) { <p class="notice" role="status"><app-icon name="check-circle" [size]="18" />{{ t(message()) }}</p> }

      <div class="cp-split" style="--cp-side: 360px">
        <div class="cp-stack">
          <section class="card cp-card">
            <h2 class="card__title"><app-icon name="settings" [size]="20" /> {{ t('details') }}</h2>
            <div class="field"><label class="label" for="qb-title">{{ t('quizTitle') }}</label><input id="qb-title" class="input" [value]="title()" (input)="title.set($any($event.target).value)" /></div>
            <div class="two">
              <div class="field"><label class="label" id="qb-cls">{{ t('target') }}</label><app-select labelledBy="qb-cls" [value]="cls()" (valueChange)="cls.set($event)"><app-option value="A">Grade 10 - Section A (Mathematics)</app-option><app-option value="B">Grade 10 - Section B (Mathematics)</app-option></app-select></div>
              <div class="field"><label class="label" for="qb-time">{{ t('limit') }}</label><input id="qb-time" class="input" type="number" min="1" [value]="minutes()" (input)="minutes.set(+$any($event.target).value || 1)" /></div>
            </div>
            <div class="shuffle"><div><p class="cp-title">{{ t('shuffle') }}</p><p class="cp-meta">{{ t('shuffleText') }}</p></div><app-switch [(checked)]="shuffle" [label]="t('shuffle')" /></div>
          </section>

          <div class="cp-row"><h2 class="card__title cp-row__main"><app-icon name="stack" [size]="20" /> {{ t('questions') }}</h2><span class="cp-meta">{{ t('count', { count: questions().length }) }}</span></div>
          @for (q of questions(); track q.id; let i = $index) {
            <section class="card cp-card">
              <div class="cp-row">
                <span class="num">{{ i + 1 }}</span><span class="cp-title">{{ t('mcq') }}</span>
                <span class="chip" [class]="'tone-' + tone[q.level]">{{ t('levels.' + q.level) }}</span>
                <label class="cp-meta pts">{{ t('points') }}<input class="input pts__in" type="number" min="1" [value]="q.points" (input)="patch(q.id, { points: +$any($event.target).value || 1 })" /></label>
                <button type="button" class="row-action row-action--danger" [attr.aria-label]="t('remove')" (click)="remove(q.id)"><app-icon name="trash" [size]="16" /></button>
              </div>
              <textarea class="input" rows="2" [attr.aria-label]="t('questionText')" [value]="q.text" (input)="patch(q.id, { text: $any($event.target).value })"></textarea>
              <div class="opts" role="radiogroup" [attr.aria-label]="t('options')">
                @for (o of q.options; track $index) {
                  <label class="opt" [class.is-on]="q.correct === $index"><input type="radio" [name]="'q' + q.id" [checked]="q.correct === $index" (change)="patch(q.id, { correct: $index })" /><strong>{{ letters[$index] }}</strong><input class="opt__text" [attr.aria-label]="t('option', { letter: letters[$index] })" [value]="o" (input)="setOption(q.id, $index, $any($event.target).value)" /></label>
                }
              </div>
              <div class="cp-pills"><span class="cp-meta">{{ t('difficulty') }}</span>@for (l of levels; track l) { <button type="button" class="cp-pill" [class.is-active]="q.level === l" (click)="patch(q.id, { level: l })">{{ t('levels.' + l) }}</button> }</div>
            </section>
          }
          <div class="adders"><button type="button" class="dash" (click)="addQuestion()"><app-icon name="plus" [size]="18" />{{ t('addQuestion') }}</button><button type="button" class="card bank" (click)="importBank()"><app-icon name="stack" [size]="18" />{{ t('import') }}</button></div>
        </div>

        <aside class="card cp-card">
          <div class="cp-row"><h2 class="card__title cp-row__main">{{ t('summary') }}</h2><span class="chip tone-warning">{{ t('draft') }}</span></div>
          <div class="two"><p class="sum"><span class="cp-meta">{{ t('totalQuestions') }}</span><strong>{{ questions().length }}</strong></p><p class="sum"><span class="cp-meta">{{ t('totalPoints') }}</span><strong class="pri">{{ points() }}</strong></p></div>
          <p class="sum sum--row"><span class="cp-title"><app-icon name="clock" [size]="18" /> {{ t('estimated') }}</span><strong>{{ t('mins', { count: minutes() }) }}</strong></p>
          <h3 class="cp-title mix">{{ t('mix') }}</h3>
          @for (l of levels; track l) { <div><p class="cp-row"><span class="cp-meta cp-row__main">{{ t('levels.' + l) }}</span><span class="cp-meta">{{ mix()[l] }} ({{ pct(l) }}%)</span></p><app-progress-bar [value]="pct(l)" [tone]="l === 'hard' ? 'warning' : l === 'medium' ? 'primary' : 'success'" [label]="t('levels.' + l)" /></div> }
        </aside>
      </div>
    </ng-container>
  `,
  styles: `
    @use 'mixins' as mx;
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .notice { @include mx.type(sm, medium); display: flex; align-items: center; gap: 8px; padding: 12px 16px; border-radius: var(--radius-lg); background: var(--color-success-soft); color: var(--color-success-strong); }
    .field { display: flex; flex-direction: column; gap: 6px; }
    .two { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    @container page (width < 640px) { .two { grid-template-columns: 1fr; } }
    .shuffle { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-top: 16px; border-top: 1px solid var(--color-border-subtle); }
    .num { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; background: var(--color-primary-soft); color: var(--color-primary); font-weight: var(--weight-bold); }
    .pts { display: inline-flex; align-items: center; gap: 8px; margin-inline-start: auto; }
    .pts__in { width: 84px; padding-block: 8px; }
    .opts { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    @container page (width < 640px) { .opts { grid-template-columns: 1fr; } }
    .opt { display: flex; align-items: center; gap: 10px; padding: 10px 14px; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface-muted); }
    .opt.is-on { border-color: var(--color-primary); background: var(--color-primary-wash); }
    .opt__text { flex: 1; min-width: 0; border: 0; background: transparent; color: inherit; outline-offset: 2px; }
    .adders { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .dash { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 16px; border: 2px dashed var(--color-primary-soft-border); border-radius: var(--radius-lg); color: var(--color-primary); font-weight: var(--weight-semibold); }
    .bank { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 16px; font-weight: var(--weight-semibold); }
    .sum { display: flex; flex-direction: column; gap: 4px; padding: 14px; border: 1px solid var(--color-border-subtle); border-radius: var(--radius-lg); background: var(--color-surface-muted); strong { @include mx.type(2xl, bold); } }
    .sum--row { flex-direction: row; align-items: center; justify-content: space-between; }
    .pri { color: var(--color-primary); }
    .mix { padding-top: 12px; border-top: 1px solid var(--color-border-subtle); }
  `,
})
export class QuizBuilder {
  private readonly router = inject(Router);
  protected readonly tone = LEVEL_TONE;
  protected readonly levels: Level[] = ['easy', 'medium', 'hard'];
  protected readonly letters = ['A', 'B', 'C', 'D'];
  protected readonly title = signal('Algebra II: Quadratic Equations & Functions');
  protected readonly cls = signal('A');
  protected readonly minutes = signal(30);
  protected readonly shuffle = signal(true);
  protected readonly message = signal('');
  protected readonly questions = signal<Q[]>([
    { id: 1, text: 'What are the roots of the quadratic equation x² − 5x + 6 = 0?', options: ['x = 1, x = 6', 'x = 2, x = 3', 'x = −2, x = −3', 'x = −1, x = 6'], correct: 1, level: 'medium', points: 5 },
    { id: 2, text: 'What is the vertex of the parabola y = 2(x − 3)² + 4?', options: ['(3, 4)', '(−3, 4)', '(3, −4)', '(2, 4)'], correct: 0, level: 'hard', points: 10 },
  ]);
  protected readonly points = computed(() => this.questions().reduce((a, q) => a + q.points, 0));
  protected readonly mix = computed(() => ({ easy: this.questions().filter((q) => q.level === 'easy').length, medium: this.questions().filter((q) => q.level === 'medium').length, hard: this.questions().filter((q) => q.level === 'hard').length }));
  private nextId = 10;
  protected pct(l: Level): number { const n = this.questions().length; return n ? Math.round((this.mix()[l] / n) * 100) : 0; }
  protected patch(id: number, change: Partial<Q>): void { this.questions.update((all) => all.map((q) => (q.id === id ? { ...q, ...change } : q))); }
  protected setOption(id: number, index: number, value: string): void { this.questions.update((all) => all.map((q) => (q.id === id ? { ...q, options: q.options.map((o, i) => (i === index ? value : o)) } : q))); }
  protected remove(id: number): void { this.questions.update((all) => all.filter((q) => q.id !== id)); }
  protected addQuestion(): void { this.questions.update((all) => [...all, { id: this.nextId++, text: '', options: ['', '', '', ''], correct: 0, level: 'easy', points: 5 }]); }
  protected importBank(): void { void this.router.navigateByUrl('/teacher/question-bank'); }
  protected save(kind: 'draft' | 'published'): void {
    this.message.set(kind === 'draft' ? 'savedDraft' : 'published');
    setTimeout(() => this.message.set(''), 3000);
  }
}
