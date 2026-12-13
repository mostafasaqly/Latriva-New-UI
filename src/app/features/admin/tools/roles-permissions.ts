import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';

const ROLES = ['student', 'teacher', 'parent', 'admin'] as const;
const AREAS = ['users', 'books', 'courses', 'payments', 'reports', 'settings'] as const;
const LEVELS = ['none', 'view', 'edit'] as const;
type Level = (typeof LEVELS)[number];
const START: Record<string, Level[]> = {
  student: ['none', 'none', 'view', 'none', 'none', 'none'],
  teacher: ['view', 'view', 'edit', 'none', 'view', 'none'],
  parent: ['view', 'none', 'view', 'view', 'view', 'none'],
  admin: ['edit', 'edit', 'edit', 'edit', 'edit', 'edit'],
};
const TONE: Record<Level, string> = { none: 'neutral', view: 'primary', edit: 'success' };

/** Stitch: "Roles & Permissions": matrix of what each role may do per area. Click a cell to cycle it. */
@Component({
  selector: 'app-admin-roles',
  imports: [Button, Icon, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.roles'">
      <header class="cp-head"><div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <div class="cp-head__actions"><button appButton type="button" (click)="saved.set(true)"><app-icon name="check" [size]="18" />{{ t('save') }}</button></div></header>
      @if (saved()) { <p class="chip tone-success" role="status"><app-icon name="check" [size]="14" />{{ t('saved') }}</p> }
      <section class="card table-card"><div class="table-scroll"><table class="data-table"><thead><tr><th>{{ t('area') }}</th>@for (r of roles; track r) { <th>{{ t('role.' + r) }}</th> }</tr></thead><tbody>
        @for (a of areas; track a; let i = $index) {
          <tr><td><strong>{{ t('areas.' + a) }}</strong></td>
            @for (r of roles; track r) { <td><button type="button" class="chip cell" [class]="'chip cell tone-' + tone[level(r, i)]" [disabled]="r === 'admin'" (click)="cycle(r, i)">{{ t('levels.' + level(r, i)) }}</button></td> }</tr>
        }</tbody></table></div></section>
      <p class="cp-muted">{{ t('hint') }}</p>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .cell { cursor: pointer; border: 0; min-width: 72px; justify-content: center; } .cell:disabled { cursor: default; opacity: .7; }
  `,
})
export class RolesPermissions {
  protected readonly roles = ROLES; protected readonly areas = AREAS; protected readonly tone = TONE;
  protected readonly saved = signal(false);
  protected readonly matrix = signal<Record<string, Level[]>>(structuredClone(START));
  protected level(r: string, i: number): Level { return this.matrix()[r][i]; }
  protected cycle(r: string, i: number): void {
    this.saved.set(false);
    this.matrix.update((m) => ({ ...m, [r]: m[r].map((l, k) => (k === i ? LEVELS[(LEVELS.indexOf(l) + 1) % LEVELS.length] : l)) }));
  }
}
