import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Avatar } from '@shared/components/avatar/avatar';
import { Icon } from '@shared/components/icon/icon';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { ITEMS } from './assignments';

const NAMES = ['Layla Al-Mansoor', 'Omar Hassan', 'Nour El-Din', 'Sara Khaled', 'Youssef Adel', 'Mariam Fathy', 'Ahmed Samir', 'Hana Ibrahim'];

/** Details of one assignment: submission count, average and who handed in what. */
@Component({
  selector: 'app-teacher-assignment-details',
  imports: [Avatar, Icon, ProgressBar, RouterLink, StatCard, TranslocoDirective],
  providers: [provideTranslocoScope('teacher')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'teacher.assignmentDetail'">
      <a class="link back" routerLink="/teacher/assignments"><app-icon name="chevron-left" [size]="16" class="flip-rtl" />{{ t('back') }}</a>
      @if (item(); as a) {
        <header><h1 class="page-intro__title">{{ a.title }}</h1><p class="page-intro__text">{{ a.cls }} · {{ t('due', { date: a.due }) }}</p></header>
        <section class="cp-kpis">
          <app-stat-card layout="inline" icon="check-circle" tone="success" [label]="t('submitted')" [value]="a.done + '/' + a.total" />
          <app-stat-card layout="inline" icon="target" tone="primary" [label]="t('average')" [value]="a.avg ?? 0" unit="%" />
        </section>
        <app-progress-bar [value]="a.total ? a.done / a.total * 100 : 0" [label]="t('submitted')" />
        <section class="card table-card"><div class="table-scroll"><table class="data-table"><thead><tr><th>{{ t('cols.student') }}</th><th>{{ t('cols.status') }}</th><th>{{ t('cols.score') }}</th></tr></thead><tbody>
          @for (r of rows(); track r.name) { <tr><td><span class="who"><app-avatar [name]="r.name" />{{ r.name }}</span></td><td><span class="chip" [class]="r.score === null ? 'tone-warning' : 'tone-success'">{{ t(r.score === null ? 'pending' : 'done') }}</span></td><td>{{ r.score === null ? '—' : r.score + '%' }}</td></tr> }
        </tbody></table></div></section>
      } @else { <p class="card cp-empty">{{ t('notFound') }}</p> }
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .back { display: inline-flex; align-items: center; gap: 4px; align-self: flex-start; }
  `,
})
export class AssignmentDetails {
  private readonly id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));
  protected readonly item = computed(() => ITEMS.find((a) => a.id === this.id));
  protected readonly rows = computed(() => {
    const a = this.item();
    return NAMES.map((name, i) => ({ name, score: a && i < Math.round((a.done / (a.total || 1)) * NAMES.length) ? Math.min(100, (a.avg ?? 75) + 8 - i * 4) : null }));
  });
}
