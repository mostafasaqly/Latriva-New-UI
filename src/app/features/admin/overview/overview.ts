import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { AdminBillingService } from '@core/data/admin/admin-billing.service';
import { PlanId, PLAN_TONE, USER_STATUS_TONE } from '@core/data/admin/admin.models';
import { AdminUsersService } from '@core/data/admin/admin-users.service';
import { LanguageService } from '@core/i18n/language.service';
import { Avatar } from '@shared/components/avatar/avatar';
import { BarChart, BarDatum } from '@shared/components/bar-chart/bar-chart';
import { ConfirmDialog } from '@shared/components/confirm-dialog/confirm-dialog';
import { Donut, DonutSegment } from '@shared/components/donut/donut';
import { Icon } from '@shared/components/icon/icon';
import { IconName } from '@shared/components/icon/icons';
import { Segmented } from '@shared/components/segmented/segmented';
import { RelativeTimePipe } from '@shared/pipes/relative-time.pipe';
import { injectPlural } from '@shared/utils/plural';
import { Tone } from '@shared/utils/tone';
import { filter } from 'rxjs';
import { injectFormat, ROLE_TONE } from '../admin';
import { Select, SelectOption } from '@shared/components/select/select';

const RECENT = 6;

const PLAN_COLOR: Readonly<Record<PlanId, string>> = {
  free: 'var(--color-plan-free)',
  basic: 'var(--color-plan-basic)',
  plus: 'var(--color-plan-plus)',
  premium: 'var(--color-plan-premium)',
};

interface QuickAction {
  readonly key: string;
  readonly icon: IconName;
  readonly tone: Tone;
  readonly link?: readonly string[];
  readonly query?: Record<string, string>;
}

const QUICK_ACTIONS: readonly QuickAction[] = [
  { key: 'addUser', icon: 'user-plus', tone: 'primary', link: ['/admin/users/new'] },
  { key: 'uploadBook', icon: 'upload', tone: 'success', link: ['/admin/books/new'] },
  { key: 'createCourse', icon: 'plus', tone: 'primary', link: ['/admin/courses/new'] },
  {
    key: 'refund',
    icon: 'refresh',
    tone: 'warning',
    link: ['/admin/payments'],
    query: { status: 'paid' },
  },
  { key: 'announce', icon: 'megaphone', tone: 'primary' },
  { key: 'export', icon: 'download', tone: 'neutral' },
];

export const AUDIENCES = ['all', 'student', 'teacher', 'parent'] as const;

/** Admin home (Stitch "Admin Overview"): platform KPIs, revenue, plans, sign-ups, shortcuts. */
@Component({
  selector: 'app-admin-overview',
  imports: [
    Select,
    SelectOption,
    FormsModule,
    RouterLink,
    TranslocoDirective,
    Avatar,
    BarChart,
    ConfirmDialog,
    Donut,
    Icon,
    Segmented,
    RelativeTimePipe,
  ],
  // Texts in public/i18n/admin/<lang>.json.
  providers: [provideTranslocoScope('admin')],
  templateUrl: './overview.html',
  styleUrl: './overview.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminOverview {
  private readonly billing = inject(AdminBillingService);
  private readonly users = inject(AdminUsersService);
  private readonly transloco = inject(TranslocoService);
  private readonly language = inject(LanguageService).language;

  protected readonly format = injectFormat();
  protected readonly plural = injectPlural();
  protected readonly stats = this.billing.stats;
  protected readonly roleTone = ROLE_TONE;
  protected readonly planTone = PLAN_TONE;
  protected readonly statusTone = USER_STATUS_TONE;
  protected readonly actions = QUICK_ACTIONS;
  protected readonly audiences = AUDIENCES;

  protected readonly kpis = [
    { key: 'activeUsers', icon: 'activity', tone: 'primary' },
    { key: 'students', icon: 'graduation', tone: 'success' },
    { key: 'teachers', icon: 'user', tone: 'warning' },
    { key: 'parents', icon: 'users', tone: 'primary' },
  ] as const;

  /* ---------- revenue ---------- */
  protected readonly range = signal<'6' | '12'>('6');
  private readonly months = computed(() => {
    this.language();
    return this.billing.revenue().slice(-Number(this.range()));
  });

  protected readonly bars = computed<BarDatum[]>(() => {
    const format = new Intl.DateTimeFormat(this.locale(), { month: 'short' });
    return this.months().map((m) => ({
      label: format.format(new Date(m.month)),
      value: m.value,
      display: this.format.money(m.value, true),
    }));
  });

  protected readonly latest = computed(() => this.months().at(-1)?.value ?? 0);

  /** Growth over the shown months, and the month it is measured from. */
  protected readonly growth = computed(() => {
    const months = this.months();
    const first = months[0];
    if (!first?.value) return null;
    return {
      change: this.format.change(Math.round((this.latest() / first.value - 1) * 100)),
      month: new Intl.DateTimeFormat(this.locale(), { month: 'short' }).format(
        new Date(first.month),
      ),
    };
  });

  /* ---------- plans ---------- */
  protected readonly distribution = computed(() => {
    const rows = this.billing.distribution();
    const total = rows.reduce((sum, r) => sum + r.users, 0) || 1;
    return rows.map((r) => ({
      ...r,
      share: Math.round((r.users / total) * 100),
      color: PLAN_COLOR[r.plan],
    }));
  });

  private readonly translationsLoaded = toSignal(
    this.transloco.events$.pipe(filter((e) => e.type === 'translationLoadSuccess')),
  );

  /**
   * Clockwise from the top, most expensive plan first (as in Stitch): free fills the rest.
   * Hovering a segment shows its plan, users and share in the middle of the donut.
   */
  protected readonly segments = computed<DonutSegment[]>(() => {
    // Plan names: read again when the language changes and once its admin texts have loaded.
    this.language();
    this.translationsLoaded();
    return [...this.distribution()].reverse().map((r) => ({
      value: r.users,
      color: r.color,
      label: `${this.transloco.translate(`admin.common.plans.${r.plan}`)} · ${r.share}%`,
      display: this.format.number(r.users),
    }));
  });

  protected readonly paying = computed(() => 100 - (this.distribution()[0]?.share ?? 0));

  /* ---------- registrations ---------- */
  protected readonly recent = computed(() => this.users.recent().slice(0, RECENT));
  protected readonly pending = this.users.pending;

  /* ---------- announcement ---------- */
  protected readonly announceOpen = signal(false);
  protected readonly audience = signal<(typeof AUDIENCES)[number]>('all');
  protected readonly message = signal('');
  protected readonly messageError = signal(false);
  /** Status line under the quick actions: translation key (under overview.) and its params. */
  protected readonly notice = signal<{ key: string; audience?: string } | null>(null);

  protected openAnnouncement(): void {
    this.message.set('');
    this.messageError.set(false);
    this.announceOpen.set(true);
  }

  protected sendAnnouncement(): void {
    if (!this.message().trim()) {
      this.messageError.set(true);
      this.announceOpen.set(true);
      return;
    }
    this.notice.set({ key: 'announce.sent', audience: this.audience() });
  }

  protected run(action: QuickAction): void {
    if (action.key === 'announce') this.openAnnouncement();
    if (action.key === 'export') this.exportReport();
  }

  /** CSV with the KPIs, the revenue months and the latest sign-ups. */
  protected exportReport(): void {
    const t = (key: string) => this.transloco.translate(`admin.overview.${key}`);
    const rows: (string | number)[][] = [
      [t('export.metric'), t('export.value')],
      ...this.kpis.map((k) => [t(`kpis.${k.key}`), this.stats[k.key].value]),
      [],
      [t('export.month'), t('revenue.title')],
      ...this.billing.revenue().map((m) => [m.month.slice(0, 7), m.value]),
      [],
      [t('recent.user'), t('recent.email'), t('recent.role'), t('recent.plan'), t('recent.joined')],
      ...this.recent().map((u) => [u.name, u.email, u.role, u.plan, u.joinedAt.slice(0, 10)]),
    ];
    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(','))
      .join('\n');
    const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `latriva-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    this.notice.set({ key: 'export.done' });
  }

  private locale(): string {
    return this.language() === 'ar' ? 'ar-u-nu-latn' : 'en';
  }
}
