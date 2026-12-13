import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { AuthService } from '@core/auth/auth.service';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';

const GRADES = ['7', '8', '9', '10', '11', '12'];
const SUBJECTS = ['math', 'physics', 'chemistry', 'biology', 'english', 'arabic'];
const GOALS = ['15', '30', '60'];

/** Stitch: "Onboarding Wizard": grade, subjects and a daily goal in three steps. */
@Component({
  selector: 'app-onboarding',
  imports: [Button, Icon, ProgressBar, TranslocoDirective],
  providers: [provideTranslocoScope('pages')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'pages.onboarding'">
      <main class="wrap card cp-card">
        <p class="cp-meta">{{ t('step', { n: step() + 1, total: 3 }) }}</p>
        <app-progress-bar [value]="(step() + 1) / 3 * 100" [label]="t('title')" />
        <h1 class="page-intro__title">{{ t('q' + step()) }}</h1>
        <div class="cp-pills opts">
          @if (step() === 0) { @for (g of grades; track g) { <button type="button" class="cp-pill" [class.is-active]="grade() === g" (click)="grade.set(g)">{{ t('grade', { n: g }) }}</button> } }
          @if (step() === 1) { @for (s of subjects; track s) { <button type="button" class="cp-pill" [class.is-active]="picked().includes(s)" [attr.aria-pressed]="picked().includes(s)" (click)="toggle(s)">{{ t('subjects.' + s) }}</button> } }
          @if (step() === 2) { @for (m of goals; track m) { <button type="button" class="cp-pill" [class.is-active]="goal() === m" (click)="goal.set(m)">{{ t('minutes', { n: m }) }}</button> } }
        </div>
        <div class="cp-row"><button appButton variant="ghost" type="button" [disabled]="step() === 0" (click)="step.set(step() - 1)">{{ t('back') }}</button>
          <button appButton type="button" class="end" [disabled]="!ready()" (click)="next()">{{ step() === 2 ? t('finish') : t('next') }}<app-icon name="chevron-right" [size]="16" class="flip-rtl" /></button></div>
      </main>
    </ng-container>`,
  styles: `
    :host { display: grid; place-items: center; min-height: 100dvh; padding: 24px; }
    .wrap { width: min(560px, 100%); } .opts { gap: 10px; } .end { margin-inline-start: auto; }
  `,
})
export class Onboarding {
  private readonly router = inject(Router); private readonly auth = inject(AuthService);
  protected readonly grades = GRADES; protected readonly subjects = SUBJECTS; protected readonly goals = GOALS;
  protected readonly step = signal(0); protected readonly grade = signal(''); protected readonly picked = signal<string[]>([]); protected readonly goal = signal('30');
  protected readonly ready = computed(() => (this.step() === 0 ? !!this.grade() : this.step() === 1 ? this.picked().length > 0 : true));
  protected toggle(s: string): void { this.picked.update((l) => (l.includes(s) ? l.filter((x) => x !== s) : [...l, s])); }
  protected next(): void { if (this.step() < 2) this.step.set(this.step() + 1); else void this.router.navigateByUrl('/' + (this.auth.role() ?? '')); }
}
