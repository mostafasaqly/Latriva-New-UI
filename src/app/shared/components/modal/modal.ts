import { ChangeDetectionStrategy, Component, effect, ElementRef, input, model, viewChild } from '@angular/core';
import { Icon } from '../icon/icon';

let nextId = 0;

/**
 * Centered modal on the native `<dialog>` (Stitch "Create coupon", "Audit event details", …):
 * title + close button, body, and a footer slot for the buttons. Two-way bind `[(open)]`.
 *   <app-modal [(open)]="open" [heading]="…" [closeLabel]="…">
 *     …body…
 *     <ng-container modalFooter>…buttons…</ng-container>
 *   </app-modal>
 */
@Component({
  selector: 'app-modal',
  imports: [Icon],
  template: `
    <dialog #dialog class="modal" [style.--modal-width]="width()" [attr.aria-labelledby]="id" (close)="open.set(false)" (click)="onBackdrop($event)">
      <header class="modal__head">
        <h2 class="modal__title" [id]="id">{{ heading() }}</h2>
        <button type="button" class="modal__close" [attr.aria-label]="closeLabel()" (click)="open.set(false)"><app-icon name="close" [size]="20" /></button>
      </header>
      <div class="modal__body"><ng-content /></div>
      <footer class="modal__foot"><ng-content select="[modalFooter]" /></footer>
    </dialog>
  `,
  styles: `
    @use 'mixins' as mx;
    .modal { width: min(var(--modal-width, 460px), calc(100vw - 32px)); max-height: calc(100dvh - 32px); padding: 24px; border: 0; border-radius: var(--radius-lg); background: var(--color-surface); color: var(--color-text-body); box-shadow: var(--shadow-elevated); overflow: auto; &::backdrop { background: rgb(15 23 42 / 45%); } }
    .modal[open] { display: flex; flex-direction: column; gap: 20px; }
    .modal__head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .modal__title { @include mx.type(lg, bold); color: var(--color-text); }
    .modal__close { display: grid; place-items: center; padding: 6px; border: 0; border-radius: var(--radius-input); background: none; color: var(--color-text-muted); cursor: pointer; &:hover { background: var(--color-surface-muted); } }
    .modal__body { display: flex; flex-direction: column; gap: 16px; }
    .modal__foot { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 12px; &:empty { display: none; } }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Modal {
  protected readonly id = `modal-${nextId++}`;
  readonly open = model(false);
  readonly heading = input.required<string>();
  readonly closeLabel = input.required<string>();
  readonly width = input('460px');
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    effect(() => {
      const el = this.dialog().nativeElement;
      if (this.open() && !el.open) el.showModal();
      else if (!this.open() && el.open) el.close();
    });
  }

  protected onBackdrop(event: MouseEvent): void {
    const el = this.dialog().nativeElement;
    if (event.target !== el) return;
    const b = el.getBoundingClientRect();
    if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) this.open.set(false);
  }
}
