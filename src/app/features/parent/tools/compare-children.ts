import { ChangeDetectionStrategy, Component } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Avatar } from '@shared/components/avatar/avatar';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';

const KIDS = [
  { name: 'Omar Hassan', grade: 10, acc: 88, time: 305, quizzes: 5, streak: 12, mastery: 92 },
  { name: 'Layla Hassan', grade: 8, acc: 76, time: 210, quizzes: 3, streak: 5, mastery: 78 },
  { name: 'Yusuf Hassan', grade: 9, acc: 58, time: 90, quizzes: 1, streak: 2, mastery: 61 },
];
const METRICS = [
  { key: 'acc', unit: '%', max: 100 }, { key: 'mastery', unit: '%', max: 100 }, { key: 'time', unit: 'm', max: 360 }, { key: 'quizzes', unit: '', max: 6 }, { key: 'streak', unit: 'd', max: 14 },
] as const;

/** Stitch: "Compare Children": side-by-side weekly metrics. Bars carry their values as text. */
@Component({
  selector: 'app-parent-compare',
  imports: [Avatar, ProgressBar, TranslocoDirective],
  providers: [provideTranslocoScope('parent')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'parent.compare'">
      <header><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></header>
      <section class="cp-grid" style="--cp-cols: 3">
        @for (k of kids; track k.name) { <p class="card cp-card cp-row"><app-avatar [name]="k.name" /><span class="cp-row__main"><span class="cp-title">{{ k.name }}</span><span class="cp-meta">{{ t('grade', { n: k.grade }) }}</span></span></p> }
      </section>
      @for (m of metrics; track m.key) {
        <section class="card cp-card"><h2 class="card__title">{{ t('metrics.' + m.key) }}</h2>
          @for (k of kids; track k.name) { <div><p class="cp-row"><span class="cp-muted cp-row__main">{{ k.name }}</span><strong>{{ k[m.key] }}{{ m.unit }}</strong></p><app-progress-bar [value]="k[m.key] / m.max * 100" [label]="k.name" /></div> }
        </section>
      }
    </ng-container>
  `,
  styles: `:host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }`,
})
export class CompareChildren { protected readonly kids = KIDS; protected readonly metrics = METRICS; }
