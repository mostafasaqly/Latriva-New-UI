import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  inject,
  Injector,
  signal,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { ROLE_HOME } from '@core/auth/role';
import { LinkRequest, LinkRequestStatus, RELATIONSHIPS } from '@core/data/link-requests.models';
import { CONTACT_PATTERN, LinkRequestsService } from '@core/data/link-requests.service';
import { TEACHER_CLASSES } from '@core/data/mock/link-requests.mock';
import { Avatar } from '@shared/components/avatar/avatar';
import { Button } from '@shared/components/button/button';
import { ConfirmDialog } from '@shared/components/confirm-dialog/confirm-dialog';
import { Icon } from '@shared/components/icon/icon';
import { RelativeTimePipe } from '@shared/pipes/relative-time.pipe';
import { injectPlural } from '@shared/utils/plural';
import { Tone } from '@shared/utils/tone';
import { injectMonitorRole, STUDENTS_PATH } from '../monitoring';
import { RequestProgress } from './request-progress';
import { Select, SelectOption } from '@shared/components/select/select';

const STATUS_TONE: Readonly<Record<LinkRequestStatus, Tone>> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
};

type Field = 'name' | 'contact';

/**
 * Teacher / parent link requests (Stitch: "Teacher Link Requests", "Parent Link Requests"):
 * a form to ask an admin to link a student, then every request with its progress.
 */
@Component({
  selector: 'app-link-requests',
  imports: [
    Select,
    SelectOption,
    ReactiveFormsModule,
    RouterLink,
    TranslocoDirective,
    Avatar,
    Button,
    ConfirmDialog,
    Icon,
    RelativeTimePipe,
    RequestProgress,
  ],
  // Texts in public/i18n/monitoring/<lang>.json.
  providers: [provideTranslocoScope('monitoring')],
  templateUrl: './link-requests.html',
  styleUrl: './link-requests.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LinkRequests {
  private readonly store = inject(LinkRequestsService);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);

  protected readonly role = injectMonitorRole();
  protected readonly studentsLink = `${ROLE_HOME[this.role]}/${STUDENTS_PATH[this.role]}`;
  protected readonly plural = injectPlural();
  protected readonly statusTone = STATUS_TONE;
  protected readonly requests = this.store.requests;

  /** Teacher: a class; parent: their relationship to the child. */
  protected readonly targets: readonly string[] =
    this.role === 'teacher' ? TEACHER_CLASSES : RELATIONSHIPS;

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', Validators.required],
    contact: ['', [Validators.required, Validators.pattern(CONTACT_PATTERN)]],
    target: [this.targets[0]],
    message: ['', Validators.maxLength(500)],
  });

  /** Outcome of the last send, shown under the button. */
  protected readonly result = signal<'sent' | 'duplicate' | null>(null);
  /** Request waiting for the "Cancel request?" confirmation. */
  protected readonly cancelling = signal<LinkRequest | null>(null);
  protected readonly cancelOpen = signal(false);

  constructor() {
    this.form.valueChanges.subscribe(() => this.result.set(null));
  }

  /** Class names are data; relationships are translated. */
  protected targetLabel(target: string, t: (key: string) => string): string {
    return this.role === 'parent' ? t('requests.relationships.' + target) : target;
  }

  protected error(name: Field): 'required' | 'pattern' | null {
    const control = this.form.controls[name];
    if (!control.touched) return null;
    return control.hasError('required')
      ? 'required'
      : control.hasError('pattern')
        ? 'pattern'
        : null;
  }

  protected send(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.focus(this.form.controls.name.invalid ? 'request-name' : 'request-contact');
      return;
    }
    const outcome = this.store.send(this.form.getRawValue());
    if (outcome === 'sent') {
      this.form.reset({ target: this.targets[0] });
    }
    this.result.set(outcome);
  }

  /** "Request again": the rejected request fills the form, ready to fix and send. */
  protected retry(request: LinkRequest): void {
    this.form.reset({
      name: request.name,
      contact: request.contact,
      target: this.targets.includes(request.target) ? request.target : this.targets[0],
      message: request.message ?? '',
    });
    this.document.getElementById('request-form')?.scrollIntoView({ behavior: 'smooth' });
    this.focus('request-name');
  }

  protected askCancel(request: LinkRequest): void {
    this.cancelling.set(request);
    this.cancelOpen.set(true);
  }

  protected confirmCancel(): void {
    const request = this.cancelling();
    if (request) this.store.cancel(request.id);
    this.cancelling.set(null);
  }

  private focus(id: string): void {
    afterNextRender(() => this.document.getElementById(id)?.focus({ preventScroll: true }), {
      injector: this.injector,
    });
  }
}
