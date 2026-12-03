import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import {
  ADMIN_REJECT_REASONS,
  ADMIN_REQUEST_STATUSES,
  AdminLinkRequest,
  AdminRejectReason,
  AdminRequestKind,
  VERIFICATION_CHECKS,
} from '@core/data/admin/admin.models';
import { AdminRequestsService } from '@core/data/admin/admin-requests.service';
import { Avatar } from '@shared/components/avatar/avatar';
import { Button } from '@shared/components/button/button';
import { ConfirmDialog } from '@shared/components/confirm-dialog/confirm-dialog';
import { Icon } from '@shared/components/icon/icon';
import { Tabs } from '@shared/components/tabs/tabs';
import { RelativeTimePipe } from '@shared/pipes/relative-time.pipe';
import { injectPlural } from '@shared/utils/plural';
import { Select, SelectOption } from '@shared/components/select/select';

const KINDS: readonly AdminRequestKind[] = ['parent', 'teacher'];

/**
 * Admin "Link requests" (Stitch "Admin Link Requests"): parents and teachers ask to follow a
 * student; the admin checks the verification and approves or rejects (with a reason).
 */
@Component({
  selector: 'app-admin-link-requests',
  imports: [
    Select,
    SelectOption,
    FormsModule,
    TranslocoDirective,
    Avatar,
    Button,
    ConfirmDialog,
    Icon,
    Tabs,
    RelativeTimePipe,
  ],
  providers: [provideTranslocoScope('admin')],
  templateUrl: './link-requests.html',
  styleUrl: './link-requests.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminLinkRequests {
  private readonly data = inject(AdminRequestsService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly query = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  protected readonly plural = injectPlural();
  protected readonly counts = this.data.counts;
  protected readonly verified = this.data.verified;
  protected readonly checks = VERIFICATION_CHECKS;
  protected readonly kinds = KINDS;
  protected readonly reasons = ADMIN_REJECT_REASONS;

  protected readonly kpis = [
    { status: 'pending', icon: 'clock', tone: 'warning' },
    { status: 'approved', icon: 'check', tone: 'success' },
    { status: 'rejected', icon: 'close', tone: 'danger' },
  ] as const;

  protected readonly tab = computed(() => {
    const value = this.query().get('status');
    return ADMIN_REQUEST_STATUSES.find((s) => s === value) ?? 'pending';
  });
  protected readonly search = signal('');
  protected readonly kind = signal<AdminRequestKind | ''>('');

  protected readonly requests = computed(() => {
    const q = this.search().trim().toLowerCase();
    return this.data
      .requests()
      .filter(
        (r) =>
          r.status === this.tab() &&
          (!this.kind() || r.kind === this.kind()) &&
          (!q ||
            r.requester.name.toLowerCase().includes(q) ||
            r.requester.email.toLowerCase().includes(q) ||
            r.student.name.toLowerCase().includes(q)),
      );
  });

  /** Status line after a bulk approval. */
  protected readonly notice = signal<number | null>(null);

  protected setTab(status: string): void {
    this.notice.set(null);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { status: status === 'pending' ? null : status },
      replaceUrl: true,
    });
  }

  protected clearFilters(): void {
    this.search.set('');
    this.kind.set('');
  }

  protected approve(request: AdminLinkRequest): void {
    this.data.approve(request.id);
  }

  protected approveVerified(): void {
    this.notice.set(this.data.approveVerified());
  }

  /* ---------- reject ---------- */
  protected readonly rejecting = signal<AdminLinkRequest | null>(null);
  protected readonly rejectOpen = signal(false);
  protected readonly reason = signal<AdminRejectReason>('noConsent');

  protected askReject(request: AdminLinkRequest): void {
    this.rejecting.set(request);
    // Suggest the reason that matches the failed check.
    this.reason.set(
      !request.checks.consent ? 'noConsent' : !request.checks.records ? 'notEnrolled' : 'other',
    );
    this.rejectOpen.set(true);
  }

  protected confirmReject(): void {
    const request = this.rejecting();
    if (request) this.data.reject(request.id, this.reason());
  }
}
