import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';

const SECTIONS = ['use', 'data', 'ai', 'payments', 'contact'];

/** Stitch: "Terms & Privacy": public legal page. */
@Component({
  selector: 'app-terms',
  imports: [RouterLink, TranslocoDirective],
  providers: [provideTranslocoScope('pages')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'pages.terms'">
      <main class="wrap">
        <a class="link" routerLink="/">{{ t('back') }}</a>
        <h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('updated') }}</p>
        <nav class="cp-pills" [attr.aria-label]="t('title')">@for (s of sections; track s) { <a class="cp-pill" [href]="'#' + s">{{ t('s.' + s + '.h') }}</a> }</nav>
        @for (s of sections; track s) { <section class="card cp-card" [id]="s"><h2 class="card__title">{{ t('s.' + s + '.h') }}</h2><p class="cp-muted">{{ t('s.' + s + '.p') }}</p></section> }
      </main>
    </ng-container>`,
  styles: `.wrap { display: flex; flex-direction: column; gap: 20px; max-width: 820px; margin: 0 auto; padding: 40px 20px; }`,
})
export class Terms { protected readonly sections = SECTIONS; }
