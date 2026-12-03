import { computed, inject, Injectable, linkedSignal } from '@angular/core';
import { AuthService } from '@core/auth/auth.service';
import { LinkRequest, NewLinkRequest } from './link-requests.models';
import { linkRequestsMock } from './mock/link-requests.mock';

const STORAGE_PREFIX = 'latriva.linkRequests.';

/** Student email, or a student ID like "ST-10234". */
export const CONTACT_PATTERN = /^(?:[^\s@]+@[^\s@]+\.[^\s@]+|ST-\d{4,})$/i;

export type SendResult = 'sent' | 'duplicate';

/**
 * Link requests of the signed-in teacher or parent. TEMPORARY: mock data kept in localStorage
 * until the API exists (an admin decides on the requests; here they stay pending).
 */
@Injectable({ providedIn: 'root' })
export class LinkRequestsService {
  private readonly role = inject(AuthService).role;
  /** Reloaded whenever the signed-in role changes (e.g. switching dev accounts). */
  private readonly _requests = linkedSignal<LinkRequest[]>(() => load(this.role()));

  /** Newest first. */
  readonly requests = computed(() =>
    [...this._requests()].sort((a, b) => b.at.localeCompare(a.at)),
  );

  /** Adds a pending request; refuses a second open request for the same student. */
  send(request: NewLinkRequest, now = new Date()): SendResult {
    const contact = request.contact.trim();
    const open = this._requests().some(
      (r) => r.status === 'pending' && r.contact.toLowerCase() === contact.toLowerCase(),
    );
    if (open) return 'duplicate';
    const message = request.message?.trim();
    this.save([
      {
        id: `lr-${now.getTime()}`,
        name: request.name.trim(),
        contact,
        target: request.target,
        ...(message ? { message } : {}),
        at: now.toISOString(),
        status: 'pending',
      },
      ...this._requests(),
    ]);
    return 'sent';
  }

  /** Withdraws a request that is still waiting for the admin. */
  cancel(id: string): void {
    this.save(this._requests().filter((r) => !(r.id === id && r.status === 'pending')));
  }

  private save(requests: LinkRequest[]): void {
    this._requests.set(requests);
    const role = this.role();
    try {
      if (role) localStorage.setItem(STORAGE_PREFIX + role, JSON.stringify(requests));
    } catch {
      // Storage unavailable: the change lasts for this visit.
    }
  }
}

function load(role: string | null): LinkRequest[] {
  if (role !== 'teacher' && role !== 'parent') return [];
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + role);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (Array.isArray(parsed)) return parsed as LinkRequest[];
  } catch {
    // Corrupted storage: start again from the demo data.
  }
  return linkRequestsMock(role);
}
