import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { IconName } from '@shared/components/icon/icons';
import { Select, SelectOption } from '@shared/components/select/select';
import { ToastService } from '@shared/components/toast/toast.service';

type Kind = 'info' | 'feature' | 'maintenance' | 'urgent';
type Channel = 'inapp' | 'push' | 'email';
interface Post { id: number; kind: Kind; audience: string; minutes: number | null; title: string; text: string; seen: number; total: number; scheduled?: string }

const KINDS: { id: Kind; icon: IconName; tone: string }[] = [
  { id: 'info', icon: 'info', tone: 'primary' }, { id: 'feature', icon: 'sparkle', tone: 'primary' },
  { id: 'maintenance', icon: 'settings', tone: 'warning' }, { id: 'urgent', icon: 'alert', tone: 'danger' },
];
const AUDIENCES = ['all', 'students', 'teachers', 'parents', 'school'];
const CHANNELS: Channel[] = ['inapp', 'push', 'email'];

/** Stitch: "Announcements Center": compose form (audience, type, channels, schedule) + recent broadcasts with reach. */
@Component({
  selector: 'app-admin-announcements-center',
  imports: [Button, Icon, Select, SelectOption, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.announce'">
      <header><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></header>

      <div class="split">
        <section class="card form-card" [attr.aria-label]="t('compose')">
          <div class="form-head"><span class="icon-tile tone-primary"><app-icon name="megaphone" [size]="20" /></span><div><h2 class="card__title">{{ editId() ? t('editTitle') : t('compose') }}</h2><p class="cp-meta">{{ t('composeText') }}</p></div></div>
          <form class="form" (submit)="$event.preventDefault(); publish()">
            <div><label class="label" for="an-title">{{ t('titleLabel') }}</label><input id="an-title" class="input" required [placeholder]="t('titleHint')" [value]="title()" (input)="title.set($any($event.target).value)" /></div>
            <div><span class="label" id="an-aud">{{ t('audience') }}</span><app-select labelledBy="an-aud" [value]="audience()" (valueChange)="audience.set($event)">@for (a of audiences; track a) { <app-option [value]="a">{{ t('audiences.' + a) }}</app-option> }</app-select></div>
            <div><span class="label" id="an-kind">{{ t('kind') }}</span>
              <div class="kinds" role="radiogroup" aria-labelledby="an-kind">
                @for (k of kinds; track k.id) { <button type="button" role="radio" class="kind" [class.is-active]="kind() === k.id" [attr.aria-checked]="kind() === k.id" (click)="kind.set(k.id)"><app-icon [name]="k.icon" [size]="16" />{{ t('kinds.' + k.id) }}</button> }
              </div></div>
            <fieldset class="chan"><legend class="label">{{ t('channels') }}</legend>
              <div class="chan__grid">
                @for (c of channels; track c) { <label class="chan__opt"><input type="checkbox" class="checkbox" [checked]="chosen().has(c)" (change)="toggleChannel(c)" /><span>{{ t('channel.' + c) }}</span></label> }
              </div></fieldset>
            <div><label class="label" for="an-msg">{{ t('message') }}</label><textarea id="an-msg" class="input" rows="4" required [placeholder]="t('messageHint')" [value]="message()" (input)="message.set($any($event.target).value)"></textarea></div>
            <div class="sched"><span class="label">{{ t('schedule') }}</span>
              <div class="seg" role="group" [attr.aria-label]="t('schedule')">
                <button type="button" class="seg__btn" [class.is-active]="!later()" [attr.aria-pressed]="!later()" (click)="later.set(false)">{{ t('sendNow') }}</button>
                <button type="button" class="seg__btn" [class.is-active]="later()" [attr.aria-pressed]="later()" (click)="later.set(true)">{{ t('scheduleBtn') }}</button>
              </div>
              @if (later()) { <div class="two"><input class="input" type="date" [attr.aria-label]="t('date')" [value]="date()" (input)="date.set($any($event.target).value)" /><input class="input" type="time" [attr.aria-label]="t('time')" [value]="time()" (input)="time.set($any($event.target).value)" /></div> }
            </div>
            <div class="form-actions">
              @if (editId()) { <button appButton variant="ghost" type="button" (click)="reset()">{{ t('cancel') }}</button> }
              <button appButton type="submit" [disabled]="!canPublish()" ><app-icon name="arrow-right" [size]="18" class="flip-rtl" />{{ editId() ? t('saveChanges') : later() ? t('scheduleAction') : t('publish') }}</button>
            </div>
          </form>
        </section>

        <section class="feed" [attr.aria-label]="t('recent')">
          <div class="feed__head"><div><h2 class="card__title">{{ t('recent') }}</h2><p class="cp-meta">{{ t('recentText') }}</p></div><span class="chip chip--plain">{{ t('activeCount', { n: posts().length }) }}</span></div>
          @for (p of posts(); track p.id) {
            <article class="card post">
              <div class="post__top"><div class="post__chips"><span class="chip" [class]="'chip tone-' + kindOf(p.kind).tone"><app-icon [name]="kindOf(p.kind).icon" [size]="14" />{{ t('kinds.' + p.kind) }}</span><span class="chip chip--plain">{{ t('audiences.' + p.audience) }}</span>@if (p.scheduled) { <span class="chip tone-warning"><app-icon name="calendar" [size]="14" />{{ p.scheduled }}</span> }</div><span class="cp-meta nowrap">{{ p.minutes === null ? t('justNow') : ago(p.minutes) }}</span></div>
              <h3 class="post__title" dir="auto">{{ p.title }}</h3>
              <p class="post__text" dir="auto">{{ p.text }}</p>
              <div class="post__foot">
                <span class="chip" [class]="p.seen / p.total > 0.6 ? 'chip tone-success' : 'chip chip--plain'"><app-icon name="eye" [size]="16" />{{ t('seen', { seen: p.seen.toLocaleString(), total: p.total.toLocaleString() }) }}</span>
                <div class="post__acts"><button type="button" class="act" (click)="edit(p)"><app-icon name="pencil" [size]="16" />{{ t('edit') }}</button><button type="button" class="act act--danger" (click)="archive(p.id)"><app-icon name="stack" [size]="16" />{{ t('archive') }}</button></div>
              </div>
            </article>
          } @empty { <div class="card empty-state"><p>{{ t('empty') }}</p></div> }
        </section>
      </div>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .split { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 24px; align-items: start; @container page (width < 1000px) { grid-template-columns: minmax(0, 1fr); } }
    .form-card { display: flex; flex-direction: column; padding: 24px; gap: 24px; }
    .form .label, .form legend.label { display: block; margin-bottom: 8px; font-size: 14px; }
    .form-head { display: flex; align-items: center; gap: 10px; } p { margin: 2px 0 0; }
    .form { display: flex; flex-direction: column; gap: 22px; }
    .kinds { display: flex; flex-wrap: wrap; gap: 8px; }
    .kind { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border: 1px solid var(--color-border); border-radius: 99px; background: var(--color-surface); color: var(--color-text-muted); font: inherit; font-size: 12px; font-weight: 500; cursor: pointer; &:hover { background: var(--color-surface-muted); } &.is-active { border-color: var(--color-primary); background: var(--color-primary-soft); color: var(--color-primary); } }
    .chan { margin: 0; padding: 0; border: 0; min-width: 0; }
    .chan__grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; @container page (width < 700px) { grid-template-columns: 1fr; } }
    .chan__opt { display: flex; align-items: center; gap: 10px; padding: 10px; border: 1px solid var(--color-border); border-radius: var(--radius-input); cursor: pointer; font-size: 14px; color: var(--color-text); &:hover { background: var(--color-surface-muted); } }
    textarea { resize: vertical; }
    .sched { display: flex; flex-direction: column; gap: 10px; }
    .seg { display: inline-flex; align-self: flex-start; padding: 4px; border: 1px solid var(--color-border); border-radius: var(--radius-input); background: var(--color-surface-muted); }
    .seg__btn { padding: 6px 16px; border: 0; border-radius: 6px; background: none; color: var(--color-text-muted); font: inherit; font-size: 14px; font-weight: 500; cursor: pointer; &.is-active { background: var(--color-surface); color: var(--color-text); box-shadow: 0 1px 2px rgb(15 23 42 / 8%); } }
    .two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .form-actions { display: flex; justify-content: flex-end; gap: 12px; padding-top: 4px; button[type=submit] { flex: 1; } }
    .feed { display: flex; flex-direction: column; gap: 16px; }
    .feed__head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .chip--plain { background: var(--color-surface-muted); color: var(--color-text-muted); border: 1px solid var(--color-border); }
    .post { display: flex; flex-direction: column; gap: 12px; padding: 20px; }
    .post__top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
    .post__chips { display: flex; flex-wrap: wrap; gap: 8px; }
    .post__title { margin: 0; font-size: 16px; font-weight: 600; color: var(--color-text); }
    .post__text { margin: 0 0 6px; font-size: 14px; color: var(--color-text-muted); }
    .post__foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding-top: 12px; border-top: 1px solid var(--color-border); }
    .post__acts { display: flex; gap: 4px; }
    .act { display: inline-flex; align-items: center; gap: 4px; padding: 6px 10px; border: 0; border-radius: var(--radius-input); background: none; color: var(--color-text-muted); font: inherit; font-size: 12px; font-weight: 500; cursor: pointer; &:hover { background: var(--color-surface-muted); color: var(--color-text); } }
    .act--danger:hover { background: var(--color-danger-soft, #fee2e2); color: var(--color-danger, #b91c1c); }
    .nowrap { white-space: nowrap; }
  `,
})
export class AnnouncementsCenter {
  private readonly toast = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  protected readonly kinds = KINDS; protected readonly audiences = AUDIENCES; protected readonly channels = CHANNELS;
  protected readonly title = signal(''); protected readonly message = signal(''); protected readonly audience = signal('all'); protected readonly kind = signal<Kind>('info');
  protected readonly chosen = signal<ReadonlySet<Channel>>(new Set<Channel>(['inapp', 'push']));
  protected readonly later = signal(false); protected readonly date = signal(''); protected readonly time = signal('09:00');
  protected readonly editId = signal<number | null>(null);
  private nextId = 4;
  protected readonly posts = signal<Post[]>([
    { id: 1, kind: 'feature', audience: 'all', minutes: 120, title: 'AI Study Planner 2.0 is Now Live', text: 'Students can now generate adaptive weekly revision schedules synced directly with upcoming course assessments and reading assignments.', seen: 8420, total: 12480 },
    { id: 2, kind: 'maintenance', audience: 'teachers', minutes: 1440, title: 'Gradebook Export & Sync Maintenance', text: 'Scheduled database indexing will take place this Sunday between 02:00 and 03:30 UTC. CSV gradebook exports will be temporarily paused.', seen: 1190, total: 1420 },
    { id: 3, kind: 'urgent', audience: 'parents', minutes: 4320, title: 'Action Required: Verify Guardian Link Requests', text: 'Please review pending student-parent link requests in your account settings before the end of the term to maintain uninterrupted progress reports.', seen: 3840, total: 4100 },
  ]);
  protected readonly canPublish = computed(() => !!this.title().trim() && !!this.message().trim() && this.chosen().size > 0 && (!this.later() || !!this.date()));

  protected ago(min: number): string {
    const f = new Intl.RelativeTimeFormat(this.transloco.getActiveLang(), { numeric: 'auto' });
    return min < 60 ? f.format(-min, 'minute') : min < 1440 ? f.format(-Math.round(min / 60), 'hour') : f.format(-Math.round(min / 1440), 'day');
  }
  protected kindOf(k: Kind) { return KINDS.find((x) => x.id === k) ?? KINDS[0]; }
  protected toggleChannel(c: Channel): void { this.chosen.update((s) => { const n = new Set(s); if (n.has(c)) n.delete(c); else n.add(c); return n; }); }
  protected publish(): void {
    if (!this.canPublish()) return;
    const id = this.editId();
    const scheduled = this.later() ? `${this.date()} ${this.time()}` : undefined;
    if (id) this.posts.update((l) => l.map((p) => (p.id === id ? { ...p, title: this.title().trim(), text: this.message().trim(), kind: this.kind(), audience: this.audience(), scheduled } : p)));
    else this.posts.update((l) => [{ id: this.nextId++, kind: this.kind(), audience: this.audience(), minutes: null, title: this.title().trim(), text: this.message().trim(), seen: 0, total: 12480, scheduled }, ...l]);
    this.toast.show(this.transloco.translate(id ? 'admin.announce.updated' : this.later() ? 'admin.announce.scheduledToast' : 'admin.announce.published'));
    this.reset();
  }
  protected edit(p: Post): void { this.editId.set(p.id); this.title.set(p.title); this.message.set(p.text); this.kind.set(p.kind); this.audience.set(p.audience); this.later.set(!!p.scheduled); }
  protected archive(id: number): void { this.posts.update((l) => l.filter((p) => p.id !== id)); if (this.editId() === id) this.reset(); }
  protected reset(): void { this.editId.set(null); this.title.set(''); this.message.set(''); this.kind.set('info'); this.audience.set('all'); this.chosen.set(new Set<Channel>(['inapp', 'push'])); this.later.set(false); this.date.set(''); }
}
