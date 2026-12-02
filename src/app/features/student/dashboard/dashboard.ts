import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { AuthService } from '@core/auth/auth.service';
import { ROLE_HOME } from '@core/auth/role';
import { ActivityKind } from '@core/data/student.models';
import { StudentService } from '@core/data/student.service';
import { LanguageService } from '@core/i18n/language.service';
import { ActionCard } from '@shared/components/action-card/action-card';
import { BarChart, BarDatum } from '@shared/components/bar-chart/bar-chart';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { IconName } from '@shared/components/icon/icons';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { RelativeTimePipe } from '@shared/pipes/relative-time.pipe';
import { Tone } from '@shared/utils/tone';

interface QuickAction {
  readonly key: string;
  readonly icon: IconName;
  readonly filled?: boolean;
  readonly tone: Tone;
  readonly path: string;
}

interface ActivityLook {
  readonly icon: IconName;
  readonly filled?: boolean;
  readonly size: number;
  readonly tone: Tone;
}

/** Look of each recent-activity row, by kind. */
const ACTIVITY_LOOK: Readonly<Record<ActivityKind, ActivityLook>> = {
  quiz: { icon: 'check-circle', size: 20, tone: 'primary' },
  chat: { icon: 'chat-bubble', filled: true, size: 16, tone: 'warning' },
  flashcards: { icon: 'stack', size: 16, tone: 'accent' },
  lastNightReview: { icon: 'moon', size: 16, tone: 'primary' },
};

const STREAK_DOTS = 7;

/** Student home (Stitch: "Student Dashboard"). */
@Component({
  selector: 'app-student-dashboard',
  imports: [
    RouterLink,
    TranslocoDirective,
    ActionCard,
    BarChart,
    Button,
    Icon,
    ProgressBar,
    StatCard,
    RelativeTimePipe,
  ],
  // Texts in public/i18n/student/<lang>.json.
  providers: [provideTranslocoScope('student')],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard {
  private readonly language = inject(LanguageService).language;
  private readonly user = inject(AuthService).user;

  protected readonly home = ROLE_HOME.student;
  protected readonly data = inject(StudentService).dashboard;
  protected readonly firstName = computed(() => this.user()?.name.split(' ')[0] ?? '');
  protected readonly activityLook = ACTIVITY_LOOK;

  protected readonly quickActions: readonly QuickAction[] = [
    { key: 'chat', icon: 'chat-bubble', filled: true, tone: 'primary', path: 'chat' },
    { key: 'quiz', icon: 'play-solid', filled: true, tone: 'warning', path: 'quiz' },
    { key: 'dailyReview', icon: 'calendar', tone: 'success', path: 'daily-review' },
    { key: 'lastNight', icon: 'moon', tone: 'deep', path: 'last-night-review' },
  ];

  /** One dot per day of the last week, lit while the streak covers it. */
  protected readonly streakDots = computed(() =>
    Array.from({ length: STREAK_DOTS }, (_, i) => i < this.data().streakDays),
  );

  /** Bars of the last 7 days, labelled with the short weekday in the UI language. */
  protected readonly weekBars = computed<BarDatum[]>(() => {
    const format = new Intl.DateTimeFormat(this.language(), { weekday: 'short' });
    return this.data().week.map((day) => ({
      label: format.format(new Date(day.date + 'T12:00:00')),
      value: day.minutes,
    }));
  });

  protected readonly weekTotal = computed(() => {
    const minutes = this.data().week.reduce((sum, day) => sum + day.minutes, 0);
    return { h: Math.floor(minutes / 60), m: minutes % 60 };
  });

  /** "+4" / "-3" for trend lines. */
  protected signed(value: number): string {
    return (value > 0 ? '+' : '') + value;
  }
}
