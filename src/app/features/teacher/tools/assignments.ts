import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';
import { Select, SelectOption } from '@shared/components/select/select';
import { Tabs } from '@shared/components/tabs/tabs';

type Status = 'active' | 'draft' | 'closed';
export interface A { id: number; title: string; kind: string; cls: string; due: string; done: number; total: number; avg: number | null; status: Status }
export const ITEMS: A[] = [
  { id: 1, title: 'Newton’s Laws of Motion Quiz', kind: 'Quiz', cls: 'Grade 10 - Physics A', due: 'Oct 24, 2025', done: 24, total: 28, avg: 86, status: 'active' },
  { id: 2, title: 'Chemical Ratios', kind: 'Homework', cls: 'Grade 11 - Chemistry B', due: 'Oct 26, 2025', done: 18, total: 30, avg: 79, status: 'active' },
  { id: 3, title: 'Quadratic Practice Sets', kind: 'Practice', cls: 'Grade 10 - Math Honors', due: 'Oct 28, 2025', done: 12, total: 25, avg: 91, status: 'active' },
  { id: 4, title: 'Calculus Midterm Prep', kind: 'Quiz', cls: 'Grade 12 - Calculus AP', due: 'Nov 02, 2025', done: 0, total: 22, avg: null, status: 'draft' },
  { id: 5, title: 'Kinematics Worksheet', kind: 'Worksheet', cls: 'Grade 10 - Physics A', due: 'Oct 15, 2025', done: 28, total: 28, avg: 88, status: 'closed' },
  { id: 6, title: 'Periodic Trends', kind: 'Quiz', cls: 'Grade 11 - Chemistry B', due: 'Oct 10, 2025', done: 29, total: 30, avg: 82, status: 'closed' },
];
export const TONE: Record<Status, string> = { active: 'success', draft: 'warning', closed: 'neutral' };

/** Stitch: "Teacher Assignments": homework and quizzes across classes with submissions and averages. */
@Component({
  selector: 'app-teacher-assignments',
  imports: [Button, Icon, ProgressBar, RouterLink, Select, SelectOption, Tabs, TranslocoDirective],
  providers: [provideTranslocoScope('teacher')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'teacher.assignments'">
      <header class="cp-head">
        <div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <a appButton routerLink="/teacher/quiz-builder"><app-icon name="plus" [size]="18" />{{ t('create') }}</a>
      </header>
      <div class="card bar">
        <app-tabs [items]="tabItems(t)" [value]="tab()" (valueChange)="tab.set($event)" controls="as-panel" [label]="t('title')" />
        <div class="bar__class"><span class="cp-muted">{{ t('class') }}:</span><app-select [label]="t('class')" [value]="cls()" (valueChange)="cls.set($event)"><app-option value="">{{ t('allClasses') }}</app-option>@for (c of classes; track c) { <app-option [value]="c">{{ c }}</app-option> }</app-select></div>
      </div>
      <section class="card table-card" id="as-panel">
        <div class="table-scroll"><table class="data-table">
          <thead><tr><th scope="col">{{ t('cols.assignment') }}</th><th scope="col">{{ t('cols.class') }}</th><th scope="col">{{ t('cols.due') }}</th><th scope="col">{{ t('cols.submissions') }}</th><th scope="col">{{ t('cols.average') }}</th><th scope="col">{{ t('cols.status') }}</th><th scope="col" class="is-end">{{ t('cols.action') }}</th></tr></thead>
          <tbody>
            @for (a of shown(); track a.id) {
              <tr>
                <td><p class="who__name">{{ a.title }}</p><p class="who__meta">{{ t('kinds.' + a.kind) }}</p></td>
                <td>{{ a.cls }}</td><td>{{ a.due }}</td>
                <td><div class="sub"><app-progress-bar [value]="(a.done / a.total) * 100" [tone]="a.done === a.total ? 'success' : 'primary'" [label]="a.title" /><span>{{ a.done }}/{{ a.total }}</span></div></td>
                <td class="is-strong">{{ a.avg === null ? '—' : a.avg + '%' }}</td>
                <td><span class="chip" [class]="'tone-' + tone[a.status]">{{ t('statuses.' + a.status) }}</span></td>
                <td class="is-end">@if (a.status === 'draft') { <a appButton size="sm" variant="ghost" routerLink="/teacher/quiz-builder">{{ t('editDraft') }}</a> } @else { <a appButton size="sm" variant="soft" [routerLink]="['/teacher/assignments', a.id]">{{ t('view') }}</a> }</td>
              </tr>
            } @empty { <tr><td colspan="7" class="cp-empty">{{ t('empty') }}</td></tr> }
          </tbody>
        </table></div>
      </section>
    </ng-container>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; padding: 12px 20px; }
    .bar__class { display: flex; align-items: center; gap: 12px; }
    .sub { display: flex; align-items: center; gap: 10px; min-width: 180px; app-progress-bar { flex: 1; } }
  `,
})
export class Assignments {
  protected readonly tone = TONE;
  protected readonly classes = [...new Set(ITEMS.map((a) => a.cls))];
  protected readonly tab = signal('all');
  protected readonly cls = signal('');
  private readonly count = (s?: Status) => ITEMS.filter((a) => !s || a.status === s).length;
  protected tabItems(t: (k: string) => string) {
    return [
      { value: 'all', label: t('tabs.all'), count: this.count() },
      { value: 'active', label: t('tabs.active'), count: this.count('active') },
      { value: 'draft', label: t('tabs.draft'), count: this.count('draft') },
      { value: 'closed', label: t('tabs.closed'), count: this.count('closed') },
    ];
  }
  protected readonly shown = computed(() => ITEMS.filter((a) => (this.tab() === 'all' || a.status === this.tab()) && (!this.cls() || a.cls === this.cls())));
}
