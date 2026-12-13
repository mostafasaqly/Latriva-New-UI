import { Injectable, signal } from '@angular/core';

export interface ConfirmRequest {
  readonly heading: string;
  readonly text: string;
  readonly confirmLabel?: string;
  readonly danger?: boolean;
}

/** Ask before something that can't be undone: `if (await confirm.ask({ heading, text, danger: true })) …`. */
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  private resolve: ((ok: boolean) => void) | null = null;
  readonly request = signal<ConfirmRequest | null>(null);

  ask(request: ConfirmRequest): Promise<boolean> {
    this.resolve?.(false);
    this.request.set(request);
    return new Promise((resolve) => (this.resolve = resolve));
  }

  answer(ok: boolean): void {
    this.request.set(null);
    this.resolve?.(ok);
    this.resolve = null;
  }
}
