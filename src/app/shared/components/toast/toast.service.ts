import { inject, Injectable, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

export type ToastTone = 'success' | 'danger' | 'info';
export interface Toast {
  readonly id: number;
  readonly message: string;
  readonly tone: ToastTone;
}

const LIFETIME_MS = 4000;
let nextId = 0;

/** Short messages after an action ("Saved"). `message` must already be translated. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly transloco = inject(TranslocoService);
  private readonly _toasts = signal<readonly Toast[]>([]);
  readonly toasts = this._toasts.asReadonly();

  show(message: string, tone: ToastTone = 'success'): void {
    const toast: Toast = { id: ++nextId, message, tone };
    this._toasts.update((all) => [...all.slice(-2), toast]);
    setTimeout(() => this.dismiss(toast.id), LIFETIME_MS);
  }

  /** "Changes saved." in the current language. */
  saved(): void {
    this.show(this.transloco.translate('common.saved'));
  }

  deleted(): void {
    this.show(this.transloco.translate('common.deleted'), 'info');
  }

  dismiss(id: number): void {
    this._toasts.update((all) => all.filter((t) => t.id !== id));
  }
}
