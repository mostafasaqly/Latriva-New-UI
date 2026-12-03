import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import { Icon } from '../icon/icon';

let nextId = 0;

/**
 * Side panel on the native `<dialog>` (Stitch "… Drawer" screens): opens as a modal on the
 * inline-end side, so focus trapping, Escape and the top layer come from the browser.
 * It opens as soon as it is rendered; `closed` fires on the close button, Escape or a click on
 * the backdrop, and the host removes it (usually by leaving the drawer's route).
 *   <app-drawer [heading]="…" [closeLabel]="…" (closed)="close()">
 *     …body…
 *     <div drawerFooter>…buttons…</div>
 *   </app-drawer>
 */
@Component({
  selector: 'app-drawer',
  imports: [Icon],
  template: `
    <dialog
      #dialog
      class="drawer"
      [attr.aria-labelledby]="id"
      (cancel)="dismiss($event)"
      (click)="onBackdrop($event)"
    >
      <header class="drawer__head">
        <h2 class="drawer__title" [id]="id">{{ heading() }}</h2>
        <button type="button" class="drawer__close" (click)="closed.emit()">
          <app-icon name="close" [size]="16" />
          <span class="visually-hidden">{{ closeLabel() }}</span>
        </button>
      </header>
      <div class="drawer__body">
        <ng-content />
      </div>
      <footer class="drawer__foot">
        <ng-content select="[drawerFooter]" />
      </footer>
    </dialog>
  `,
  styles: `
    @use 'mixins' as mx;

    .drawer {
      position: fixed;
      inset: 0 0 0 auto;
      display: flex;
      flex-direction: column;
      width: min(500px, 100vw);
      max-width: 100vw;
      height: 100dvh;
      max-height: 100dvh;
      margin: 0;
      padding: 0;
      border: 0;
      background: var(--color-surface);
      color: var(--color-text-body);
      box-shadow: var(--shadow-elevated);
      animation: slide-in var(--duration-base) var(--ease-standard);

      &::backdrop {
        background: rgb(15 23 42 / 45%);
        backdrop-filter: blur(2px);
      }

      &:not([open]) {
        display: none;
      }
    }

    :host-context([dir='rtl']) .drawer {
      inset: 0 auto 0 0;
      animation-name: slide-in-rtl;
    }

    @keyframes slide-in {
      from {
        transform: translateX(24px);
        opacity: 0;
      }
    }

    @keyframes slide-in-rtl {
      from {
        transform: translateX(-24px);
        opacity: 0;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .drawer {
        animation: none;
      }
    }

    .drawer__head {
      display: flex;
      flex: none;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 20px 24px;
      border-bottom: 1px solid var(--color-border-subtle);
    }

    .drawer__title {
      @include mx.type(lg, bold);
      color: var(--color-text);
    }

    .drawer__close {
      display: grid;
      flex: none;
      place-items: center;
      width: 32px;
      height: 32px;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-input);
      color: var(--color-text-muted);

      &:hover {
        background: var(--color-surface-muted);
        color: var(--color-text);
      }
    }

    .drawer__body {
      flex: 1;
      overflow-y: auto;
      padding: 24px;
    }

    .drawer__foot {
      flex: none;
      padding: 16px 24px;
      border-top: 1px solid var(--color-border-subtle);

      &:empty {
        display: none;
      }
    }

    @media (width < 480px) {
      .drawer__head,
      .drawer__body,
      .drawer__foot {
        padding-inline: 16px;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Drawer {
  protected readonly id = `drawer-${nextId++}`;
  readonly heading = input.required<string>();
  readonly closeLabel = input.required<string>();
  readonly closed = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterNextRender(() => {
      const el = this.dialog().nativeElement;
      if (!el.open) el.showModal();
    });
  }

  /** Escape: let the host decide (it removes the drawer), so the dialog never closes alone. */
  protected dismiss(event: Event): void {
    event.preventDefault();
    this.closed.emit();
  }

  /** A click on the backdrop (the dialog element itself, outside its box) closes it. */
  protected onBackdrop(event: MouseEvent): void {
    const el = this.dialog().nativeElement;
    if (event.target !== el) return;
    const box = el.getBoundingClientRect();
    const inside =
      event.clientX >= box.left &&
      event.clientX <= box.right &&
      event.clientY >= box.top &&
      event.clientY <= box.bottom;
    if (!inside) this.closed.emit();
  }
}
