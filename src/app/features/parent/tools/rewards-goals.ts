import { ChangeDetectionStrategy, Component, computed, signal, inject } from '@angular/core';
import { ToastService } from '@shared/components/toast/toast.service';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';

interface Goal { id: number; kid: string; title: string; current: number; target: number; reward: string; done: boolean }
const GOALS: Goal[] = [
  { id: 1, kid: 'Omar', title: 'Finish 20 quizzes this month', current: 14, target: 20, reward: 'Cinema night', done: false },
  { id: 2, kid: 'Layla', title: '7-day study streak', current: 5, target: 7, reward: 'New book', done: false },
  { id: 3, kid: 'Yusuf', title: 'Raise Math accuracy to 70%', current: 58, target: 70, reward: 'Extra gaming hour', done: false },
  { id: 4, kid: 'Omar', title: 'Review 100 daily cards', current: 100, target: 100, reward: 'Pizza dinner', done: true },
];

/** Stitch: "Rewards & Goals": goals parents set and the rewards children earn. */
@Component({
  selector: 'app-parent-rewards',
  imports: [Button, Icon, ProgressBar, TranslocoDirective],
  providers: [provideTranslocoScope('parent')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'parent.rewards'">
      <header class="cp-head"><div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <div class="cp-head__actions"><button appButton type="button" (click)="adding.set(!adding())"><app-icon name="plus" [size]="18" />{{ t('add') }}</button></div></header>
      @if (adding()) {
        <form class="card cp-card add" (submit)="$event.preventDefault(); add(g.value, r.value); g.value = ''; r.value = ''">
          <div><label class="label" for="rg-g">{{ t('form.goal') }}</label><input #g id="rg-g" class="input" required /></div>
          <div><label class="label" for="rg-r">{{ t('form.reward') }}</label><input #r id="rg-r" class="input" required /></div>
          <button appButton type="submit">{{ t('form.save') }}</button>
        </form>
      }
      <section class="cp-grid" style="--cp-cols: 3">
        <p class="card cp-card"><span class="icon-tile tone-primary"><app-icon name="target" [size]="20" /></span><strong class="cp-figure">{{ active() }}</strong><span class="cp-meta">{{ t('active') }}</span></p>
        <p class="card cp-card"><span class="icon-tile tone-success"><app-icon name="trophy" [size]="20" /></span><strong class="cp-figure">{{ earned() }}</strong><span class="cp-meta">{{ t('earned') }}</span></p>
        <p class="card cp-card"><span class="icon-tile tone-warning"><app-icon name="star" [size]="20" /></span><strong class="cp-figure">{{ goals().length }}</strong><span class="cp-meta">{{ t('total') }}</span></p>
      </section>
      <ul class="cp-grid list" style="--cp-cols: 2">
        @for (g of goals(); track g.id) {
          <li class="card cp-card"><div class="cp-row"><span class="chip tone-primary">{{ g.kid }}</span>@if (g.done) { <span class="chip tone-success end"><app-icon name="check-circle" [size]="14" />{{ t('done') }}</span> }</div>
            <h2 class="card__title">{{ g.title }}</h2>
            <app-progress-bar [value]="g.current / g.target * 100" [tone]="g.done ? 'success' : 'primary'" [label]="g.title" />
            <p class="cp-row foot"><span class="cp-meta cp-row__main"><app-icon name="award" [size]="14" /> {{ t('reward') }}: <strong>{{ g.reward }}</strong></span>
              @if (g.done) { <button appButton variant="success" size="sm" type="button" (click)="grant(g.id)">{{ t('grant') }}</button> }</p></li>
        }
      </ul>
    </ng-container>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .add { display: grid; grid-template-columns: 1fr 1fr auto; gap: 16px; align-items: end; }
    @container page (width < 700px) { .add { grid-template-columns: 1fr; } }
    .list { margin: 0; padding: 0; list-style: none; } .end { margin-inline-start: auto; }
    .foot { padding-top: 14px; border-top: 1px solid var(--color-border-subtle); }
  `,
})
export class RewardsGoals {
  protected readonly toast = inject(ToastService);
  protected readonly goals = signal(GOALS); protected readonly adding = signal(false);
  protected readonly active = computed(() => this.goals().filter((g) => !g.done).length);
  protected readonly earned = computed(() => this.goals().filter((g) => g.done).length);
  protected add(title: string, reward: string): void { if (title.trim()) { this.goals.update((l) => [{ id: Date.now(), kid: 'Omar', title: title.trim(), current: 0, target: 10, reward: reward.trim(), done: false }, ...l]); this.adding.set(false); } }
  protected grant(id: number): void { this.goals.update((l) => l.filter((g) => g.id !== id)); }
}
