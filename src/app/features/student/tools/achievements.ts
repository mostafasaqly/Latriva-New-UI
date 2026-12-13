import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Icon } from '@shared/components/icon/icon';
import { IconName } from '@shared/components/icon/icons';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';
import { StatCard } from '@shared/components/stat-card/stat-card';

type Category = 'streaks' | 'quizzes' | 'mastery';
interface Badge {
  readonly id: string;
  readonly category: Category;
  readonly icon: IconName;
  readonly earned?: string;
  readonly progress?: [number, number];
}

const BADGES: readonly Badge[] = [
  { id: 'firstStep', category: 'streaks', icon: 'flame', earned: 'Oct 14' },
  { id: 'biologyMaster', category: 'mastery', icon: 'sparkle', earned: 'Oct 18' },
  { id: 'q100', category: 'quizzes', icon: 'play', earned: 'Oct 10' },
  { id: 'nightOwl', category: 'streaks', icon: 'moon', earned: 'Oct 20' },
  { id: 'perfect', category: 'quizzes', icon: 'target', earned: 'Oct 22' },
  { id: 'aiExplorer', category: 'mastery', icon: 'chat', earned: 'Oct 19' },
  { id: 'streak30', category: 'streaks', icon: 'lock', progress: [12, 30] },
  { id: 'physics', category: 'mastery', icon: 'lock', progress: [74, 90] },
  { id: 'q500', category: 'quizzes', icon: 'lock', progress: [340, 500] },
  { id: 'math', category: 'mastery', icon: 'lock', progress: [6, 10] },
];
const TONE: Record<Category, string> = { streaks: 'warning', quizzes: 'primary', mastery: 'success' };

/** Stitch: "Achievements & Badges": level, XP, streak and a filterable badge wall. */
@Component({
  selector: 'app-student-achievements',
  imports: [Icon, ProgressBar, StatCard, TranslocoDirective],
  providers: [provideTranslocoScope('student')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'student.achievements'">
      <header class="cp-head">
        <div>
          <h1 class="page-intro__title">{{ t('title') }}</h1>
          <p class="page-intro__text">{{ t('subtitle') }}</p>
        </div>
        <span class="chip tone-primary"><app-icon name="trophy" [size]="16" />{{ t('top') }}</span>
      </header>

      <section class="cp-kpis">
        <app-stat-card icon="award" tone="primary" [label]="t('earned')" [value]="earned" [unit]="t('ofTotal', { total: badges.length })" />
        <article class="card cp-card">
          <p class="cp-label">{{ t('level') }}</p>
          <p class="cp-figure">{{ t('levelName') }}</p>
          <p class="cp-meta">{{ t('nextTier') }}</p>
        </article>
        <article class="card cp-card">
          <p class="cp-label">{{ t('xp') }}</p>
          <p class="cp-row"><span class="cp-figure cp-row__main">2,450 XP</span><span class="cp-meta">3,000 XP</span></p>
          <app-progress-bar [value]="82" [label]="t('xp')" />
          <p class="cp-meta">{{ t('xpLeft', { xp: 550 }) }}</p>
        </article>
        <app-stat-card icon="flame" tone="warning" [label]="t('streak')" [value]="12" [unit]="t('days')" />
      </section>

      <div class="cp-pills" role="group" [attr.aria-label]="t('filter')">
        @for (f of filters; track f) {
          <button type="button" class="cp-pill" [class.is-active]="filter() === f" [attr.aria-pressed]="filter() === f" (click)="filter.set(f)">
            {{ t('filters.' + f) }}{{ f === 'locked' ? ' (' + locked + ')' : '' }}
          </button>
        }
      </div>

      <ul class="cp-grid wall" style="--cp-cols: 3">
        @for (b of shown(); track b.id) {
          <li class="card cp-card badge" [class.is-locked]="!b.earned">
            <div class="cp-row">
              <span class="icon-tile badge__icon" [class]="'tone-' + (b.earned ? tone[b.category] : 'neutral')"><app-icon [name]="b.icon" [size]="24" /></span>
              <span class="chip cp-row__main-end" [class]="'tone-' + (b.earned ? tone[b.category] : 'neutral')">{{ t('filters.' + b.category) }}</span>
            </div>
            <div>
              <h2 class="cp-title badge__title">{{ t('items.' + b.id + '.name') }}</h2>
              <p class="cp-muted">{{ t('items.' + b.id + '.text') }}</p>
            </div>
            @if (b.earned) {
              <p class="badge__foot"><span class="unlocked"><app-icon name="check-circle" [size]="16" />{{ t('unlocked') }}</span><span class="cp-meta">{{ t('earnedOn', { date: b.earned }) }}</span></p>
            } @else if (b.progress) {
              <div>
                <p class="cp-row"><span class="cp-label cp-row__main">{{ t('progress') }}</span><span class="cp-label">{{ b.progress[0] }} / {{ b.progress[1] }}</span></p>
                <app-progress-bar [value]="(b.progress[0] / b.progress[1]) * 100" tone="neutral" [label]="t('items.' + b.id + '.name')" />
              </div>
            }
          </li>
        }
      </ul>
    </ng-container>
  `,
  styles: `
    @use 'mixins' as mx;
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .wall { margin: 0; padding: 0; list-style: none; }
    .badge { justify-content: space-between; }
    .badge.is-locked { background: var(--color-surface-muted); }
    .badge__icon { width: 52px; height: 52px; border-radius: var(--radius-lg); }
    .badge__title { @include mx.type(lg, bold); margin-bottom: 4px; }
    .badge__foot { display: flex; justify-content: space-between; padding-top: 14px; border-top: 1px solid var(--color-border-subtle); }
    .unlocked { @include mx.type(xs, semibold); display: inline-flex; align-items: center; gap: 6px; color: var(--color-success-strong); }
    .cp-row__main-end { margin-inline-start: auto; }
  `,
})
export class Achievements {
  protected readonly badges = BADGES;
  protected readonly tone = TONE;
  protected readonly filters = ['all', 'earned', 'locked', 'streaks', 'quizzes', 'mastery'] as const;
  protected readonly filter = signal<(typeof this.filters)[number]>('all');
  protected readonly earned = BADGES.filter((b) => b.earned).length;
  protected readonly locked = BADGES.length - this.earned;
  protected readonly shown = computed(() => {
    const f = this.filter();
    return BADGES.filter((b) =>
      f === 'all' ? true : f === 'earned' ? b.earned : f === 'locked' ? !b.earned : b.category === f,
    );
  });
}
