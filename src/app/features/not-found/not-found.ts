import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';

@Component({
  selector: 'app-not-found',
  imports: [TranslocoDirective, RouterLink, Button],
  template: `
    <ng-container *transloco="let t; prefix: 'notFound'">
      <p class="code">{{ t('code') }}</p>
      <h1 class="title">{{ t('title') }}</h1>
      <p class="text">{{ t('text') }}</p>
      <a appButton routerLink="/">{{ t('back') }}</a>
    </ng-container>
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      min-height: 100vh;
      padding: 24px;
      text-align: center;
      background: var(--color-page);
    }

    .code {
      @include mx.type(sm, bold);
      color: var(--color-primary);
    }

    .title {
      @include mx.type(4xl, bold);
      color: var(--color-text);
    }

    .text {
      @include mx.type(base);
      padding-bottom: 12px;
      color: var(--color-text-muted);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFound {}
