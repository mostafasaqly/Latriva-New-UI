import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FlowNode } from '@core/data/review.models';
import { Icon } from '@shared/components/icon/icon';

/** Vertical chain of boxes joined by arrows (Flowchart Summary). */
@Component({
  selector: 'app-review-flow',
  imports: [Icon],
  template: `
    <ol class="flow">
      @for (node of nodes(); track $index; let last = $last) {
        <li class="node" [class]="'node--' + node.kind" dir="auto">{{ node.label }}</li>
        @if (!last) {
          <li class="arrow" aria-hidden="true"><app-icon name="arrow-down" [size]="14" /></li>
        }
      }
    </ol>
  `,
  styles: `
    @use 'mixins' as mx;

    .flow {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      max-width: 448px;
      margin: 0 auto;
      padding: 12px 0;
      list-style: none;
    }

    .node {
      @include mx.type(xs, semibold);
      width: 100%;
      padding: 10px 16px;
      border: 1px solid var(--color-primary-accent);
      border-radius: var(--radius-md);
      background: var(--color-surface);
      box-shadow: var(--shadow-xs);
      text-align: center;
      color: var(--color-text-strong);
      print-color-adjust: exact;

      &--input {
        border-color: var(--tint-indigo-border);
        background: var(--color-primary-wash);
      }

      &--product {
        border-color: var(--color-highlight-border-strong);
        background: color-mix(in srgb, var(--color-highlight-soft) 70%, transparent);
      }

      &--result {
        border-color: var(--color-success-border);
        background: var(--color-success-soft);
      }
    }

    .arrow {
      display: flex;
      color: var(--color-primary-accent);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReviewFlow {
  readonly nodes = input.required<readonly FlowNode[]>();
}
