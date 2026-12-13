import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { Skeleton } from './skeleton';

/** Page-shaped placeholder (title, KPI row, cards), shown while a page's code is loading. */
@Component({
  selector: 'app-page-skeleton',
  imports: [Skeleton, TranslocoDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page" role="status" *transloco="let t; prefix: 'common'">
      <span class="sr-only">{{ t('loading') }}</span>
      <app-skeleton width="220px" height="32px" />
      <app-skeleton width="360px" height="16px" />
      <div class="kpis"><app-skeleton height="96px" /><app-skeleton height="96px" /><app-skeleton height="96px" /></div>
      <app-skeleton height="280px" />
    </div>
  `,
  styles: `
    .page { display: flex; flex-direction: column; gap: 16px; }
    .kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-block: 8px; }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  `,
})
export class PageSkeleton {}
