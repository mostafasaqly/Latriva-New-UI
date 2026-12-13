import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { AuthService } from '@core/auth/auth.service';
import { Avatar } from '@shared/components/avatar/avatar';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';

/** Stitch: "Profile": personal details and password for the signed-in user. */
@Component({
  selector: 'app-profile',
  imports: [Avatar, Button, Icon, TranslocoDirective],
  providers: [provideTranslocoScope('pages')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'pages.profile'">
      <header><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></header>
      <div class="cp-split" style="--cp-side: 380px"><div class="cp-stack">
      <section class="card cp-card head"><app-avatar [name]="name()" [size]="72" /><div class="cp-row__main"><p class="card__title">{{ name() }}</p><p class="cp-meta">{{ auth.user()?.email }}</p><span class="chip tone-primary">{{ t('roles.' + auth.role()) }}</span></div></section>
      <form class="card cp-card" (submit)="$event.preventDefault(); save()">
        <h2 class="card__title">{{ t('details') }}</h2>
        <div class="two"><div><label class="label" for="pf-n">{{ t('name') }}</label><input id="pf-n" class="input" [value]="name()" (input)="name.set($any($event.target).value)" /></div>
          <div><label class="label" for="pf-e">{{ t('email') }}</label><input id="pf-e" class="input" type="email" [value]="auth.user()?.email" disabled /></div></div>
        <div class="cp-row"><button appButton type="submit" [disabled]="!name().trim()"><app-icon name="check" [size]="16" />{{ t('save') }}</button>@if (saved()) { <span class="chip tone-success" role="status">{{ t('saved') }}</span> }</div>
      </form></div>
      <form class="card cp-card" (submit)="$event.preventDefault(); pwd.value = ''; pwdSaved.set(true)">
        <h2 class="card__title">{{ t('password') }}</h2>
        <div><label class="label" for="pf-p">{{ t('newPassword') }}</label><input #pwd id="pf-p" class="input" type="password" minlength="8" autocomplete="new-password" required /></div>
        <div class="cp-row"><button appButton variant="outline" type="submit">{{ t('update') }}</button>@if (pwdSaved()) { <span class="chip tone-success" role="status">{{ t('saved') }}</span> }</div>
      </form></div>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .head { flex-direction: row; align-items: center; gap: 20px; } .two { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    @container page (width < 600px) { .two { grid-template-columns: 1fr; } }
  `,
})
export class Profile {
  protected readonly auth = inject(AuthService);
  protected readonly name = signal(this.auth.user()?.name ?? '');
  protected readonly saved = signal(false); protected readonly pwdSaved = signal(false);
  protected save(): void { this.auth.updateProfile({ name: this.name().trim(), email: this.auth.user()?.email ?? '' }); this.saved.set(true); }
}
