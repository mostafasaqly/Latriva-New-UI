import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { LinkRequestStatus } from '@core/data/link-requests.models';
import { Icon } from '@shared/components/icon/icon';
import { IconName } from '@shared/components/icon/icons';

type StepState = 'done' | 'current' | 'failed' | 'todo';

interface Step {
  readonly key: 'submitted' | 'review' | 'linked';
  readonly state: StepState;
}

const ICON: Readonly<Record<StepState, IconName | null>> = {
  done: 'check',
  current: 'clock',
  failed: 'close',
  todo: null,
};

/**
 * Submitted → Admin review → Linked, as in the Stitch request cards: green when done, amber
 * while the admin reviews, red when rejected. Each step says its state to screen readers.
 */
@Component({
  selector: 'app-request-progress',
  imports: [TranslocoDirective, Icon],
  template: `
    <ol class="steps" *transloco="let t; prefix: 'monitoring.requests.progress'" [attr.aria-label]="t('label')">
      @for (step of steps(); track step.key; let i = $index) {
        <li class="step" [class]="'is-' + step.state">
          @if (i > 0) {
            <span class="line" [class.is-done]="step.state === 'done' || step.state === 'current'" aria-hidden="true"></span>
          }
          <span class="dot" aria-hidden="true">
            @if (icon[step.state]; as name) {
              <app-icon [name]="name" [size]="14" [strokeWidth]="3" />
            }
          </span>
          <span class="name">{{ t(step.key) }}</span>
          <span class="visually-hidden">: {{ t('state.' + step.state) }}</span>
        </li>
      }
    </ol>
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      display: block;
      width: 100%;
    }

    .steps {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .step {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      text-align: center;
    }

    // Connector from the previous dot's centre to this one's.
    .line {
      position: absolute;
      top: 13px;
      inset-inline: -50% 50%;
      height: 2px;
      background: var(--color-border);

      &.is-done {
        background: var(--color-success);
      }
    }

    .dot {
      position: relative;
      z-index: 1;
      display: grid;
      place-items: center;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: var(--color-surface-sunken);
      color: var(--color-text-inverse);

      &::after {
        content: '';
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--color-text-subtle);
      }

      &:has(app-icon)::after {
        display: none;
      }
    }

    .name {
      @include mx.type(xs, medium);
      color: var(--color-text);
    }

    .is-done .dot {
      background: var(--color-success);
    }

    // Stitch colours the label of the first step and of the step in progress.
    .step:first-child .name {
      color: var(--color-success-strong);
    }

    .is-current .name {
      color: var(--color-warning-strong);
    }

    .is-current .dot {
      background: var(--color-warning);
    }

    .is-failed {
      .dot {
        background: var(--color-danger);
      }

      .name {
        color: var(--color-danger-strong);
      }
    }

    .is-todo .name {
      font-weight: var(--weight-regular);
      color: var(--color-text-muted);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RequestProgress {
  readonly status = input.required<LinkRequestStatus>();

  protected readonly icon = ICON;
  protected readonly steps = computed<Step[]>(() => {
    const status = this.status();
    return [
      { key: 'submitted', state: 'done' },
      {
        key: 'review',
        state: status === 'approved' ? 'done' : status === 'rejected' ? 'failed' : 'current',
      },
      { key: 'linked', state: status === 'approved' ? 'done' : 'todo' },
    ];
  });
}
