import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Avatar } from '@shared/components/avatar/avatar';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Select, SelectOption } from '@shared/components/select/select';
import { StatCard } from '@shared/components/stat-card/stat-card';

interface Risk { id: number; name: string; cls: string; acc: number; missed: number; streak: number; weak: string[] }
const DATA: Risk[] = [
  { id: 1, name: 'Omar Hassan', cls: 'Grade 10 – Physics A', acc: 42, missed: 4, streak: 0, weak: ['Kinematics', 'Newton’s Laws'] },
  { id: 2, name: 'Nour El-Din', cls: 'Grade 11 – Chemistry B', acc: 51, missed: 3, streak: 1, weak: ['Stoichiometry', 'Acids & Bases', 'Redox'] },
  { id: 3, name: 'Sara Khaled', cls: 'Grade 10 – Physics A', acc: 58, missed: 2, streak: 2, weak: ['Thermodynamics'] },
  { id: 4, name: 'Youssef Adel', cls: 'Grade 12 – Math', acc: 63, missed: 1, streak: 0, weak: ['Integrals', 'Limits'] },
];

/** Stitch: "At-Risk Students": learners falling behind, with quick follow-up actions. */
@Component({
  selector: 'app-teacher-at-risk',
  imports: [Avatar, Button, Icon, Select, SelectOption, StatCard, TranslocoDirective],
  providers: [provideTranslocoScope('teacher')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'teacher.atRisk'">
      <header class="cp-head"><div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <div class="cp-head__actions"><button appButton variant="outline" type="button" (click)="exportCsv()"><app-icon name="download" [size]="18" />{{ t('export') }}</button></div></header>
      <section class="cp-kpis">
        <app-stat-card layout="inline" icon="alert" tone="danger" [label]="t('total')" [value]="list().length" />
        <app-stat-card layout="inline" icon="target" tone="warning" [label]="t('avg')" [value]="avg()" unit="%" />
        <app-stat-card layout="inline" icon="clock" tone="primary" [label]="t('missed')" [value]="missed()" />
      </section>
      <div class="filters">
        <div class="search-field filters__field filters__field--wide"><app-icon name="search" [size]="18" /><input class="input" type="search" [placeholder]="t('search')" [attr.aria-label]="t('search')" (input)="q.set($any($event.target).value)" /></div>
        <div class="filters__field"><span class="label" id="ar-sort">{{ t('sort') }}</span><app-select labelledBy="ar-sort" [value]="sort()" (valueChange)="sort.set($event)"><app-option value="acc">{{ t('sorts.acc') }}</app-option><app-option value="missed">{{ t('sorts.missed') }}</app-option></app-select></div>
      </div>
      <ul class="cp-grid list" style="--cp-cols: 2">
        @for (s of shown(); track s.id) {
          <li class="card cp-card">
            <div class="cp-row"><app-avatar [name]="s.name" tone="danger" /><div class="cp-row__main"><p class="cp-title">{{ s.name }}</p><p class="cp-meta">{{ s.cls }}</p></div><span class="chip tone-danger">{{ s.acc }}%</span></div>
            <p class="cp-row cp-meta"><span><app-icon name="alert" [size]="14" /> {{ t('missedN', { count: s.missed }) }}</span><span><app-icon name="flame" [size]="14" /> {{ t('streakN', { count: s.streak }) }}</span></p>
            <div><p class="cp-label">{{ t('weak') }}</p><p class="chips">@for (w of s.weak; track w) { <span class="chip tone-warning">{{ w }}</span> }</p></div>
            <div class="cp-row foot"><button appButton size="sm" type="button">{{ t('practice') }}</button><button appButton variant="outline" size="sm" type="button">{{ t('message') }}</button><button appButton variant="ghost" size="sm" type="button">{{ t('notify') }}</button></div>
          </li>
        } @empty { <li class="card cp-empty">{{ t('empty') }}</li> }
      </ul>
    </ng-container>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .list { margin: 0; padding: 0; list-style: none; }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 6px 0 0; }
    .foot { flex-wrap: wrap; padding-top: 14px; border-top: 1px solid var(--color-border-subtle); }
    .cp-meta span { display: inline-flex; align-items: center; gap: 4px; }
  `,
})
export class AtRiskStudents {
  protected readonly q = signal('');
  protected readonly sort = signal('acc');
  protected readonly list = signal(DATA);
  protected readonly avg = computed(() => Math.round(this.list().reduce((n, s) => n + s.acc, 0) / this.list().length));
  protected readonly missed = computed(() => this.list().reduce((n, s) => n + s.missed, 0));
  protected readonly shown = computed(() => {
    const q = this.q().trim().toLowerCase();
    return this.list().filter((s) => !q || s.name.toLowerCase().includes(q)).sort((a, b) => (this.sort() === 'acc' ? a.acc - b.acc : b.missed - a.missed));
  });
  protected exportCsv(): void {
    const rows = ['name,class,accuracy,missed', ...this.list().map((s) => `${s.name},${s.cls},${s.acc},${s.missed}`)];
    const url = URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = 'at-risk-students.csv'; a.click(); URL.revokeObjectURL(url);
  }
}
