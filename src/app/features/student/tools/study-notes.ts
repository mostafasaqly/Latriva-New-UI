import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';

interface Note { id: number; title: string; subject: string; chapter: string; ago: string; body: string }
const NOTES: Note[] = [
  { id: 1, title: 'Photosynthesis — Light Reactions & Calvin Cycle', subject: 'Biology', chapter: 'Ch. 4', ago: '10m ago', body: 'Overall equation: 6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂\n\n1. Light-dependent reactions (thylakoid membrane)\n- Input: water, light photons, ADP and NADP⁺\n- Process: chlorophyll absorbs light, splitting water (photolysis) and releasing O₂ as a byproduct\n- Output: ATP and NADPH, which carry chemical energy to the Calvin cycle\n\n2. Calvin cycle (stroma)\n- Carbon fixation: RuBisCO attaches CO₂ to RuBP (5-carbon sugar)\n- Reduction: ATP and NADPH convert 3-PGA into G3P, which forms glucose\n- Regeneration: remaining G3P regenerates RuBP so the cycle continues' },
  { id: 2, title: 'Newton’s Laws & Free Body Diagrams', subject: 'Physics', chapter: 'Ch. 2', ago: 'Yesterday', body: '1st law: an object keeps its velocity unless a net force acts on it.\n2nd law: F = m × a.\n3rd law: every action has an equal and opposite reaction.\n\nFree body diagram: draw the object as a dot, then add one arrow per force (weight, normal, friction, applied).' },
  { id: 3, title: 'Covalent vs. Ionic Bonding Polarity', subject: 'Chemistry', chapter: 'Ch. 2', ago: '2 days ago', body: 'Ionic: electrons transferred, large electronegativity difference (> 1.7).\nPolar covalent: electrons shared unequally (0.4 – 1.7).\nNon-polar covalent: electrons shared equally (< 0.4).' },
  { id: 4, title: 'Quadratic Formula & Discriminant Cases', subject: 'Math', chapter: 'Ch. 6', ago: '4 days ago', body: 'x = (−b ± √(b² − 4ac)) / 2a\n\nΔ > 0: two real roots\nΔ = 0: one repeated root\nΔ < 0: no real roots' },
];
const TONE: Record<string, string> = { Biology: 'success', Physics: 'primary', Chemistry: 'warning', Math: 'neutral' };

/** Stitch: "Study Notes": note list with subject filter and an editor (formatting, "Ask AI to summarize"). */
@Component({
  selector: 'app-student-study-notes',
  imports: [Button, Icon, TranslocoDirective],
  providers: [provideTranslocoScope('student')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'student.notes'">
      <header class="cp-head">
        <div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <button appButton type="button" (click)="create()"><app-icon name="plus" [size]="18" />{{ t('new') }}</button>
      </header>

      <div class="cp-split split">
        <aside class="cp-stack" [attr.aria-label]="t('list')">
          <div class="search-field"><app-icon name="search" [size]="16" /><input class="input" type="search" [attr.aria-label]="t('search')" [placeholder]="t('search')" [value]="search()" (input)="search.set($any($event.target).value)" /></div>
          <div class="cp-pills"><button type="button" class="cp-pill" [class.is-active]="!subject()" (click)="subject.set('')">{{ t('all') }}</button>@for (s of subjects; track s) { <button type="button" class="cp-pill" [class.is-active]="subject() === s" (click)="subject.set(s)">{{ s }}</button> }</div>
          <ul class="cp-stack list">
            @for (n of shown(); track n.id) {
              <li><button type="button" class="card note" [class.is-active]="n.id === current()?.id" (click)="selected.set(n.id)">
                <span class="cp-title note__title">{{ n.title }}</span>
                <span class="cp-row"><span class="chip" [class]="'tone-' + tone[n.subject]">{{ n.subject }} · {{ n.chapter }}</span><span class="cp-meta note__ago">{{ n.ago }}</span></span>
              </button></li>
            } @empty { <li class="cp-empty">{{ t('empty') }}</li> }
          </ul>
        </aside>

        @if (current(); as n) {
          <article class="card editor">
            <div class="cp-row"><span class="chip" [class]="'tone-' + tone[n.subject]"><app-icon name="book-open" [size]="14" />{{ n.subject }} Grade 10 · {{ n.chapter }}</span><span class="cp-meta editor__saved">{{ saved() ? t('saved') : t('savedAgo', { ago: n.ago }) }}</span></div>
            <input class="editor__title" [attr.aria-label]="t('noteTitle')" [value]="n.title" (input)="edit(n.id, 'title', $any($event.target).value)" />
            <div class="bar" role="toolbar" [attr.aria-label]="t('format')">
              <button type="button" class="bar__btn" [attr.aria-label]="t('bold')" (click)="wrap('**')"><b>B</b></button>
              <button type="button" class="bar__btn" [attr.aria-label]="t('italic')" (click)="wrap('_')"><i>I</i></button>
              <button type="button" class="bar__btn" [attr.aria-label]="t('list')" (click)="bullet()"><app-icon name="bullets" [size]="18" /></button>
              <button type="button" class="bar__btn" [attr.aria-label]="t('highlight')" (click)="wrap('==')"><app-icon name="pencil" [size]="18" /></button>
              <button type="button" class="chip tone-primary bar__ai" (click)="summarize(n)"><app-icon name="sparkle" [size]="14" />{{ t('summarize') }}</button>
            </div>
            <textarea #area class="editor__body" [attr.aria-label]="t('body')" [value]="n.body" (input)="edit(n.id, 'body', $any($event.target).value)"></textarea>
          </article>
        }
      </div>
    </ng-container>
  `,
  styles: `
    @use 'mixins' as mx;
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .split { --cp-side: 1fr; grid-template-columns: minmax(240px, 380px) minmax(0, 1fr); }
    @container page (width < 900px) { .split { grid-template-columns: minmax(0, 1fr); } }
    .list { margin: 0; padding: 0; list-style: none; gap: 12px; }
    .note { display: flex; flex-direction: column; gap: 12px; width: 100%; padding: 16px 18px; text-align: start; }
    .note.is-active { border: 2px solid var(--color-primary); }
    .note__title { @include mx.type(base, semibold); white-space: normal; }
    .note__ago { margin-inline-start: auto; }
    .editor { display: flex; flex-direction: column; gap: 14px; padding: 24px; }
    .editor__saved { margin-inline-start: auto; }
    .editor__title { @include mx.type(2xl, bold); width: 100%; border: 0; background: transparent; color: var(--color-text); outline-offset: 4px; }
    .bar { display: flex; align-items: center; gap: 4px; padding: 8px 10px; margin-inline: -24px; padding-inline: 24px; border-block: 1px solid var(--color-border-subtle); background: var(--color-surface-muted); }
    .bar__btn { display: grid; place-items: center; width: 36px; height: 36px; border-radius: var(--radius-md); color: var(--color-text-secondary); &:hover { background: var(--color-surface-sunken); } }
    .bar__ai { margin-inline-start: auto; cursor: pointer; }
    .editor__body { @include mx.type(base); min-height: 380px; padding: 8px 0; border: 0; resize: vertical; background: transparent; color: var(--color-text-secondary); line-height: 1.7; outline: none; font-family: inherit; }
  `,
})
export class StudyNotes {
  private readonly router = inject(Router);
  protected readonly tone = TONE;
  protected readonly subjects = ['Biology', 'Physics', 'Chemistry', 'Math'];
  protected readonly notes = signal(NOTES);
  protected readonly selected = signal(1);
  protected readonly search = signal('');
  protected readonly subject = signal('');
  protected readonly saved = signal(false);
  protected readonly shown = computed(() => {
    const q = this.search().trim().toLowerCase();
    return this.notes().filter((n) => (!this.subject() || n.subject === this.subject()) && (!q || (n.title + n.body).toLowerCase().includes(q)));
  });
  protected readonly current = computed(() => this.notes().find((n) => n.id === this.selected()) ?? this.shown()[0]);
  private nextId = 10;
  protected create(): void {
    const n: Note = { id: this.nextId++, title: 'Untitled note', subject: this.subject() || 'Biology', chapter: 'Ch. 1', ago: 'Just now', body: '' };
    this.notes.update((all) => [n, ...all]);
    this.selected.set(n.id);
  }
  protected edit(id: number, key: 'title' | 'body', value: string): void {
    this.notes.update((all) => all.map((n) => (n.id === id ? { ...n, [key]: value } : n)));
    this.saved.set(true);
  }
  private area(): HTMLTextAreaElement | null { return document.querySelector('app-student-study-notes textarea'); }
  protected wrap(mark: string): void {
    const a = this.area(); const n = this.current(); if (!a || !n) return;
    const { selectionStart: s, selectionEnd: e, value } = a;
    this.edit(n.id, 'body', value.slice(0, s) + mark + value.slice(s, e) + mark + value.slice(e));
  }
  protected bullet(): void {
    const a = this.area(); const n = this.current(); if (!a || !n) return;
    const s = a.selectionStart;
    this.edit(n.id, 'body', a.value.slice(0, s) + '\n- ' + a.value.slice(s));
  }
  protected summarize(_n: Note): void { void this.router.navigateByUrl('/student/chat'); }
}
