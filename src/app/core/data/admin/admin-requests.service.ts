import { computed, Injectable } from '@angular/core';
import { AdminLinkRequest, AdminRejectReason, AdminRequestStatus } from './admin.models';
import { adminRequestsSeed } from './admin.mock';
import { stored } from './stored';

/** Every check passed: the email, the student's consent and the school records. */
export function isVerified(request: AdminLinkRequest): boolean {
  return request.checks.email && request.checks.consent && request.checks.records;
}

/**
 * Link requests sent by parents and teachers, decided by an admin. TEMPORARY: mock data in
 * localStorage, separate from the teacher / parent demo data until the API joins them.
 */
@Injectable({ providedIn: 'root' })
export class AdminRequestsService {
  private readonly store = stored('linkRequests', () => adminRequestsSeed(new Date()));

  /** Newest first. */
  readonly requests = computed(() =>
    [...this.store.value()].sort((a, b) => b.at.localeCompare(a.at)),
  );

  readonly counts = computed(() => {
    const counts: Record<AdminRequestStatus, number> = { pending: 0, approved: 0, rejected: 0 };
    for (const r of this.store.value()) counts[r.status]++;
    return counts;
  });

  /** Pending requests that passed every check. */
  readonly verified = computed(() =>
    this.store.value().filter((r) => r.status === 'pending' && isVerified(r)),
  );

  approve(id: string): void {
    this.decide((r) => r.id === id, 'approved');
  }

  reject(id: string, reason: AdminRejectReason): void {
    this.decide((r) => r.id === id, 'rejected', reason);
  }

  /** Approves every verified pending request; returns how many. */
  approveVerified(): number {
    const ids = new Set(this.verified().map((r) => r.id));
    this.decide((r) => ids.has(r.id), 'approved');
    return ids.size;
  }

  private decide(
    match: (r: AdminLinkRequest) => boolean,
    status: AdminRequestStatus,
    reason?: AdminRejectReason,
  ): void {
    this.store.update((requests) =>
      requests.map((r) => {
        if (r.status !== 'pending' || !match(r)) return r;
        return reason ? { ...r, status, reason } : { ...r, status };
      }),
    );
  }
}
