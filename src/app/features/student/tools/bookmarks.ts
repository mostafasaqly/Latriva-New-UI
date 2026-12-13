import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Icon } from '@shared/components/icon/icon';
import { IconName } from '@shared/components/icon/icons';
import { Select, SelectOption } from '@shared/components/select/select';

type Kind = 'answer' | 'quiz' | 'definition';
interface Saved { id: number; kind: Kind; book: string; page: number; title: string; text: string; date: string }
const KIND: Record<Kind, { icon: IconName; tone: string }> = {
  answer: { icon: 'sparkle', tone: 'primary' },
  quiz: { icon: 'play', tone: 'warning' },
  definition: { icon: 'book-open', tone: 'success' },
};
const ITEMS: Saved[] = [
  { id: 1, kind: 'answer', book: 'Biology Grade 10', page: 82, title: 'How does mitosis differ from meiosis in terms of daughter cells?', text: 'Mitosis produces two genetically identical diploid daughter cells for growth and tissue repair, whereas meiosis undergoes two rounds of division to produce four genetically unique haploid…', date: 'Oct 24, 2024' },
  { id: 2, kind: 'quiz', book: 'Chemistry Grade 10', page: 45, title: 'Which type of chemical bond involves the unequal sharing of electrons?', text: 'Correct Answer: Polar covalent bond. Occurs when two atoms have different electronegativities, causing electrons to spend more time near the more electronegative atom.', date: 'Oct 22, 2024' },
  { id: 3, kind: 'definition', book: 'Physics Grade 10', page: 114, title: "Newton's Second Law of Motion", text: 'The acceleration of an object is directly proportional to the net force acting on it and inversely proportional to its mass (F = m × a). Measured in Newtons (N).', date: 'Oct 20, 2024' },
  { id: 4, kind: 'answer', book: 'Mathematics Grade 10', page: 138, title: 'When should I use the discriminant in quadratic equations?', text: 'Use Δ = b² - 4ac to determine the number of real roots before solving. If Δ > 0, there are two real solutions; if Δ = 0, one real solution; if Δ < 0, no real solutions.', date: 'Oct 18, 2024' },
  { id: 5, kind: 'definition', book: 'Biology Grade 10', page: 64, title: 'Osmosis', text: 'The net passive movement of water molecules across a selectively permeable membrane from a region of higher water potential to a region of lower water potential.', date: 'Oct 15, 2024' },
  { id: 6, kind: 'quiz', book: 'Physics Grade 10', page: 97, title: "What happens to kinetic energy if an object's velocity doubles?", text: 'Correct Answer: It quadruples. Since KE = ½mv², kinetic energy is proportional to the square of velocity, so doubling v increases KE by a factor of 2² = 4.', date: 'Oct 12, 2024' },
];

/** Stitch: "Bookmarks & Saved Answers": saved AI answers, quiz questions and definitions. */
@Component({
  selector: 'app-student-bookmarks',
  imports: [Icon, Select, SelectOption, TranslocoDirective],
  providers: [provideTranslocoScope('student')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'student.bookmarks'">
      <header class="cp-head">
        <div>
          <h1 class="page-intro__title">{{ t('title') }}</h1>
          <p class="page-intro__text">{{ t('subtitle') }}</p>
        </div>
        <span class="chip"><app-icon name="bookmark" [size]="16" />{{ t('count', { count: items().length }) }}</span>
      </header>

      <div class="card filters">
        <div class="filters__field filters__field--wide">
          <div class="search-field"><app-icon name="search" [size]="16" /><input class="input" type="search" [attr.aria-label]="t('search')" [placeholder]="t('searchPlaceholder')" [value]="search()" (input)="search.set($any($event.target).value)" /></div>
        </div>
        <div class="cp-pills" role="group" [attr.aria-label]="t('filter')">
          @for (f of filters; track f) { <button type="button" class="cp-pill" [class.is-active]="kind() === f" [attr.aria-pressed]="kind() === f" (click)="kind.set(f)">{{ t('filters.' + f) }}</button> }
        </div>
        <div class="filters__field"><app-select [label]="t('book')" [value]="book()" (valueChange)="book.set($event)"><app-option value="">{{ t('allBooks') }}</app-option>@for (b of books; track b) { <app-option [value]="b">{{ b }}</app-option> }</app-select></div>
      </div>

      <ul class="cp-grid" style="--cp-cols: 2; margin: 0; padding: 0; list-style: none">
        @for (s of shown(); track s.id) {
          <li class="card cp-card item">
            <div class="cp-row">
              <span class="chip" [class]="'tone-' + meta[s.kind].tone"><app-icon [name]="meta[s.kind].icon" [size]="14" />{{ t('kinds.' + s.kind) }}</span>
              <span class="cp-meta item__src">{{ s.book }} · {{ t('page', { page: s.page }) }}</span>
            </div>
            <h2 class="cp-title item__title">{{ s.title }}</h2>
            <p class="cp-muted item__text">{{ s.text }}</p>
            <div class="item__foot">
              <span class="cp-meta">{{ t('saved', { date: s.date }) }}</span>
              <span class="cp-row">
                <button type="button" class="link item__chat" (click)="openChat()"><app-icon name="chat" [size]="16" />{{ t('openChat') }}</button>
                <button type="button" class="row-action" [attr.aria-label]="t('copy')" (click)="copy(s)"><app-icon [name]="copied() === s.id ? 'check' : 'copy'" [size]="16" /></button>
                <button type="button" class="row-action row-action--primary" [attr.aria-label]="t('remove')" (click)="remove(s.id)"><app-icon name="bookmark" [size]="16" /></button>
              </span>
            </div>
          </li>
        } @empty {
          <li class="card cp-empty">{{ t('empty') }}</li>
        }
      </ul>
    </ng-container>
  `,
  styles: `
    @use 'mixins' as mx;
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .filters { align-items: center; }
    .item { justify-content: space-between; }
    .item__src { margin-inline-start: auto; }
    .item__title { @include mx.type(lg, bold); }
    .item__text { display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
    .item__foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 14px; border-top: 1px solid var(--color-border-subtle); }
    .item__chat { display: inline-flex; align-items: center; gap: 6px; }
  `,
})
export class Bookmarks {
  private readonly router = inject(Router);
  protected readonly meta = KIND;
  protected readonly filters = ['all', 'answer', 'quiz', 'definition'] as const;
  protected readonly books = [...new Set(ITEMS.map((s) => s.book))];
  protected readonly items = signal(ITEMS);
  protected readonly kind = signal<(typeof this.filters)[number]>('all');
  protected readonly search = signal('');
  protected readonly book = signal('');
  protected readonly copied = signal(0);
  protected readonly shown = computed(() => {
    const q = this.search().trim().toLowerCase();
    return this.items().filter((s) => (this.kind() === 'all' || s.kind === this.kind()) && (!this.book() || s.book === this.book()) && (!q || (s.title + s.text).toLowerCase().includes(q)));
  });
  protected remove(id: number): void {
    this.items.update((all) => all.filter((s) => s.id !== id));
  }
  protected openChat(): void {
    void this.router.navigateByUrl('/student/chat');
  }
  protected copy(s: Saved): void {
    void navigator.clipboard?.writeText(`${s.title}\n${s.text}`);
    this.copied.set(s.id);
    setTimeout(() => this.copied.set(0), 2000);
  }
}
