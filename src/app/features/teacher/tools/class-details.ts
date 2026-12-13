import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Avatar } from '@shared/components/avatar/avatar';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { CLASSES } from './classes';

const NAMES = ['Layla Al-Mansoor', 'Omar Hassan', 'Nour El-Din', 'Sara Khaled', 'Youssef Adel', 'Mariam Fathy', 'Ahmed Samir', 'Hana Ibrahim'];

/** Details of one class: figures, books, invite code and its students. */
@Component({
  selector: 'app-teacher-class-details',
  imports: [Avatar, Button, Icon, ProgressBar, RouterLink, StatCard, TranslocoDirective],
  providers: [provideTranslocoScope('teacher')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'teacher.classDetail'">
      <a class="link back" routerLink="/teacher/classes"><app-icon name="chevron-left" [size]="16" class="flip-rtl" />{{ t('back') }}</a>
      @if (cls(); as c) {
        <header class="cp-head"><div><h1 class="page-intro__title">{{ t('title', { grade: c.grade, subject: c.subject }) }}</h1><p class="page-intro__text">{{ t('invite') }} <strong dir="ltr">{{ c.code }}</strong></p></div>
          <div class="cp-head__actions"><a appButton variant="outline" routerLink="/teacher/assignments">{{ t('assignments') }}</a><a appButton routerLink="/teacher/book-assignment">{{ t('books') }}</a></div></header>
        <section class="cp-kpis">
          <app-stat-card layout="inline" icon="users" tone="primary" [label]="t('students')" [value]="c.students" />
          <app-stat-card layout="inline" icon="target" tone="success" [label]="t('accuracy')" [value]="c.accuracy" unit="%" />
          <app-stat-card layout="inline" icon="book-open" tone="warning" [label]="t('booksCount')" [value]="c.books.length" />
        </section>
        <p class="chips">@for (b of c.books; track b) { <span class="chip tone-primary"><app-icon name="book-open" [size]="14" />{{ b }}</span> }</p>
        <section class="card table-card"><div class="table-scroll"><table class="data-table"><thead><tr><th>{{ t('cols.student') }}</th><th>{{ t('cols.accuracy') }}</th><th>{{ t('cols.streak') }}</th></tr></thead><tbody>
          @for (s of students(); track s.name) { <tr><td><span class="who"><app-avatar [name]="s.name" />{{ s.name }}</span></td><td class="bar"><app-progress-bar [value]="s.acc" [tone]="s.acc >= 75 ? 'success' : 'warning'" [label]="s.name" /><span>{{ s.acc }}%</span></td><td>{{ t('days', { count: s.streak }) }}</td></tr> }
        </tbody></table></div></section>
      } @else { <p class="card cp-empty">{{ t('notFound') }}</p> }
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .back { display: inline-flex; align-items: center; gap: 4px; align-self: flex-start; } .chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 0; }
    .bar { display: flex; align-items: center; gap: 12px; min-width: 180px; app-progress-bar { flex: 1; } }
  `,
})
export class ClassDetails {
  private readonly id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));
  protected readonly cls = computed(() => CLASSES.find((c) => c.id === this.id));
  protected readonly students = computed(() => NAMES.slice(0, Math.min(8, this.cls()?.students ?? 0)).map((name, i) => ({ name, acc: Math.max(40, (this.cls()?.accuracy ?? 70) + 12 - i * 5), streak: 9 - i })));
}
