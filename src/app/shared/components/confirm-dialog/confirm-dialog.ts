import {
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { Button } from '../button/button';

let nextId = 0;

/**
 * Modal "are you sure?" box on the native `<dialog>` (focus trap, Escape and the top layer
 * come from the browser). Two-way bind `[(open)]`; `confirm` fires when the main button is
 * pressed. Texts are passed in already translated.
 */
@Component({
  selector: 'app-confirm-dialog',
  imports: [Button],
  template: `
    <dialog
      #dialog
      class="dialog"
      [attr.aria-labelledby]="id + '-title'"
      [attr.aria-describedby]="id + '-text'"
      (close)="open.set(false)"
      (click)="onBackdrop($event)"
    >
      <h2 class="dialog__title" [id]="id + '-title'">{{ heading() }}</h2>
      <p class="dialog__text" [id]="id + '-text'">{{ text() }}</p>
      <!-- Optional extra fields, e.g. a reason picker. -->
      <ng-content />
      <div class="dialog__actions">
        <button appButton variant="outline" type="button" (click)="open.set(false)">
          {{ cancelLabel() }}
        </button>
        <button
          appButton
          type="button"
          [variant]="danger() ? 'danger' : 'primary'"
          (click)="accept()"
        >
          {{ confirmLabel() }}
        </button>
      </div>
    </dialog>
  `,
  styles: `
    @use 'mixins' as mx;

    .dialog {
      width: min(420px, calc(100vw - 32px));
      padding: 24px;
      border: 0;
      border-radius: var(--radius-lg);
      background: var(--color-surface);
      color: var(--color-text-body);
      box-shadow: var(--shadow-elevated);

      &::backdrop {
        background: rgb(15 23 42 / 45%);
      }
    }

    .dialog__title {
      @include mx.type(lg, bold);
      color: var(--color-text);
    }

    .dialog__text {
      @include mx.type(sm);
      margin-top: 8px;
      color: var(--color-text-muted);
    }

    .dialog__actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 24px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmDialog {
  protected readonly id = `confirm-${nextId++}`;
  readonly open = model(false);
  readonly heading = input.required<string>();
  readonly text = input('');
  readonly confirmLabel = input.required<string>();
  readonly cancelLabel = input.required<string>();
  /** Red main button, for destructive actions. */
  readonly danger = input(false);
  readonly confirm = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    effect(() => {
      const el = this.dialog().nativeElement;
      if (this.open() && !el.open) el.showModal();
      else if (!this.open() && el.open) el.close();
    });
  }

  protected accept(): void {
    this.open.set(false);
    this.confirm.emit();
  }

  /** A click on the backdrop (the dialog element itself, outside its content) closes it. */
  protected onBackdrop(event: MouseEvent): void {
    const el = this.dialog().nativeElement;
    if (event.target !== el) return;
    const box = el.getBoundingClientRect();
    const inside =
      event.clientX >= box.left &&
      event.clientX <= box.right &&
      event.clientY >= box.top &&
      event.clientY <= box.bottom;
    if (!inside) this.open.set(false);
  }
}
