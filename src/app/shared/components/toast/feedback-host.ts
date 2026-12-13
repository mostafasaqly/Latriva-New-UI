import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { ConfirmDialog } from '../confirm-dialog/confirm-dialog';
import { Icon } from '../icon/icon';
import { ConfirmService } from './confirm.service';
import { ToastService } from './toast.service';

/** Rendered once in the app root: the toast stack and the shared "are you sure?" dialog. */
@Component({
  selector: 'app-feedback-host',
  imports: [ConfirmDialog, Icon, TranslocoDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'common'">
      <div class="toasts" role="status" aria-live="polite">
        @for (toast of toasts.toasts(); track toast.id) {
          <p class="toast" [class]="'toast tone-' + toast.tone">
            <app-icon [name]="toast.tone === 'danger' ? 'alert' : toast.tone === 'info' ? 'info' : 'check-circle'" [size]="18" />
            <span class="toast__text">{{ toast.message }}</span>
            <button type="button" class="toast__close" [attr.aria-label]="t('toast.close')" (click)="toasts.dismiss(toast.id)">
              <app-icon name="close" [size]="14" />
            </button>
          </p>
        }
      </div>
      @let req = confirm.request();
      <app-confirm-dialog
        [open]="!!req"
        (openChange)="!$event && confirm.request() && confirm.answer(false)"
        [heading]="req?.heading ?? ''"
        [text]="req?.text ?? ''"
        [confirmLabel]="req?.confirmLabel ?? t('confirm.confirm')"
        [cancelLabel]="t('confirm.cancel')"
        [danger]="!!req?.danger"
        (confirm)="confirm.answer(true)"
      />
    </ng-container>
  `,
  styles: `
    .toasts {
      position: fixed;
      inset-block-end: 20px;
      inset-inline: 16px;
      z-index: var(--z-toast, 1000);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      pointer-events: none;
    }
    .toast {
      display: flex;
      align-items: center;
      gap: 10px;
      width: min(420px, 100%);
      margin: 0;
      padding: 12px 14px;
      border: 1px solid var(--tone-border, var(--color-border));
      border-radius: var(--radius-lg);
      background: var(--color-surface);
      box-shadow: var(--shadow-elevated);
      color: var(--color-text);
      font-size: 14px;
      pointer-events: auto;
      animation: toast-in var(--duration-base, 200ms) var(--ease-standard, ease) both;
    }
    .toast app-icon { color: var(--tone, var(--color-primary)); }
    .toast__text { flex: 1; min-width: 0; }
    .toast__close { display: grid; place-items: center; padding: 4px; border: 0; border-radius: var(--radius-md); background: none; color: var(--color-text-muted); cursor: pointer; }
    .toast__close:hover { background: var(--color-surface-muted); }
    @keyframes toast-in { from { opacity: 0; transform: translateY(8px); } }
    @media (prefers-reduced-motion: reduce) { .toast { animation: none; } }
  `,
})
export class FeedbackHost {
  protected readonly toasts = inject(ToastService);
  protected readonly confirm = inject(ConfirmService);
}
