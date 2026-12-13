import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Avatar } from '@shared/components/avatar/avatar';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Select, SelectOption } from '@shared/components/select/select';
import { StatCard } from '@shared/components/stat-card/stat-card';

const ROWS = [
  { name: 'Layla Al-Mansoor', id: 1042, g: [95, 98, 94, 97] },
  { name: 'Omar Hassan', id: 1043, g: [88, 90, 86, 92] },
  { name: 'Noor Khalid', id: 1044, g: [80, 82, 79, 85] },
  { name: 'Sara Zayd', id: 1045, g: [84, 86, 85, 89] },
  { name: 'Yusuf Mahmoud', id: 1046, g: [72, 75, 74, 79] },
  { name: 'Tariq Al-Sayed', id: 1047, g: [58, 52, 50, 56] },
  { name: 'Reem Farooq', id: 1048, g: [76, 81, 78, 80] },
  { name: 'Zaid Nassar', id: 1049, g: [64, 68, 65, 71] },
].map((r) => ({ ...r, avg: Math.round(r.g.reduce((a, b) => a + b, 0) / r.g.length) }));
const bandOf = (s: number) => (s >= 85 ? 'mastery' : s >= 70 ? 'track' : 'review');
const TONE: Record<string, string> = { mastery: 'success', track: 'primary', review: 'warning' };

/** Stitch: "Teacher Gradebook": per-student marks for each assessment and the overall average. */
@Component({
  selector: 'app-teacher-gradebook',
  imports: [Avatar, Button, Icon, Select, SelectOption, StatCard, TranslocoDirective],
  providers: [provideTranslocoScope('teacher')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'teacher.gradebook'">
      <header class="cp-head">
        <div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <div class="cp-head__actions">
          <app-select [label]="t('class')" [value]="cls()" (valueChange)="cls.set($event)"><app-option value="A">Grade 10 · Science A</app-option><app-option value="B">Grade 10 · Science B</app-option></app-select>
          <div class="search-field"><app-icon name="search" [size]="16" /><input class="input" type="search" [attr.aria-label]="t('search')" [placeholder]="t('search')" [value]="search()" (input)="search.set($any($event.target).value)" /></div>
          <button appButton type="button" (click)="exportCsv()"><app-icon name="download" [size]="18" />{{ t('export') }}</button>
        </div>
      </header>

      <section class="cp-kpis">
        <app-stat-card icon="chart" tone="primary" [label]="t('average')" [value]="avg + '%'" [trend]="t('vsTerm', { pct: 3.2 })" />
        <app-stat-card icon="trophy" tone="success" [label]="t('highest')" [value]="high.avg + '%'" [trend]="high.name" />
        <app-stat-card icon="trending-up" tone="warning" [label]="t('lowest')" [value]="low.avg + '%'" [trend]="t('needsSupport')" />
        <app-stat-card icon="check-circle" tone="neutral" [label]="t('graded')" [value]="6" [trend]="t('synced')" />
      </section>

      <section class="card table-card">
        <div class="head"><h2 class="card__title">{{ t('grades') }}</h2><span class="chip tone-neutral">{{ t('students', { count: rows().length }) }}</span>
          <ul class="legend"><li class="tone-success"><i></i>{{ t('legend.mastery') }}</li><li class="tone-primary"><i></i>{{ t('legend.track') }}</li><li class="tone-warning"><i></i>{{ t('legend.review') }}</li></ul></div>
        <div class="table-scroll"><table class="data-table">
          <thead><tr><th scope="col">{{ t('cols.name') }}</th>@for (c of cols; track c) { <th scope="col">{{ t('cols.' + c) }}</th> }<th scope="col" class="is-end">{{ t('cols.overall') }}</th></tr></thead>
          <tbody>
            @for (r of rows(); track r.id) {
              <tr>
                <td><div class="who"><app-avatar [name]="r.name" [size]="40" [tone]="tone[band(r.avg)] === 'success' ? 'success' : tone[band(r.avg)] === 'warning' ? 'warning' : 'primary'" /><div><p class="who__name"><bdi>{{ r.name }}</bdi></p><p class="who__meta">ID #{{ r.id }}</p></div></div></td>
                @for (g of r.g; track $index) { <td>{{ g }}%</td> }
                <td class="is-end"><span class="chip" [class]="'tone-' + tone[band(r.avg)]">{{ r.avg }}%</span></td>
              </tr>
            } @empty { <tr><td [attr.colspan]="6" class="cp-empty">{{ t('empty') }}</td></tr> }
          </tbody>
        </table></div>
      </section>
    </ng-container>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .head { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 20px 24px; border-bottom: 1px solid var(--color-border-subtle); }
    .legend { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0 0 0 auto; padding: 0; list-style: none; font-size: var(--text-xs, 12px); color: var(--color-text-secondary); }
    .legend li { display: inline-flex; align-items: center; gap: 6px; }
    .legend i { width: 8px; height: 8px; border-radius: 50%; background: var(--tone); }
  `,
})
export class Gradebook {
  protected readonly tone = TONE;
  protected readonly band = bandOf;
  protected readonly cols = ['quiz1', 'quiz2', 'midterm', 'homework'];
  protected readonly cls = signal('A');
  protected readonly search = signal('');
  protected readonly avg = Math.round(ROWS.reduce((a, r) => a + r.avg, 0) / ROWS.length);
  protected readonly high = [...ROWS].sort((a, b) => b.avg - a.avg)[0];
  protected readonly low = [...ROWS].sort((a, b) => a.avg - b.avg)[0];
  protected readonly rows = computed(() => ROWS.filter((r) => r.name.toLowerCase().includes(this.search().trim().toLowerCase())));
  protected exportCsv(): void {
    const csv = ['Student,ID,Quiz 1,Quiz 2,Midterm,Homework,Overall', ...this.rows().map((r) => [r.name, r.id, ...r.g, r.avg].join(','))].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    Object.assign(document.createElement('a'), { href: url, download: 'gradebook.csv' }).click();
    URL.revokeObjectURL(url);
  }
}
