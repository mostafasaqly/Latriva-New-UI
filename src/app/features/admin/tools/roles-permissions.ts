import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { IconName } from '@shared/components/icon/icons';
import { Modal } from '@shared/components/modal/modal';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { Switch } from '@shared/components/switch/switch';
import { ToastService } from '@shared/components/toast/toast.service';

type Action = 'view' | 'create' | 'edit' | 'delete' | 'export';
type Module = 'users' | 'curriculum' | 'ai' | 'billing' | 'system';
type Matrix = Record<Module, Record<Action, boolean>>;
interface Role { id: string; name: string | null; desc: string | null; users: number; matrix: Matrix }

const ACTIONS: Action[] = ['view', 'create', 'edit', 'delete', 'export'];
const MODULES: { id: Module; icon: IconName }[] = [
  { id: 'users', icon: 'users' }, { id: 'curriculum', icon: 'book-open' }, { id: 'ai', icon: 'sparkle' }, { id: 'billing', icon: 'wallet' }, { id: 'system', icon: 'settings' },
];
const row = (...on: Action[]) => Object.fromEntries(ACTIONS.map((a) => [a, on.includes(a)])) as Record<Action, boolean>;
const all = () => row(...ACTIONS);
const none = () => row();

/** Stitch: "Roles & Permissions": summary cards, role list, per-role permission matrix (view / create / edit / delete / export). */
@Component({
  selector: 'app-admin-roles-permissions',
  imports: [Button, Icon, Modal, StatCard, Switch, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.roles'">
      <header class="cp-head">
        <div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <div class="cp-head__actions"><button appButton type="button" (click)="openCreate()"><app-icon name="plus" [size]="18" />{{ t('create') }}</button></div>
      </header>

      <section class="cp-kpis kpis" [attr.aria-label]="t('summary')">
        <app-stat-card icon="shield" tone="primary" [label]="t('kpi.total')" value="4" />
        <app-stat-card icon="check-circle" tone="success" [label]="t('kpi.admins')" [value]="admins()" />
        <app-stat-card icon="layers" tone="warning" [label]="t('kpi.granular')" value="28" />
        <app-stat-card icon="activity" tone="neutral" [label]="t('kpi.updated')" [value]="updated()" />
      </section>

      <div class="split">
        <section class="roles" [attr.aria-label]="t('list')">
          <div class="roles__head"><h2 class="card__title">{{ t('list') }}</h2><span class="cp-meta">{{ t('count', { n: roles().length }) }}</span></div>
          @for (r of roles(); track r.id) {
            <button type="button" class="role" [class.is-selected]="r.id === selectedId()" [attr.aria-pressed]="r.id === selectedId()" (click)="selectedId.set(r.id)">
              <span class="role__text">
                <span class="role__name">{{ label(r) }}@if (r.id === selectedId()) { <span class="chip tone-solid">{{ t('selected') }}</span> }</span>
                <span class="role__desc">{{ describe(r) }}</span>
              </span>
              <span class="role__users">{{ t('users', { n: r.users.toLocaleString() }) }}</span>
            </button>
          }
        </section>

        <section class="card matrix" [attr.aria-label]="t('matrix.title')">
          <div class="matrix__head">
            <div><div class="matrix__title"><h2 class="card__title">{{ t('matrix.title') }}</h2><span class="chip tone-primary">{{ label(selected()) }}</span></div><p class="cp-meta">{{ t('matrix.text') }}</p></div>
            <button appButton type="button" (click)="save()"><app-icon name="check" [size]="18" />{{ t('matrix.save') }}</button>
          </div>
          <div class="table-scroll"><table class="data-table"><thead><tr>
            <th>{{ t('matrix.module') }}</th>@for (a of actions; track a) { <th class="c">{{ t('actions.' + a) }}</th> }
          </tr></thead><tbody>
            @for (m of modules; track m.id) {
              <tr>
                <td><div class="mod"><app-icon [name]="m.icon" [size]="20" /><div><div class="mod__name">{{ t('modules.' + m.id) }}</div><div class="cp-meta">{{ t('modules.' + m.id + 'Text') }}</div></div></div></td>
                @for (a of actions; track a) { <td class="c"><app-switch [checked]="selected().matrix[m.id][a]" (checkedChange)="toggle(m.id, a, $event)" [label]="t('modules.' + m.id) + ' · ' + t('actions.' + a)" /></td> }
              </tr>
            }
          </tbody></table></div>
        </section>
      </div>

      <app-modal [(open)]="modalOpen" [heading]="t('modal.title')" [closeLabel]="t('modal.cancel')">
        <div><label class="label" for="rl-name">{{ t('modal.name') }}</label><input id="rl-name" class="input" [value]="fName()" (input)="fName.set($any($event.target).value)" /></div>
        <div><label class="label" for="rl-desc">{{ t('modal.desc') }}</label><input id="rl-desc" class="input" [value]="fDesc()" (input)="fDesc.set($any($event.target).value)" /></div>
        <ng-container modalFooter>
          <button appButton variant="ghost" type="button" (click)="modalOpen.set(false)">{{ t('modal.cancel') }}</button>
          <button appButton type="button" [disabled]="!fName().trim()" (click)="create()">{{ t('modal.save') }}</button>
        </ng-container>
      </app-modal>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .kpis { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px; @container page (width < 1100px) { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; } @container page (width < 560px) { grid-template-columns: 1fr; } }
    .split { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 8fr); gap: 24px; align-items: start; @container page (width < 1000px) { grid-template-columns: minmax(0, 1fr); } }
    .roles { display: flex; flex-direction: column; gap: 10px; }
    .roles__head { display: flex; align-items: center; justify-content: space-between; padding-inline: 4px; }
    .role { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; padding: 16px; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); text-align: start; font: inherit; cursor: pointer; transition: border-color .2s; &:hover { border-color: var(--color-primary); } }
    .role.is-selected { border: 2px solid var(--color-primary); padding: 15px; background: var(--color-primary-soft); }
    .role__text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .role__name { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; font-size: 14px; font-weight: 600; color: var(--color-text); }
    .is-selected .role__name { color: var(--color-primary); }
    .role__desc { font-size: 12px; color: var(--color-text-muted); }
    .role__users { flex: none; padding: 4px 10px; border-radius: 99px; background: var(--color-surface-sunken); font-size: 11px; font-weight: 600; color: var(--color-text-muted); }
    .is-selected .role__users { background: var(--color-primary-soft); color: var(--color-primary); }
    .chip.tone-solid { background: var(--color-primary); color: #fff; padding: 1px 8px; font-size: 11px; }
    .matrix { padding: 0; overflow: hidden; gap: 0; }
    .matrix__head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; padding: 24px; border-bottom: 1px solid var(--color-border); }
    .matrix__title { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 4px; }
    .c { text-align: center; }
    .mod { display: flex; align-items: center; gap: 12px; color: var(--color-primary); }
    .mod__name { font-size: 14px; font-weight: 500; color: var(--color-text); }
    td.c app-switch { justify-content: center; }
    .matrix .data-table { min-width: 0; width: 100%; }
    .matrix :is(th, td) { padding-inline: 10px; }
    .matrix :is(th, td):first-child { padding-inline-start: 24px; }
    .matrix th { text-transform: none; letter-spacing: 0; font-size: 14px; font-weight: 500; }
    p { margin: 0; }
  `,
})
export class RolesPermissions {
  private readonly toast = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  protected readonly actions = ACTIONS; protected readonly modules = MODULES;
  protected readonly selectedId = signal('content');
  protected readonly modalOpen = signal(false); protected readonly fName = signal(''); protected readonly fDesc = signal('');
  protected readonly updated = signal(new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date('2026-10-26')));
  protected readonly roles = signal<Role[]>([
    { id: 'super', name: null, desc: null, users: 3, matrix: { users: all(), curriculum: all(), ai: all(), billing: all(), system: all() } },
    { id: 'content', name: null, desc: null, users: 7, matrix: { users: row('view', 'edit', 'export'), curriculum: all(), ai: row('view', 'create', 'edit', 'export'), billing: row('view'), system: row('view') } },
    { id: 'support', name: null, desc: null, users: 5, matrix: { users: row('view', 'edit'), curriculum: row('view'), ai: row('view'), billing: row('view'), system: none() } },
    { id: 'teacher', name: null, desc: null, users: 142, matrix: { users: row('view'), curriculum: row('view', 'create', 'edit'), ai: row('view'), billing: none(), system: none() } },
    { id: 'parent', name: null, desc: null, users: 890, matrix: { users: row('view'), curriculum: row('view'), ai: none(), billing: row('view', 'edit'), system: none() } },
    { id: 'student', name: null, desc: null, users: 2410, matrix: { users: none(), curriculum: row('view'), ai: row('view', 'create'), billing: none(), system: none() } },
  ]);
  protected readonly selected = computed(() => this.roles().find((r) => r.id === this.selectedId()) ?? this.roles()[0]);
  protected readonly admins = computed(() => this.roles().filter((r) => ['super', 'content', 'support'].includes(r.id)).reduce((n, r) => n + r.users, 0));

  protected label(r: Role): string { return r.name ?? this.transloco.translate(`admin.roles.names.${r.id}`); }
  protected describe(r: Role): string { return r.desc ?? this.transloco.translate(`admin.roles.descs.${r.id}`); }
  protected toggle(m: Module, a: Action, on: boolean): void {
    const id = this.selectedId();
    this.roles.update((l) => l.map((r) => (r.id === id ? { ...r, matrix: { ...r.matrix, [m]: { ...r.matrix[m], [a]: on } } } : r)));
  }
  protected save(): void {
    this.updated.set(new Intl.DateTimeFormat(this.transloco.getActiveLang(), { dateStyle: 'medium' }).format(new Date()));
    this.toast.show(this.transloco.translate('admin.roles.saved', { role: this.label(this.selected()) }));
  }
  protected openCreate(): void { this.fName.set(''); this.fDesc.set(''); this.modalOpen.set(true); }
  protected create(): void {
    const name = this.fName().trim(); if (!name) return;
    const id = `custom-${Date.now()}`;
    this.roles.update((l) => [...l, { id, name, desc: this.fDesc().trim() || name, users: 0, matrix: { users: row('view'), curriculum: row('view'), ai: none(), billing: none(), system: none() } }]);
    this.selectedId.set(id); this.modalOpen.set(false);
  }
}
