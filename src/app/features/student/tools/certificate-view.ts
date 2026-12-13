import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { AuthService } from '@core/auth/auth.service';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { CERTS } from './certificates';

/** One certificate, laid out to print (the browser's print dialog can save it as a PDF). */
@Component({
  selector: 'app-student-certificate-view',
  imports: [Button, Icon, RouterLink, TranslocoDirective],
  providers: [provideTranslocoScope('student')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'student.certView'">
      <div class="bar"><a class="link back" routerLink="/student/certificates"><app-icon name="chevron-left" [size]="16" class="flip-rtl" />{{ t('back') }}</a>
        @if (cert()) { <button appButton type="button" (click)="print()"><app-icon name="download" [size]="18" />{{ t('print') }}</button> }</div>
      @if (cert(); as c) {
        <article class="paper card">
          <app-icon name="award" [size]="56" class="seal" />
          <p class="cp-label">{{ t('heading') }}</p>
          <p class="cp-muted">{{ t('awardedTo') }}</p>
          <h1 class="name">{{ name() }}</h1>
          <p class="cp-muted">{{ t('for') }}</p>
          <h2 class="card__title title">{{ c.title }}</h2>
          <p class="cp-meta">{{ c.date }} · <span dir="ltr">{{ c.code }}</span></p>
        </article>
      } @else { <p class="card cp-empty">{{ t('notFound') }}</p> }
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
    .back { display: inline-flex; align-items: center; gap: 4px; }
    .paper { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: clamp(24px, 6vw, 64px); border: 2px solid var(--color-primary); text-align: center; }
    .seal { color: var(--color-primary); } .name { font-size: clamp(28px, 5vw, 44px); margin: 0; color: var(--color-text); } .title { font-size: clamp(18px, 3vw, 26px); }
    @media print { .bar { display: none; } }
  `,
})
export class CertificateView {
  private readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id');
  private readonly auth = inject(AuthService);
  protected readonly name = computed(() => this.auth.user()?.name ?? '');
  protected readonly cert = computed(() => CERTS.find((c) => c.id === this.id));
  protected print(): void { window.print(); }
}
