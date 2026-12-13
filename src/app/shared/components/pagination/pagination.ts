import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { Icon } from '../icon/icon';

/** Page switcher under a long list: `<app-pagination [total]="items.length" [(page)]="page" />` (page starts at 1). */
@Component({
  selector: 'app-pagination',
  imports: [Icon, TranslocoDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (pages() > 1) {
      <nav class="pager" *transloco="let t; prefix: 'common.pagination'" [attr.aria-label]="t('label')">
        <p class="pager__info">{{ t('showing', { from: from(), to: to(), total: total() }) }}</p>
        <div class="pager__controls">
          <button type="button" class="pager__btn" [attr.aria-label]="t('prev')" [disabled]="page() === 1" (click)="go(page() - 1)">
            <app-icon name="chevron-left" [size]="16" class="flip-rtl" />
          </button>
          @for (n of numbers(); track $index) {
            @if (n === 0) {
              <span class="pager__gap" aria-hidden="true">…</span>
            } @else {
              <button type="button" class="pager__btn" [class.is-active]="n === page()" [attr.aria-current]="n === page() ? 'page' : null" [attr.aria-label]="t('page', { n })" (click)="go(n)">{{ n }}</button>
            }
          }
          <button type="button" class="pager__btn" [attr.aria-label]="t('next')" [disabled]="page() === pages()" (click)="go(page() + 1)">
            <app-icon name="chevron-right" [size]="16" class="flip-rtl" />
          </button>
        </div>
      </nav>
    }
  `,
  styles: `
    .pager { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 4px; }
    .pager__info { margin: 0; font-size: 13px; color: var(--color-text-muted); }
    .pager__controls { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; }
    .pager__btn { display: grid; place-items: center; min-width: 36px; height: 36px; padding: 0 8px; border: 1px solid transparent; border-radius: var(--radius-md); background: none; color: var(--color-text-secondary); font: inherit; font-size: 14px; cursor: pointer; }
    .pager__btn:hover:not(:disabled) { background: var(--color-surface-muted); color: var(--color-text); }
    .pager__btn:disabled { opacity: 0.4; cursor: default; }
    .pager__btn.is-active { border-color: var(--color-primary); background: var(--color-primary-soft); color: var(--color-primary); font-weight: 600; }
    .pager__gap { padding: 0 4px; color: var(--color-text-muted); }
  `,
})
export class Pagination {
  readonly total = input.required<number>();
  readonly pageSize = input(10);
  readonly page = model(1);

  protected readonly pages = computed(() => Math.max(1, Math.ceil(this.total() / this.pageSize())));
  protected readonly from = computed(() => (this.total() ? (this.page() - 1) * this.pageSize() + 1 : 0));
  protected readonly to = computed(() => Math.min(this.total(), this.page() * this.pageSize()));
  /** Page numbers with 0 standing for "…" (first, last, and the neighbours of the current page). */
  protected readonly numbers = computed(() => {
    const last = this.pages();
    const keep = new Set([1, last, this.page() - 1, this.page(), this.page() + 1].filter((n) => n >= 1 && n <= last));
    const out: number[] = [];
    let prev = 0;
    for (const n of [...keep].sort((a, b) => a - b)) {
      if (n - prev > 1) out.push(0);
      out.push(n);
      prev = n;
    }
    return out;
  });

  protected go(n: number): void {
    this.page.set(Math.min(this.pages(), Math.max(1, n)));
  }
}
