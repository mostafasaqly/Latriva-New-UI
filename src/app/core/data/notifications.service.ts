import { Injectable, signal } from '@angular/core';

/** Unread notifications of the signed-in user. TEMPORARY: fixed mock count until the API exists. */
@Injectable({ providedIn: 'root' })
export class NotificationsService {
  readonly unread = signal(3).asReadonly();
}
