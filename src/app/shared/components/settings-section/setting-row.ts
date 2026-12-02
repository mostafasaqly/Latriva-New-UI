import { ChangeDetectionStrategy, Component, input } from '@angular/core';

let nextId = 0;

/**
 * A settings line: title and hint on the start side, its control (switch, select…) on the end
 * side. Rows stack with a divider. Pass `rowId` to the control's `describedBy` if needed:
 * the hint has the id `<rowId>-hint`.
 */
@Component({
  selector: 'app-setting-row',
  template: `
    <div class="text">
      <p class="title">{{ heading() }}</p>
      @if (hint()) {
        <p class="hint" [id]="rowId + '-hint'">{{ hint() }}</p>
      }
    </div>
    <ng-content />
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding-block: 18px;

      & + & {
        border-top: 1px solid var(--color-border-subtle);
      }

      &:last-child {
        padding-bottom: 0;
      }
    }

    .text {
      min-width: 0;
    }

    .title {
      @include mx.type(sm, semibold);
      color: var(--color-text);
    }

    .hint {
      @include mx.type(xs);
      margin-top: 2px;
      color: var(--color-text-muted);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingRow {
  readonly heading = input.required<string>();
  readonly hint = input<string>();

  readonly rowId = `setting-row-${nextId++}`;
}
