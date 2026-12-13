import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Avatar } from '@shared/components/avatar/avatar';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { StatCard } from '@shared/components/stat-card/stat-card';

const SUBJECTS = [
  { grade: 'Grade 9 · Science', students: 32, title: 'Genetics', text: 'DNA, heredity, and Mendelian inheritance.', when: 'Sun, Tue · 10:00 AM', tone: 'primary' },
  { grade: 'Grade 10 · Science', students: 28, title: 'Human Anatomy & Physiology', text: 'Cardiovascular, respiratory, and nervous systems with interactive diagrams.', when: 'Mon, Wed · 11:30 AM', tone: 'primary' },
  { grade: 'Grade 9 · Science', students: 26, title: 'Life Science', text: 'Cell theory, photosynthesis, and classification of living organisms.', when: 'Sun, Thu · 9:15 AM', tone: 'success' },
  { grade: 'Grade 9 · Science', students: 26, title: 'Environmental & Earth Science', text: 'Climate systems, water cycles, and sustainable resource management.', when: 'Tue, Thu · 2:15 PM', tone: 'success' },
];

/** Stitch: "Teacher Public Profile": what students and parents see, with office hours. */
@Component({
  selector: 'app-teacher-public-profile',
  imports: [Avatar, Button, Icon, RouterLink, StatCard, TranslocoDirective],
  providers: [provideTranslocoScope('teacher')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'teacher.profile'">
      <section class="card cp-card head">
        <app-avatar name="Sara Mansour" [size]="72" />
        <div class="head__main">
          <div class="cp-row"><h1 class="page-intro__title">Sara Mansour</h1><span class="chip tone-success"><app-icon name="check-circle" [size]="14" />Al Noor School</span></div>
          <p class="cp-title role"><app-icon name="sparkle" [size]="16" /> {{ t('role') }}</p>
          <p class="cp-muted bio">{{ editing() ? '' : bio() }}</p>
          @if (editing()) { <textarea class="input" rows="3" [attr.aria-label]="t('bio')" [value]="bio()" (input)="bio.set($any($event.target).value)"></textarea> }
        </div>
        <button appButton variant="soft" type="button" (click)="editing.set(!editing())"><app-icon [name]="editing() ? 'check' : 'pencil'" [size]="18" />{{ editing() ? t('done') : t('edit') }}</button>
      </section>
      <section class="cp-kpis">
        <app-stat-card layout="inline" icon="book-open" tone="primary" [label]="t('classes')" [value]="4" />
        <app-stat-card layout="inline" icon="users" tone="success" [label]="t('students')" [value]="112" />
        <app-stat-card layout="inline" icon="star" tone="warning" [label]="t('rating')" [value]="'4.9'" />
        <app-stat-card layout="inline" icon="award" tone="neutral" [label]="t('years')" [value]="t('yearsValue', { count: 3 })" />
      </section>
      <div class="cp-split" style="--cp-side: 380px">
        <section class="cp-stack">
          <div class="cp-row"><h2 class="card__title cp-row__main">{{ t('subjects') }}</h2><span class="cp-meta">{{ t('public', { count: 4 }) }}</span></div>
          <ul class="cp-grid list" style="--cp-cols: 2">
            @for (s of subjects; track s.title) {
              <li class="card cp-card"><div class="cp-row"><span class="chip" [class]="'tone-' + s.tone">{{ s.grade }}</span><span class="cp-meta end">{{ t('studentsN', { count: s.students }) }}</span></div><h3 class="card__title">{{ s.title }}</h3><p class="cp-muted">{{ s.text }}</p><p class="cp-row foot"><span class="cp-meta cp-row__main">{{ s.when }}</span><a class="link" routerLink="/teacher/classes">{{ t('viewClass') }}</a></p></li>
            }
          </ul>
        </section>
        <section class="card cp-card">
          <div class="cp-row"><span class="icon-tile tone-warning"><app-icon name="clock" [size]="20" /></span><div><h2 class="card__title">{{ t('office') }}</h2><p class="cp-meta">{{ t('officeText') }}</p></div></div>
          <p class="slot"><span><span class="cp-title">{{ t('days1') }}</span><span class="cp-meta">3:30 PM – 4:30 PM</span></span><span class="chip tone-success">{{ t('online') }}</span></p>
          <p class="slot"><span><span class="cp-title">{{ t('days2') }}</span><span class="cp-meta">1:00 PM – 2:30 PM</span></span><span class="chip tone-primary">{{ t('room', { n: 204 }) }}</span></p>
          <p class="cp-muted note">{{ t('officeNote') }}</p>
        </section>
      </div>
    </ng-container>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .head { flex-direction: row; align-items: flex-start; gap: 20px; flex-wrap: wrap; }
    .head__main { display: flex; flex: 1; flex-direction: column; gap: 8px; min-width: 240px; }
    .role { display: flex; align-items: center; gap: 8px; color: var(--color-primary); }
    .bio { max-width: 70ch; }
    .list { margin: 0; padding: 0; list-style: none; }
    .end { margin-inline-start: auto; }
    .foot { padding-top: 14px; border-top: 1px solid var(--color-border-subtle); }
    .slot { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 16px; border-radius: var(--radius-lg); background: var(--color-surface-muted); }
    .slot > span:first-child { display: flex; flex-direction: column; }
    .note { padding-top: 12px; border-top: 1px solid var(--color-border-subtle); }
  `,
})
export class PublicProfile {
  protected readonly subjects = SUBJECTS;
  protected readonly editing = signal(false);
  protected readonly bio = signal('Passionate secondary science educator focused on inquiry-based learning, cellular biology, and interactive lab simulations. Dedicated to helping Grade 9 and 10 students build lasting scientific curiosity and exam confidence.');
}
