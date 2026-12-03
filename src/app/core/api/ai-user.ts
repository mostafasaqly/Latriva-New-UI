import { HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable } from '@angular/core';
import { AuthService } from '@core/auth/auth.service';
import { AiApi } from './ai-api';

/**
 * The signed-in user's account on the AI service, which identifies people by phone.
 * Until sign up asks for a phone number, the app user id stands in for it.
 */
@Injectable({ providedIn: 'root' })
export class AiUser {
  private readonly api = inject(AiApi);
  private readonly auth = inject(AuthService);
  private readonly ready = new Map<string, Promise<string>>();

  /** Key of the user on the AI service, null when signed out. */
  readonly phone = computed(() => {
    const user = this.auth.user();
    return user ? (user.phone ?? user.id) : null;
  });

  /** Makes sure the account exists (created on first use) and returns its key. */
  ensure(): Promise<string> {
    const phone = this.phone();
    const name = this.auth.user()?.name ?? '';
    if (!phone) return Promise.reject(new Error('Not signed in'));
    let pending = this.ready.get(phone);
    if (!pending) {
      pending = this.api
        .user(phone)
        .catch((error: unknown) => {
          if (error instanceof HttpErrorResponse && error.status === 404) {
            return this.api.createUser(phone, name || phone);
          }
          throw error;
        })
        .then(() => phone);
      // A failure is not remembered: the next call tries again.
      pending.catch(() => this.ready.delete(phone));
      this.ready.set(phone, pending);
    }
    return pending;
  }
}
