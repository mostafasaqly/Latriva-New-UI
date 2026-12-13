import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { StatCard } from '@shared/components/stat-card/stat-card';

interface School { id: number; name: string; city: string; teachers: number; students: number; plan: string; active: boolean }

/** Stitch: "Schools/Organizations": partner schools, their size and plan. */
@Component({
  selector: 'app-admin-schools',
  imports: [Button, Icon, StatCard, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.schools'">
      <header class="cp-head"><div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <div class="cp-head__actions"><button appButton type="button" (click)="adding.set(!adding())"><app-icon name="plus" [size]="18" />{{ t('add') }}</button></div></header>
      @if (adding()) { <form class="card cp-card add" (submit)="$event.preventDefault(); add(n.value, c.value); n.value = ''; c.value = ''">
        <div><label class="label" for="sc-n">{{ t('form.name') }}</label><input #n id="sc-n" class="input" required /></div><div><label class="label" for="sc-c">{{ t('form.city') }}</label><input #c id="sc-c" class="input" /></div><button appButton type="submit">{{ t('form.save') }}</button></form> }
      <section class="cp-kpis"><app-stat-card layout="inline" icon="building" tone="primary" [label]="t('schools')" [value]="list().length" /><app-stat-card layout="inline" icon="graduation" tone="success" [label]="t('teachers')" [value]="teachers()" /><app-stat-card layout="inline" icon="users" tone="warning" [label]="t('students')" [value]="students()" /></section>
      <section class="card table-card"><div class="table-scroll"><table class="data-table"><thead><tr><th>{{ t('cols.name') }}</th><th>{{ t('cols.city') }}</th><th>{{ t('cols.teachers') }}</th><th>{{ t('cols.students') }}</th><th>{{ t('cols.plan') }}</th><th>{{ t('cols.status') }}</th></tr></thead><tbody>
        @for (s of list(); track s.id) { <tr><td><strong>{{ s.name }}</strong></td><td>{{ s.city }}</td><td>{{ s.teachers }}</td><td>{{ s.students }}</td><td><span class="chip tone-primary">{{ s.plan }}</span></td><td><span class="chip" [class]="s.active ? 'tone-success' : 'tone-neutral'">{{ t(s.active ? 'active' : 'inactive') }}</span></td></tr> }</tbody></table></div></section>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .add { display: grid; grid-template-columns: 2fr 1fr auto; gap: 16px; align-items: end; }
    @container page (width < 600px) { .add { grid-template-columns: 1fr; } }
  `,
})
export class Schools {
  protected readonly adding = signal(false);
  protected readonly list = signal<School[]>([
    { id: 1, name: 'Al Noor School', city: 'Cairo', teachers: 42, students: 780, plan: 'Premium', active: true },
    { id: 2, name: 'Future Leaders Academy', city: 'Alexandria', teachers: 28, students: 450, plan: 'Premium', active: true },
    { id: 3, name: 'Horizon International', city: 'Giza', teachers: 15, students: 210, plan: 'Free', active: false },
  ]);
  protected readonly teachers = computed(() => this.list().reduce((n, s) => n + s.teachers, 0));
  protected readonly students = computed(() => this.list().reduce((n, s) => n + s.students, 0));
  protected add(name: string, city: string): void { if (name.trim()) { this.list.update((l) => [...l, { id: Date.now(), name: name.trim(), city: city.trim(), teachers: 0, students: 0, plan: 'Free', active: true }]); this.adding.set(false); } }
}
