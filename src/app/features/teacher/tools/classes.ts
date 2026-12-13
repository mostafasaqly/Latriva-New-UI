import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';

export interface ClassRoom { id: number; grade: number; subject: string; students: number; accuracy: number; books: string[]; code: string }
export const CLASSES: ClassRoom[] = [
  { id: 1, grade: 10, subject: 'Chemistry', students: 26, accuracy: 84, books: ['Chemistry Foundations'], code: 'CHE-10-482' },
  { id: 2, grade: 9, subject: 'Biology', students: 28, accuracy: 79, books: ['Cellular Biology', 'Human Anatomy Intro'], code: 'BIO-09-319' },
  { id: 3, grade: 8, subject: 'Mathematics', students: 24, accuracy: 72, books: ['Plane Geometry'], code: 'MAT-08-205' },
  { id: 4, grade: 10, subject: 'Physics', students: 30, accuracy: 88, books: ['Classical Mechanics', 'Waves & Optics'], code: 'PHY-10-671' },
];

/** Stitch: "Teacher Classes": class cards with size, accuracy, assigned books and invite code. */
@Component({
  selector: 'app-teacher-classes',
  imports: [Button, Icon, RouterLink, TranslocoDirective],
  providers: [provideTranslocoScope('teacher')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'teacher.classes'">
      <header class="cp-head">
        <div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <button appButton type="button" (click)="creating.set(!creating())"><app-icon name="plus" [size]="18" />{{ t('new') }}</button>
      </header>

      @if (creating()) {
        <form class="card cp-card add" (submit)="$event.preventDefault(); create(subject.value, grade.value); subject.value = ''">
          <div class="add__f"><label class="label" for="cl-s">{{ t('form.subject') }}</label><input #subject id="cl-s" class="input" required [placeholder]="t('form.subjectPlaceholder')" /></div>
          <div class="add__f"><label class="label" for="cl-g">{{ t('form.grade') }}</label><input #grade id="cl-g" class="input" type="number" min="1" max="12" value="10" /></div>
          <button appButton type="submit">{{ t('form.create') }}</button>
        </form>
      }

      <div class="card filters">
        <div class="filters__field filters__field--wide"><div class="search-field"><app-icon name="search" [size]="16" /><input class="input" type="search" [attr.aria-label]="t('search')" [placeholder]="t('searchPlaceholder')" [value]="search()" (input)="search.set($any($event.target).value)" /></div></div>
        <div class="cp-pills" role="group" [attr.aria-label]="t('grade')">
          <button type="button" class="cp-pill" [class.is-active]="!grade()" (click)="grade.set(0)">{{ t('allGrades') }}</button>
          @for (g of grades; track g) { <button type="button" class="cp-pill" [class.is-active]="grade() === g" (click)="grade.set(g)">{{ t('gradeN', { n: g }) }}</button> }
        </div>
      </div>

      <ul class="cp-grid list" style="--cp-cols: 2">
        @for (c of shown(); track c.id) {
          <li class="card cp-card">
            <div class="cp-row"><span class="chip tone-primary">{{ t('gradeN', { n: c.grade }) }}</span><button type="button" class="row-action more" [attr.aria-label]="t('more')"><app-icon name="settings" [size]="16" /></button></div>
            <h2 class="card__title name">{{ t('gradeN', { n: c.grade }) }} · {{ c.subject }}</h2>
            <div class="stats">
              <p class="stat"><span class="icon-tile tone-primary"><app-icon name="users" [size]="18" /></span><span><span class="cp-meta">{{ t('students') }}</span><span class="stat__v">{{ c.students }}</span></span></p>
              <p class="stat"><span class="icon-tile" [class]="c.accuracy >= 80 ? 'tone-success' : 'tone-warning'"><app-icon [name]="c.accuracy >= 80 ? 'check-circle' : 'trending-up'" [size]="18" /></span><span><span class="cp-meta">{{ t('accuracy') }}</span><span class="stat__v" [class.is-ok]="c.accuracy >= 80">{{ c.accuracy }}%</span></span></p>
            </div>
            <div><p class="cp-muted">{{ t('books') }}</p><p class="books">@for (b of c.books; track b) { <span class="chip tone-primary"><app-icon name="book-open" [size]="14" />{{ b }}</span> }</p></div>
            <p class="code"><span class="cp-muted">{{ t('invite') }}</span><strong dir="ltr">{{ c.code }}</strong><button type="button" class="link copy" (click)="copy(c)"><app-icon [name]="copied() === c.id ? 'check' : 'copy'" [size]="16" />{{ copied() === c.id ? t('copied') : t('copy') }}</button></p>
            <div class="actions"><a appButton [block]="true" [routerLink]="['/teacher/classes', c.id]">{{ t('view') }}</a><a appButton variant="soft" [routerLink]="['/teacher/classes', c.id]">{{ t('manage') }}</a></div>
          </li>
        } @empty { <li class="card cp-empty">{{ t('empty') }}</li> }
      </ul>
    </ng-container>
  `,
  styles: `
    @use 'mixins' as mx;
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .filters { align-items: center; }
    .add { display: grid; grid-template-columns: 2fr 1fr auto; align-items: end; gap: 16px; }
    .add__f { display: flex; flex-direction: column; gap: 6px; }
    @container page (width < 700px) { .add { grid-template-columns: 1fr; } }
    .list { margin: 0; padding: 0; list-style: none; }
    .more { margin-inline-start: auto; }
    .name { @include mx.type(2xl, bold); }
    .stats { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .stat { display: flex; align-items: center; gap: 12px; padding: 14px; border-radius: var(--radius-lg); background: var(--color-surface-muted); }
    .stat > span:last-child { display: flex; flex-direction: column; }
    .stat__v { @include mx.type(xl, bold); }
    .stat__v.is-ok { color: var(--color-success-strong); }
    .books { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0 0; }
    .code { display: flex; align-items: center; gap: 8px; padding: 12px 14px; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface-muted); }
    .code strong { flex: 1; letter-spacing: 0.06em; }
    .copy { display: inline-flex; align-items: center; gap: 6px; }
    .actions { display: grid; grid-template-columns: 1fr auto; gap: 12px; padding-top: 14px; border-top: 1px solid var(--color-border-subtle); }
  `,
})
export class Classes {
  private readonly router = inject(Router);
  protected readonly grades = [10, 9, 8];
  protected readonly classes = signal(CLASSES);
  protected readonly creating = signal(false);
  protected readonly search = signal('');
  protected readonly grade = signal(0);
  protected readonly copied = signal(0);
  protected readonly shown = computed(() => {
    const q = this.search().trim().toLowerCase();
    return this.classes().filter((c) => (!this.grade() || c.grade === this.grade()) && (!q || (c.subject + c.code).toLowerCase().includes(q)));
  });
  protected create(subject: string, grade: string): void {
    if (!subject.trim()) return;
    const n = this.classes().length + 1;
    this.classes.update((all) => [...all, { id: Date.now(), grade: +grade || 10, subject: subject.trim(), students: 0, accuracy: 0, books: [], code: `${subject.slice(0, 3).toUpperCase()}-${String(grade).padStart(2, '0')}-${100 + n * 37}` }]);
    this.creating.set(false);
  }
  protected copy(c: ClassRoom): void {
    void navigator.clipboard?.writeText(c.code);
    this.copied.set(c.id);
    setTimeout(() => this.copied.set(0), 2000);
  }
  protected open(_c: ClassRoom): void { void this.router.navigateByUrl('/teacher/students'); }
}
