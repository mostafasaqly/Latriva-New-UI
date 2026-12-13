import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { IconName } from '@shared/components/icon/icons';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';
import { StatCard } from '@shared/components/stat-card/stat-card';

export const CERTS: { id: string; kind: 'mastery' | 'consistency' | 'excellence'; icon: IconName; tone: string; title: string; date: string; code: string }[] = [
  { id: 'c1', kind: 'mastery', icon: 'sparkle', tone: 'primary', title: 'Biology Chapter Mastery', date: 'May 14, 2026', code: 'LAT-2026-8841' },
  { id: 'c2', kind: 'consistency', icon: 'flame', tone: 'warning', title: '30-Day Consistent Study Challenge', date: 'April 28, 2026', code: 'LAT-2026-7492' },
  { id: 'c3', kind: 'excellence', icon: 'trophy', tone: 'success', title: 'Physics Mechanics Excellence', date: 'March 19, 2026', code: 'LAT-2026-6105' },
];
const PROGRESS = [
  { id: 'p1', title: 'Chemistry Foundations', pct: 72, left: 4 },
  { id: 'p2', title: 'Algebra II Problem Solving', pct: 45, left: 6 },
];

/** Stitch: "Certificates": earned certificates (download, share) and the ones in progress. */
@Component({
  selector: 'app-student-certificates',
  imports: [Button, RouterLink, Icon, ProgressBar, StatCard, TranslocoDirective],
  providers: [provideTranslocoScope('student')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'student.certificates'">
      <header><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></header>
      <section class="cp-kpis">
        <app-stat-card layout="inline" icon="award" tone="primary" [label]="t('earned')" [value]="certs.length" />
        <app-stat-card layout="inline" icon="clock" tone="warning" [label]="t('inProgress')" [value]="progress.length" />
        <app-stat-card layout="inline" icon="check-circle" tone="success" [label]="t('verified')" [value]="t('active', { count: certs.length })" />
      </section>

      <div class="cp-row"><h2 class="card__title cp-row__main">{{ t('mine') }}</h2><span class="cp-meta">{{ t('showing', { count: certs.length }) }}</span></div>
      <ul class="cp-grid list" style="--cp-cols: 3">
        @for (c of certs; track c.id) {
          <li class="card cert">
            <div class="cert__top" [class]="'tone-' + c.tone">
              <span class="cert__icon"><app-icon [name]="c.icon" [size]="30" /></span>
              <span class="chip cert__seal">{{ t('seal') }}</span>
              <p class="cp-title">{{ t('kinds.' + c.kind) }}</p>
            </div>
            <div class="cert__body">
              <h3 class="card__title">{{ c.title }}</h3>
              <p class="cp-row"><span class="cp-meta cp-row__main">{{ t('issued') }}</span><span class="cp-title">{{ c.date }}</span></p>
              <p class="cp-row"><span class="cp-meta cp-row__main">{{ t('verificationId') }}</span><code class="code">{{ c.code }}</code></p>
              <div class="cert__actions">
                <a appButton size="sm" [routerLink]="['/student/certificates', c.id]"><app-icon name="download" [size]="16" />{{ t('download') }}</a>
                <button appButton size="sm" variant="soft" type="button" (click)="share(c.code)"><app-icon name="link" [size]="16" />{{ shared() === c.code ? t('copied') : t('share') }}</button>
              </div>
            </div>
          </li>
        }
      </ul>

      <section class="card cp-card soon">
        <div class="cp-row"><h2 class="card__title cp-row__main">{{ t('upcoming') }}</h2><span class="cp-meta">{{ t('hint') }}</span></div>
        <ul class="cp-grid list" style="--cp-cols: 2">
          @for (p of progress; track p.id) {
            <li class="card cp-card"><div class="cp-row"><div class="cp-row__main"><p class="cp-title">{{ p.title }}</p><p class="cp-meta">{{ t('complete', { pct: p.pct, left: p.left }) }}</p></div><span class="chip tone-warning">{{ p.pct }}%</span></div><app-progress-bar [value]="p.pct" [label]="p.title" /></li>
          }
        </ul>
      </section>
    </ng-container>
  `,
  styles: `
    @use 'mixins' as mx;
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .list { margin: 0; padding: 0; list-style: none; }
    .cert { overflow: hidden; }
    .cert__top { position: relative; display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 28px 16px 20px; background: var(--tone-soft); color: var(--tone-text); border-bottom: 1px solid var(--color-border-subtle); }
    .cert__icon { display: grid; place-items: center; width: 64px; height: 64px; border-radius: 50%; background: var(--color-surface); box-shadow: var(--shadow-sm); }
    .cert__seal { background: var(--color-surface); color: inherit; }
    .cert__body { display: flex; flex-direction: column; gap: 12px; padding: 20px; }
    .code { @include mx.type(xs, medium); padding: 3px 8px; border-radius: var(--radius-sm); background: var(--color-primary-soft); color: var(--color-primary); font-family: var(--font-mono, monospace); }
    .cert__actions { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding-top: 12px; border-top: 1px solid var(--color-border-subtle); }
    .soon { background: var(--color-surface-muted); }
  `,
})
export class Certificates {
  protected readonly certs = CERTS;
  protected readonly progress = PROGRESS;
  protected readonly shared = signal('');
  protected download(title: string): void {
    const url = URL.createObjectURL(new Blob([`Latriva certificate\n${title}\n`], { type: 'text/plain' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `${title}.txt` });
    a.click();
    URL.revokeObjectURL(url);
  }
  protected share(code: string): void {
    void navigator.clipboard?.writeText(`${location.origin}/verify/${code}`);
    this.shared.set(code);
    setTimeout(() => this.shared.set(''), 2000);
  }
}
