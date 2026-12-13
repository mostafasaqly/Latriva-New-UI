import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';
import { Segmented } from '@shared/components/segmented/segmented';
import { Switch } from '@shared/components/switch/switch';
import { segments } from '@shared/utils/segments';

const USED: Record<string, number> = { omar: 95, layla: 60, yusuf: 30 };

/** Stitch: "Study Time Controls & Goals": daily limits, quiet hours and daily goals per child. */
@Component({
  selector: 'app-parent-study-time',
  imports: [Button, Icon, ProgressBar, Segmented, Switch, TranslocoDirective],
  providers: [provideTranslocoScope('parent')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'parent.time'">
      <header class="cp-head"><div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <div class="cp-head__actions"><button appButton type="button" (click)="saved.set(true)"><app-icon name="check" [size]="18" />{{ t('save') }}</button></div></header>
      @if (saved()) { <p class="chip tone-success" role="status"><app-icon name="check" [size]="14" />{{ t('saved') }}</p> }
      <app-segmented [items]="seg(t, 'kids', kidKeys)" [value]="kid()" (valueChange)="kid.set($event)" />
      <div class="cp-split" style="--cp-side: 380px">
        <div class="cp-stack">
          <section class="card cp-card"><div class="cp-row"><span class="icon-tile tone-primary"><app-icon name="timer" [size]="20" /></span><div class="cp-row__main"><h2 class="card__title">{{ t('limit') }}</h2><p class="cp-meta">{{ t('limitText') }}</p></div><app-switch [(checked)]="limitOn" [label]="t('limit')" /></div>
            <div class="slider"><label class="label" for="st-limit">{{ t('minutes') }}</label><input id="st-limit" type="range" min="15" max="240" step="15" [value]="limit()" [disabled]="!limitOn()" (input)="limit.set(+$any($event.target).value)" /><strong>{{ t('minutesN', { count: limit() }) }}</strong></div>
            <div><p class="cp-row"><span class="cp-muted cp-row__main">{{ t('today') }}</span><strong>{{ t('minutesN', { count: used() }) }}</strong></p><app-progress-bar [value]="Math.min(100, used() / limit() * 100)" [tone]="used() > limit() ? 'danger' : 'primary'" [label]="t('today')" /></div>
          </section>
          <section class="card cp-card"><div class="cp-row"><span class="icon-tile tone-violet"><app-icon name="moon" [size]="20" /></span><div class="cp-row__main"><h2 class="card__title">{{ t('quiet') }}</h2><p class="cp-meta">{{ t('quietText') }}</p></div><app-switch [(checked)]="quietOn" [label]="t('quiet')" /></div>
            <div class="two"><div><label class="label" for="st-from">{{ t('from') }}</label><input id="st-from" class="input" type="time" value="21:00" [disabled]="!quietOn()" /></div><div><label class="label" for="st-to">{{ t('to') }}</label><input id="st-to" class="input" type="time" value="07:00" [disabled]="!quietOn()" /></div></div>
          </section>
        </div>
        <section class="card cp-card"><div class="cp-row"><span class="icon-tile tone-success"><app-icon name="target" [size]="20" /></span><h2 class="card__title">{{ t('goals') }}</h2></div>
          <div class="slider"><label class="label" for="st-q">{{ t('goalQuizzes') }}</label><input id="st-q" type="range" min="0" max="10" [value]="quizzes()" (input)="quizzes.set(+$any($event.target).value)" /><strong>{{ quizzes() }}</strong></div>
          <div class="slider"><label class="label" for="st-c">{{ t('goalCards') }}</label><input id="st-c" type="range" min="0" max="50" step="5" [value]="cards()" (input)="cards.set(+$any($event.target).value)" /><strong>{{ cards() }}</strong></div>
          <app-switch [(checked)]="remind" [label]="t('remind')" />
        </section>
      </div>
    </ng-container>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .slider { display: grid; gap: 8px; input[type=range] { width: 100%; accent-color: var(--color-primary); } }
    .two { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  `,
})
export class StudyTimeControls {
  protected readonly Math = Math; protected readonly seg = segments; protected readonly kidKeys = Object.keys(USED);
  protected readonly kid = signal('omar'); protected readonly saved = signal(false);
  protected readonly limitOn = signal(true); protected readonly quietOn = signal(true); protected readonly remind = signal(true);
  protected readonly limit = signal(120); protected readonly quizzes = signal(3); protected readonly cards = signal(20);
  protected used(): number { return USED[this.kid()]; }
}
