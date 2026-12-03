import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink, RouterOutlet } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Role, ROLES } from '@core/auth/role';
import {
  AdminUser,
  PLAN_IDS,
  PLAN_TONE,
  USER_STATUS_TONE,
  USER_STATUSES,
} from '@core/data/admin/admin.models';
import { AdminUsersService } from '@core/data/admin/admin-users.service';
import { Avatar } from '@shared/components/avatar/avatar';
import { ConfirmDialog } from '@shared/components/confirm-dialog/confirm-dialog';
import { Icon } from '@shared/components/icon/icon';
import { Tabs } from '@shared/components/tabs/tabs';
import { RelativeTimePipe } from '@shared/pipes/relative-time.pipe';
import { injectPlural } from '@shared/utils/plural';
import { injectFormat, ROLE_TONE } from '../admin';
import { Select, SelectOption } from '@shared/components/select/select';

/**
 * Admin "Users": accounts by role, filtered by search, status and plan. The filters live in the
 * URL (so the overview can link to pending accounts); the details drawer is a child route.
 */
@Component({
  selector: 'app-admin-users',
  imports: [
    Select,
    SelectOption,
    RouterLink,
    RouterOutlet,
    TranslocoDirective,
    Avatar,
    ConfirmDialog,
    Icon,
    Tabs,
    RelativeTimePipe,
  ],
  providers: [provideTranslocoScope('admin')],
  templateUrl: './users.html',
  styleUrl: './users.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminUsers {
  private readonly data = inject(AdminUsersService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly query = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  protected readonly format = injectFormat();
  protected readonly plural = injectPlural();
  protected readonly roles = ROLES;
  protected readonly statuses = USER_STATUSES;
  protected readonly plans = PLAN_IDS;
  protected readonly roleTone = ROLE_TONE;
  protected readonly planTone = PLAN_TONE;
  protected readonly statusTone = USER_STATUS_TONE;
  protected readonly counts = this.data.counts;

  /* ---------- filters (URL query) ---------- */
  protected readonly role = computed<Role>(() => pick(this.query().get('role'), ROLES, 'student'));
  protected readonly search = computed(() => this.query().get('q') ?? '');
  protected readonly status = computed(() => pick(this.query().get('status'), USER_STATUSES, null));
  protected readonly plan = computed(() => pick(this.query().get('plan'), PLAN_IDS, null));

  protected readonly users = computed(() => {
    const q = this.search().trim().toLowerCase();
    return this.data
      .users()
      .filter(
        (u) =>
          u.role === this.role() &&
          (!this.status() || u.status === this.status()) &&
          (!this.plan() || u.plan === this.plan()) &&
          (!q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)),
      );
  });

  protected readonly filtered = computed(() => !!(this.search() || this.status() || this.plan()));

  protected setFilter(name: 'role' | 'q' | 'status' | 'plan', value: string): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { [name]: value || null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  protected clearFilters(): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { role: this.role() },
      replaceUrl: true,
    });
  }

  /* ---------- deactivate ---------- */
  protected readonly deactivating = signal<AdminUser | null>(null);
  protected readonly confirmOpen = signal(false);

  protected askDeactivate(user: AdminUser): void {
    this.deactivating.set(user);
    this.confirmOpen.set(true);
  }

  protected confirmDeactivate(): void {
    const user = this.deactivating();
    if (user) this.data.setStatus(user.id, 'inactive');
  }

  protected activate(user: AdminUser): void {
    this.data.setStatus(user.id, 'active');
  }
}

function pick<T extends string, F>(
  value: string | null,
  allowed: readonly T[],
  fallback: F,
): T | F {
  return allowed.includes(value as T) ? (value as T) : fallback;
}
