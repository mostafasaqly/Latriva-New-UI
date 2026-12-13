import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Avatar } from '@shared/components/avatar/avatar';
import { Icon } from '@shared/components/icon/icon';
import { Segmented } from '@shared/components/segmented/segmented';
import { segments } from '@shared/utils/segments';
import { Select, SelectOption } from '@shared/components/select/select';

interface Entry { name: string; section: string; xp: number; score: number; streak: number; quizzes: number; me?: boolean }
const BOARD: readonly Entry[] = [
  { name: 'Mariam Ali', section: 'A', xp: 3120, score: 92, streak: 14, quizzes: 51 },
  { name: 'Omar Hassan', section: 'B', xp: 2680, score: 88, streak: 11, quizzes: 47 },
  { name: 'Layla Hassan', section: 'A', xp: 2450, score: 82, streak: 12, quizzes: 48, me: true },
  { name: 'Youssef Khaled', section: 'B', xp: 2310, score: 80, streak: 9, quizzes: 42 },
  { name: 'Salma Ibrahim', section: 'A', xp: 2180, score: 79, streak: 7, quizzes: 39 },
  { name: 'Ahmed Mahmoud', section: 'C', xp: 2040, score: 76, streak: 6, quizzes: 36 },
  { name: 'Nour Adel', section: 'A', xp: 1920, score: 75, streak: 5, quizzes: 34 },
  { name: 'Karim Fathy', section: 'B', xp: 1850, score: 74, streak: 4, quizzes: 31 },
  { name: 'Hana Sherif', section: 'C', xp: 1740, score: 72, streak: 3, quizzes: 29 },
  { name: 'Ziad Mostafa', section: 'B', xp: 1680, score: 70, streak: 3, quizzes: 27 },
];

/** Stitch: "Student Leaderboard": podium of the top three, then the rest of the grade. */
@Component({
  selector: 'app-student-leaderboard',
  imports: [Avatar, Icon, Segmented, Select, SelectOption, TranslocoDirective],
  providers: [provideTranslocoScope('student')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'student.leaderboard'">
      <header class="cp-head">
        <div>
          <h1 class="page-intro__title">{{ t('title') }}</h1>
          <p class="page-intro__text">{{ t('subtitle') }}</p>
        </div>
        <span class="chip tone-primary"><app-icon name="trophy" [size]="16" />{{ t('rank', { rank: myRank() }) }}</span>
      </header>

      <div class="card filters">
        <app-segmented [items]="seg(t, 'scopes', scopeKeys)" [value]="scope()" (valueChange)="scope.set($event)" />
        <span class="filters__action"></span>
        <app-segmented size="sm" [items]="seg(t, 'periods', periodKeys)" [value]="period()" (valueChange)="period.set($event)" />
        <app-select [label]="t('subject')" [value]="subject()" (valueChange)="subject.set($event)">
          @for (s of subjectList; track s) { <app-option [value]="s">{{ t('subjects.' + s) }}</app-option> }
        </app-select>
      </div>

      <ol class="podium" [attr.aria-label]="t('podium')">
        @for (p of podium(); track p.entry.name) {
          <li class="card podium__card" [class.is-first]="p.place === 1" [class.is-me]="p.entry.me">
            @if (p.place === 1) { <span class="podium__tag tone-warning chip"><app-icon name="award" [size]="14" />{{ t('first') }}</span> }
            @if (p.entry.me) { <span class="podium__tag podium__tag--me chip tone-primary">{{ t('you') }}</span> }
            <span class="podium__place">{{ p.place }}</span>
            <app-avatar [name]="p.entry.name" [size]="p.place === 1 ? 72 : 60" [tone]="p.place === 1 ? 'warning' : 'primary'" />
            <p class="cp-title">{{ p.entry.name }}</p>
            <p class="cp-meta">{{ t('gradeSection', { section: p.entry.section }) }}</p>
            <div class="podium__stats">
              <div><p class="podium__xp">{{ p.entry.xp.toLocaleString() }}</p><p class="cp-meta">{{ t('totalXp') }}</p></div>
              <div><p class="podium__score">{{ p.entry.score }}%</p><p class="cp-meta">{{ t('avgScore') }}</p></div>
            </div>
          </li>
        }
      </ol>

      <section class="card table-card">
        <p class="table-card__head">{{ t('showing', { from: 4, to: board.length }) }}</p>
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th scope="col">{{ t('cols.rank') }}</th><th scope="col">{{ t('cols.student') }}</th>
                <th scope="col">{{ t('cols.streak') }}</th><th scope="col">{{ t('cols.quizzes') }}</th>
                <th scope="col">{{ t('cols.accuracy') }}</th><th scope="col" class="is-end">{{ t('cols.xp') }}</th>
              </tr>
            </thead>
            <tbody>
              @for (e of rest(); track e.name; let i = $index) {
                <tr>
                  <td class="is-strong">#{{ i + 4 }}</td>
                  <td><div class="who"><app-avatar [name]="e.name" [size]="36" /><div><p class="who__name"><bdi>{{ e.name }}</bdi></p><p class="who__meta">{{ t('section', { section: e.section }) }}</p></div></div></td>
                  <td><span class="chip tone-warning"><app-icon name="flame" [size]="14" />{{ t('daysN', { count: e.streak }) }}</span></td>
                  <td>{{ e.quizzes }}</td>
                  <td><span class="chip" [class]="e.score >= 79 ? 'tone-success' : 'tone-neutral'">{{ e.score }}%</span></td>
                  <td class="is-end is-strong">{{ e.xp.toLocaleString() }} XP</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    </ng-container>
  `,
  styles: `
    @use 'mixins' as mx;
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .filters { align-items: center; }
    .podium { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: end; gap: 20px; margin: 0; padding: 14px 0 0; list-style: none; }
    @container page (width < 760px) { .podium { grid-template-columns: minmax(0, 1fr); } }
    .podium__card { position: relative; display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 28px 20px 20px; text-align: center; }
    .podium__card.is-first { order: 0; padding-block: 40px 28px; border: 2px solid var(--color-warning); }
    .podium__card.is-me { border: 2px solid var(--color-primary); background: var(--color-primary-wash); }
    .podium__tag { position: absolute; inset-block-start: -13px; }
    .podium__place { @include mx.type(sm, bold); display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; background: var(--color-primary-soft); color: var(--color-primary); }
    .podium__stats { display: flex; gap: 28px; width: 100%; margin-top: 12px; padding-top: 16px; border-top: 1px solid var(--color-border-subtle); justify-content: center; }
    .podium__xp { @include mx.type(xl, bold); color: var(--color-primary); }
    .podium__score { @include mx.type(xl, bold); color: var(--color-success-strong); }
  `,
})
export class Leaderboard {
  protected readonly board = [...BOARD].sort((a, b) => b.xp - a.xp);
  protected readonly subjectList = ['all', 'biology', 'chemistry', 'math', 'physics'];
  protected readonly scope = signal('grade');
  protected readonly period = signal('week');
  protected readonly subject = signal('all');
  protected readonly myRank = computed(() => this.board.findIndex((e) => e.me) + 1);
  // Podium order: 2nd, 1st, 3rd (first place in the middle and taller).
  protected readonly podium = computed(() => [1, 0, 2].map((i) => ({ place: i + 1, entry: this.board[i] })));
  protected readonly rest = computed(() => this.board.slice(3));
  protected readonly scopeKeys = ['class', 'grade', 'global'];
  protected readonly periodKeys = ['week', 'month', 'all'];
  protected readonly seg = segments;
}
