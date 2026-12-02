import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  DOCUMENT,
  effect,
  inject,
  Injector,
  input,
  signal,
  untracked,
} from '@angular/core';

export interface TocItem {
  readonly id: string;
  readonly label: string;
}

/**
 * "In this review" outline. Links scroll to their section; the section being read is
 * highlighted (an IntersectionObserver watches the sections by id).
 */
@Component({
  selector: 'app-review-toc',
  template: `
    <h2 class="title" [id]="headingId">{{ heading() }}</h2>
    <ol class="list" [attr.aria-labelledby]="headingId">
      @for (item of items(); track item.id; let i = $index) {
        <li>
          <a
            class="link"
            [href]="'#' + item.id"
            [class.is-active]="active() === item.id"
            [attr.aria-current]="active() === item.id ? 'location' : null"
            (click)="go($event, item.id)"
          >
            <span class="num">{{ i + 1 }}</span>
            {{ item.label }}
          </a>
        </li>
      }
    </ol>
  `,
  styleUrl: './review-toc.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'card', role: 'navigation', '[attr.aria-labelledby]': 'headingId' },
})
export class ReviewToc {
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);

  readonly heading = input.required<string>();
  readonly items = input.required<readonly TocItem[]>();

  protected readonly headingId = 'review-toc-title';
  protected readonly active = signal('');
  private observer?: IntersectionObserver;
  /** Ignore the observer while a click-scroll is running. */
  private lockedUntil = 0;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.observer?.disconnect());

    // Re-watch whenever the list of sections changes (sections may come and go).
    effect(() => {
      const ids = this.items().map((item) => item.id);
      untracked(() => {
        if (!ids.includes(this.active())) this.active.set(ids[0] ?? '');
      });
      afterNextRender(() => this.watch(ids), { injector: this.injector });
    });
  }

  protected go(event: Event, id: string): void {
    const target = this.document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    this.active.set(id);
    this.lockedUntil = Date.now() + 800;
    const reduce = this.document.defaultView?.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    target.focus({ preventScroll: true });
  }

  private watch(ids: readonly string[]): void {
    this.observer?.disconnect();
    if (typeof IntersectionObserver === 'undefined') return;

    const visible = new Set<string>();
    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        if (Date.now() < this.lockedUntil) return;
        const first = ids.find((id) => visible.has(id));
        if (first) this.active.set(first);
      },
      // A band near the top of the screen, below the sticky top bar.
      { rootMargin: '-100px 0px -55% 0px' },
    );
    for (const id of ids) {
      const el = this.document.getElementById(id);
      if (el) this.observer.observe(el);
    }
  }
}
