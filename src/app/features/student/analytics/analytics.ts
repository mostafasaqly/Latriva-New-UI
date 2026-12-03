import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { ROLE_HOME } from '@core/auth/role';
import { Kpi } from '@core/data/analytics.models';
import { AnalyticsService } from '@core/data/analytics.service';
import { WeakChaptersService } from '@core/data/weak-chapters.service';
import { LanguageService } from '@core/i18n/language.service';
import { BarChart, BarDatum } from '@shared/components/bar-chart/bar-chart';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { LineChart, LinePoint } from '@shared/components/line-chart/line-chart';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';
import { Segmented, SegmentedItem } from '@shared/components/segmented/segmented';
import { KpiCard } from './kpi-card';
import { StudyPlan } from './study-plan';

type Translate = (key: string, params?: Record<string, unknown>) => string;

const RANGES = ['6', '12'] as const;
type Range = (typeof RANGES)[number];

/** Student analytics (Stitch: "Analytics"). */
@Component({
  selector: 'app-student-analytics',
  imports: [
    RouterLink,
    TranslocoDirective,
    BarChart,
    Button,
    Icon,
    LineChart,
    ProgressBar,
    Segmented,
    KpiCard,
    StudyPlan,
  ],
  providers: [provideTranslocoScope('student')],
  templateUrl: './analytics.html',
  styleUrl: './analytics.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Analytics {
  private readonly analytics = inject(AnalyticsService);
  private readonly weakChapters = inject(WeakChaptersService).chapters;
  private readonly language = inject(LanguageService).language;

  protected readonly home = ROLE_HOME.student;
  protected readonly data = this.analytics.data;
  protected readonly dailyGoal = this.analytics.dailyGoal;
  protected readonly range = signal<Range>('6');

  protected readonly accuracyKpi = computed(
    () => this.data().kpis.find((k) => k.key === 'accuracy')?.delta ?? 0,
  );

  protected readonly accuracyPoints = computed<LinePoint[]>(() => {
    const format = new Intl.DateTimeFormat(this.locale(), { month: 'short', day: 'numeric' });
    return this.data()
      .accuracy.slice(-Number(this.range()))
      .map((w) => ({ label: format.format(new Date(w.week + 'T12:00:00')), value: w.accuracy }));
  });

  protected readonly mastery = computed(() =>
    this.data().mastery.map((row) => ({
      ...row,
      subject: this.analytics.book(row.bookId)?.subject ?? row.bookId,
    })),
  );

  protected readonly improvement = computed(() => {
    const item = this.data().improvement;
    return { ...item, chapter: this.analytics.chapter(item.chapterId)?.chapter.title ?? '' };
  });

  protected readonly weekBars = computed<BarDatum[]>(() => {
    const format = new Intl.DateTimeFormat(this.locale(), { weekday: 'short' });
    return this.analytics.week().map((day) => ({
      label: format.format(new Date(day.date + 'T12:00:00')),
      value: day.minutes,
    }));
  });

  protected readonly week = computed(() => {
    const stats = this.analytics.weekStats();
    const format = new Intl.DateTimeFormat(this.locale(), { weekday: 'long' });
    return {
      ...stats,
      total: split(stats.total),
      bestDay: format.format(new Date(stats.best.date + 'T12:00:00')),
    };
  });

  protected readonly weakPoints = computed(() => this.weakChapters().slice(0, 3));

  protected readonly focus = computed(() =>
    this.data().focusChapterIds.flatMap((id) => {
      const item = this.weakChapters().find((c) => c.chapterId === id);
      return item ? [item] : [];
    }),
  );

  protected rangeItems(t: Translate): SegmentedItem[] {
    return RANGES.map((value) => ({ value, label: t('progress.weeks', { count: value }) }));
  }

  protected setRange(value: string): void {
    if ((RANGES as readonly string[]).includes(value)) this.range.set(value as Range);
  }

  /** Value and change of a KPI as display text. */
  protected kpiText(kpi: Kpi, t: Translate): { value: string; delta: string; trend: string[] } {
    if (kpi.key === 'studyTime') {
      return {
        value: t('duration', split(kpi.value)),
        trend: kpi.trend.map((v) => t('duration', split(v))),
        delta: t('delta.studyTime', { value: t('duration', split(kpi.delta)) }),
      };
    }
    return {
      value: kpi.key === 'accuracy' ? `${kpi.value}%` : String(kpi.value),
      trend: kpi.trend.map((v) => (kpi.key === 'accuracy' ? `${v}%` : String(v))),
      delta: t('delta.' + kpi.key, { value: kpi.delta }),
    };
  }

  /** Dates and weekdays in the UI language, with Latin digits. */
  private locale(): string {
    return this.language() === 'ar' ? 'ar-u-nu-latn' : 'en';
  }
}

function split(minutes: number): { h: number; m: number } {
  return { h: Math.floor(minutes / 60), m: minutes % 60 };
}
