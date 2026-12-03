import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { map } from 'rxjs';
import { AuthService } from '@core/auth/auth.service';
import { ROLE_HOME } from '@core/auth/role';
import { MonitoringService } from '@core/data/monitoring.service';
import { LanguageService } from '@core/i18n/language.service';
import { Avatar } from '@shared/components/avatar/avatar';
import { BarChart, BarDatum } from '@shared/components/bar-chart/bar-chart';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';
import { RelativeTimePipe } from '@shared/pipes/relative-time.pipe';
import { injectPlural } from '@shared/utils/plural';
import { hm, injectMonitorRole, scoreTone, STATUS_TONE, STUDENTS_PATH } from '../monitoring';

/**
 * One linked student, as their teacher or parent sees them (Stitch: "Teacher Student Details",
 * "Parent Student Details"): vitals, study week, weak chapters, quizzes and the weekly report.
 */
@Component({
  selector: 'app-student-details',
  imports: [
    RouterLink,
    TranslocoDirective,
    Avatar,
    BarChart,
    Button,
    Icon,
    ProgressBar,
    RelativeTimePipe,
  ],
  // Texts in public/i18n/monitoring/<lang>.json.
  providers: [provideTranslocoScope('monitoring')],
  templateUrl: './student-details.html',
  styleUrl: './student-details.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StudentDetails {
  private readonly data = inject(MonitoringService);
  private readonly language = inject(LanguageService).language;
  private readonly window = inject(DOCUMENT).defaultView;

  protected readonly role = injectMonitorRole();
  /** The Students / Children page. */
  protected readonly back = `${ROLE_HOME[this.role]}/${STUDENTS_PATH[this.role]}`;
  private readonly user = inject(AuthService).user;
  protected readonly email = computed(() => this.user()?.email ?? '');
  protected readonly plural = injectPlural();
  protected readonly statusTone = STATUS_TONE;
  protected readonly scoreTone = scoreTone;
  protected readonly hm = hm;

  private readonly id = toSignal(
    inject(ActivatedRoute).paramMap.pipe(map((params) => params.get('id'))),
  );
  protected readonly student = computed(() => this.data.student(this.id()));

  /** Minutes on each of the last 7 days, short weekday labels. */
  protected readonly weekBars = computed<BarDatum[]>(() => {
    const format = new Intl.DateTimeFormat(this.language(), { weekday: 'short' });
    return (this.student()?.week ?? []).map((day) => ({
      label: format.format(new Date(day.date + 'T12:00:00')),
      value: day.minutes,
    }));
  });

  /** Simulated until the API can send e-mail. Reset when another student opens. */
  private readonly sentFor = signal<string | null>(null);
  protected readonly sent = computed(() => this.sentFor() === this.student()?.id);

  protected sendReport(): void {
    this.sentFor.set(this.student()?.id ?? null);
  }

  /** "Download report": the browser's print dialog (Save as PDF); shell and buttons are hidden. */
  protected print(): void {
    this.window?.print();
  }
}
