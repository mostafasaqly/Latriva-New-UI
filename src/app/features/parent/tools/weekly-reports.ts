import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Avatar } from '@shared/components/avatar/avatar';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Select, SelectOption } from '@shared/components/select/select';
import { StatCard } from '@shared/components/stat-card/stat-card';

interface Kid { id: string; name: string; grade: number; acc: number; time: string; streak: number; status: 'excelling' | 'onTrack' | 'attention'; strengths: string[]; focus: string[] }
const KIDS: Kid[] = [
  { id: 'omar', name: 'Omar Hassan', grade: 10, acc: 88, time: '5h 05m', streak: 12, status: 'excelling', strengths: ['Biology', 'Math'], focus: [] },
  { id: 'layla', name: 'Layla Hassan', grade: 8, acc: 76, time: '3h 30m', streak: 5, status: 'onTrack', strengths: [], focus: ['Fractions'] },
  { id: 'yusuf', name: 'Yusuf Hassan', grade: 9, acc: 58, time: '1h 30m', streak: 2, status: 'attention', strengths: [], focus: ['Quadratic Equations', 'Newton’s Laws'] },
];
const TONE = { excelling: 'success', onTrack: 'primary', attention: 'warning' } as const;
const ICON = { excelling: 'check-circle', onTrack: 'trending-up', attention: 'alert' } as const;

/** Stitch: "Weekly Reports": automated summaries of each child's study time, accuracy and focus areas. */
@Component({
  selector: 'app-parent-weekly-reports',
  imports: [RouterLink, Avatar, Button, Icon, Select, SelectOption, StatCard, TranslocoDirective],
  providers: [provideTranslocoScope('parent')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'parent.weekly'">
      <header class="cp-head"><div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <div class="cp-head__actions">
          <div class="sel"><span class="label" id="wr-kid">{{ t('child') }}</span><app-select labelledBy="wr-kid" [value]="kid()" (valueChange)="kid.set($event)"><app-option value="all">{{ t('all') }}</app-option>@for (k of kids; track k.id) { <app-option [value]="k.id">{{ k.name }}</app-option> }</app-select></div>
          <button appButton variant="soft" type="button" (click)="sent.set(true)"><app-icon name="mail" [size]="18" />{{ t('email') }}</button>
          <button appButton type="button"><app-icon name="download" [size]="18" />{{ t('pdf') }}</button></div></header>
      @if (sent()) { <p class="chip tone-success" role="status"><app-icon name="check" [size]="14" />{{ t('sent') }}</p> }
      <section class="cp-kpis">
        <app-stat-card icon="clock" tone="primary" [label]="t('studyTime')" value="10h 05m" [trend]="t('vsLast', { pct: 12 })" />
        <app-stat-card icon="target" tone="success" [label]="t('accuracy')" [value]="74" unit="%" trend="+3%" />
        <app-stat-card icon="stack" tone="primary" [label]="t('quizzes')" [value]="9" [unit]="t('acrossN', { count: 3 })" />
        <app-stat-card icon="flame" tone="warning" [label]="t('streaks')" [value]="3" [unit]="t('children')" />
      </section>
      <ul class="cp-stack list">
        @for (k of shown(); track k.id) {
          <li class="card cp-card">
            <div class="cp-row wrap"><app-avatar [name]="k.name" /><div class="cp-row__main"><p class="cp-row"><strong class="cp-title">{{ k.name }}</strong><span class="cp-meta">{{ t('grade', { n: k.grade }) }}</span><span class="chip" [class]="'tone-' + tone[k.status]"><app-icon [name]="icon[k.status]" [size]="14" />{{ t('status.' + k.status) }}</span></p>
              <p class="cp-meta stats"><span><app-icon name="target" [size]="14" /><strong>{{ k.acc }}%</strong> {{ t('accuracyShort') }}</span><span><app-icon name="clock" [size]="14" /><strong>{{ k.time }}</strong> {{ t('studied') }}</span><span class="chip tone-warning"><app-icon name="flame" [size]="14" />{{ t('streak', { count: k.streak }) }}</span></p></div>
              <a appButton size="sm" routerLink="/parent/children">{{ t('view') }}</a><button appButton variant="soft" size="sm" type="button"><app-icon name="mail" [size]="16" />{{ t('send') }}</button></div>
            <p class="cp-row foot">@if (k.strengths.length) { <span class="cp-meta">{{ t('strengths') }}</span><span class="chip tone-success">{{ k.strengths.join(' & ') }}</span> }<span class="cp-meta">{{ t('focus') }}</span>@for (f of k.focus; track f) { <span class="chip" [class]="k.status === 'attention' ? 'tone-danger' : 'tone-primary'">{{ f }}</span> } @empty { <strong>{{ t('none') }}</strong> }</p>
          </li>
        }
      </ul>
    </ng-container>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .list { margin: 0; padding: 0; list-style: none; } .wrap { flex-wrap: wrap; } .sel { display: flex; flex-direction: column; gap: 4px; min-width: 200px; }
    .stats { display: flex; flex-wrap: wrap; gap: 8px 20px; margin-top: 8px; span { display: inline-flex; align-items: center; gap: 6px; } }
    .foot { flex-wrap: wrap; gap: 8px; padding-top: 14px; border-top: 1px solid var(--color-border-subtle); }
  `,
})
export class WeeklyReports {
  protected readonly kids = KIDS; protected readonly tone = TONE; protected readonly icon = ICON;
  protected readonly kid = signal('all'); protected readonly sent = signal(false);
  protected readonly shown = computed(() => KIDS.filter((k) => this.kid() === 'all' || k.id === this.kid()));
}
