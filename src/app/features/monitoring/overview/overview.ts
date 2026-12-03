import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { ROLE_HOME } from '@core/auth/role';
import { MonitoringService } from '@core/data/monitoring.service';
import { LanguageService } from '@core/i18n/language.service';
import { Avatar } from '@shared/components/avatar/avatar';
import { BarChart, BarDatum } from '@shared/components/bar-chart/bar-chart';
import { Button } from '@shared/components/button/button';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { RelativeTimePipe } from '@shared/pipes/relative-time.pipe';
import { injectPlural } from '@shared/utils/plural';
import { hm, injectMonitorRole, scoreTone, STATUS_TONE, STUDENTS_PATH } from '../monitoring';
import { StudentList } from '../student-list/student-list';

const RECENT_QUIZZES = 6;
const WEAK_CHAPTERS = 4;

/**
 * Teacher and parent home (Stitch: "Teacher / Parent Overview & Student Monitoring"):
 * class KPIs, filterable student cards, then charts and lists over every linked student.
 */
@Component({
  selector: 'app-monitoring-overview',
  imports: [
    RouterLink,
    TranslocoDirective,
    Avatar,
    BarChart,
    Button,
    ProgressBar,
    StatCard,
    StudentList,
    RelativeTimePipe,
  ],
  // Texts in public/i18n/monitoring/<lang>.json.
  providers: [provideTranslocoScope('monitoring')],
  templateUrl: './overview.html',
  styleUrl: './overview.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MonitoringOverview {
  private readonly data = inject(MonitoringService);
  private readonly language = inject(LanguageService).language;

  protected readonly role = injectMonitorRole();
  protected readonly detailsBase = `${ROLE_HOME[this.role]}/${STUDENTS_PATH[this.role]}`;
  protected readonly plural = injectPlural();
  protected readonly statusTone = STATUS_TONE;
  protected readonly scoreTone = scoreTone;
  protected readonly hm = hm;

  protected readonly students = this.data.students;
  protected readonly totals = this.data.totals;

  /* ---------- charts and lists ---------- */
  /** Highest accuracy first. */
  protected readonly ranking = computed(() =>
    [...this.students()].sort((a, b) => b.accuracy - a.accuracy),
  );

  /** Hours studied by everyone on each of the last 7 days, short weekday labels. */
  protected readonly weekBars = computed<BarDatum[]>(() => {
    const format = new Intl.DateTimeFormat(this.language(), { weekday: 'short' });
    return this.data.week().map((day) => ({
      label: format.format(new Date(day.date + 'T12:00:00')),
      value: Math.round(day.minutes / 6) / 10,
    }));
  });

  protected readonly recentQuizzes = computed(() =>
    this.data.quizzes().slice(0, RECENT_QUIZZES),
  );

  protected readonly weakChapters = computed(() =>
    this.data.weakChapters().slice(0, WEAK_CHAPTERS),
  );

  /** "Oct 20 – Oct 26, 2026": the 7 days the reports cover. */
  protected readonly reportRange = computed(() => {
    const week = this.data.week();
    if (!week.length) return '';
    const day = (iso: string) => new Date(iso + 'T12:00:00');
    return new Intl.DateTimeFormat(this.language(), {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).formatRange(day(week[0].date), day(week[week.length - 1].date));
  });

  protected firstName(name: string): string {
    return name.split(' ')[0];
  }

}
