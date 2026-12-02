import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

/** Stand-in for a page that is in the nav but not built yet. */
@Component({
  selector: 'app-page-placeholder',
  imports: [TranslocoDirective],
  template: `
    <ng-container *transloco="let t">
      <h1 class="title">{{ t(labelKey) }}</h1>
      <p class="text">{{ t('placeholder.text') }}</p>
    </ng-container>
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      @include mx.card;
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 32px;
    }

    .title {
      @include mx.type(2xl, bold);
      color: var(--color-text);
    }

    .text {
      @include mx.type(sm);
      color: var(--color-text-muted);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PagePlaceholder {
  protected readonly labelKey: string = inject(ActivatedRoute).snapshot.data['labelKey'];
}
