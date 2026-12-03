import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { ROLES } from '@core/auth/role';
import {
  PLAN_IDS,
  USER_STATUS_TONE,
  USER_STATUSES,
  UserDraft,
} from '@core/data/admin/admin.models';
import { AdminUsersService } from '@core/data/admin/admin-users.service';
import { Avatar } from '@shared/components/avatar/avatar';
import { Button } from '@shared/components/button/button';
import { ConfirmDialog } from '@shared/components/confirm-dialog/confirm-dialog';
import { Drawer } from '@shared/components/drawer/drawer';
import { RelativeTimePipe } from '@shared/pipes/relative-time.pipe';
import { injectFormat, ROLE_TONE } from '../admin';
import { Select, SelectOption } from '@shared/components/select/select';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Stitch "Admin User Details Drawer", plus its edit form and the "Add user" form (no Stitch
 * screen for those two: same fields as the details). Routes: `users/:id`, `users/:id/edit`,
 * `users/new`; `mode` comes from the route data.
 */
@Component({
  selector: 'app-user-drawer',
  imports: [
    Select,
    SelectOption,
    ReactiveFormsModule,
    TranslocoDirective,
    Avatar,
    Button,
    ConfirmDialog,
    Drawer,
    RelativeTimePipe,
  ],
  providers: [provideTranslocoScope('admin')],
  templateUrl: './user-drawer.html',
  styleUrl: './user-drawer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserDrawer {
  private readonly data = inject(AdminUsersService);
  private readonly router = inject(Router);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  private readonly route = inject(ActivatedRoute);
  protected readonly id = toSignal(this.route.paramMap.pipe(map((p) => p.get('id') ?? undefined)));
  protected readonly mode = toSignal(
    this.route.data.pipe(map((d) => (d['mode'] ?? 'view') as 'view' | 'edit' | 'new')),
    { initialValue: 'view' },
  );

  protected readonly format = injectFormat();
  protected readonly roles = ROLES;
  protected readonly plans = PLAN_IDS;
  protected readonly statuses = USER_STATUSES;
  protected readonly roleTone = ROLE_TONE;
  protected readonly statusTone = USER_STATUS_TONE;

  protected readonly user = computed(() => {
    const id = this.id();
    return id ? this.data.user(id) : undefined;
  });

  protected readonly editing = computed(() => this.mode() !== 'view');

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(80)]],
    email: ['', [Validators.required, Validators.pattern(EMAIL)]],
    phone: [''],
    role: ['student' as UserDraft['role']],
    plan: ['free' as UserDraft['plan']],
    status: ['active' as UserDraft['status']],
  });

  protected readonly emailTaken = signal(false);
  protected readonly deactivateOpen = signal(false);

  constructor() {
    // Fill the form whenever the drawer switches to editing another user.
    effect(() => {
      const user = this.user();
      if (this.mode() === 'edit' && user) {
        const { name, email, phone, role, plan, status } = user;
        this.form.reset({ name, email, phone, role, plan, status });
      } else if (this.mode() === 'new') {
        this.form.reset();
      }
      this.emailTaken.set(false);
    });
  }

  protected close(): void {
    void this.router.navigate(['/admin/users'], { queryParamsHandling: 'preserve' });
  }

  protected edit(): void {
    void this.router.navigate(['/admin/users', this.id(), 'edit'], {
      queryParamsHandling: 'preserve',
      replaceUrl: true,
    });
  }

  protected cancelEdit(): void {
    if (this.mode() === 'edit') {
      void this.router.navigate(['/admin/users', this.id()], {
        queryParamsHandling: 'preserve',
        replaceUrl: true,
      });
    } else {
      this.close();
    }
  }

  protected error(name: 'name' | 'email'): string | null {
    const control = this.form.controls[name];
    if (name === 'email' && this.emailTaken()) return 'taken';
    if (!control.touched || control.valid) return null;
    return control.hasError('required') ? 'required' : 'invalid';
  }

  protected save(): void {
    const draft = this.form.getRawValue();
    this.emailTaken.set(this.data.emailTaken(draft.email, this.id()));
    if (this.form.invalid || this.emailTaken()) {
      this.form.markAllAsTouched();
      this.host.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    const id =
      this.mode() === 'new'
        ? this.data.add(draft)
        : (this.data.update(this.id()!, draft), this.id()!);
    // Show the saved account; its tab follows its role.
    void this.router.navigate(['/admin/users', id], {
      queryParams: { role: draft.role },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  protected setStatus(status: UserDraft['status']): void {
    const id = this.id();
    if (id) this.data.setStatus(id, status);
  }
}
