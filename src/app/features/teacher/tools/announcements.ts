import { ChangeDetectionStrategy, Component, computed, signal, inject } from '@angular/core';
import { ConfirmService } from '@shared/components/toast/confirm.service';
import { ToastService } from '@shared/components/toast/toast.service';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Select, SelectOption } from '@shared/components/select/select';
import { Switch } from '@shared/components/switch/switch';

interface Post { id: number; cls: string; title: string; text: string; when: string; pinned: boolean; seen: number; total: number }
const POSTS: Post[] = [
  { id: 1, cls: 'Grade 10 - Physics A', title: 'Midterm Exam Schedule & Chapter 4 Review Packet', text: 'Our Midterm Exam will take place next Tuesday at 10:00 AM in Room 204. Please complete the Chapter 4 Newton’s Laws review packet before Monday’s session—we will go over the trickier kinematics problems together.', when: 'Today, 9:45 AM', pinned: true, seen: 24, total: 28 },
  { id: 2, cls: 'Grade 11 - Chemistry B', title: 'Lab Safety Reminder: Titration Experiment Tomorrow', text: 'Reminder to bring your lab coats and safety goggles for tomorrow’s acid-base titration lab. Please review the pre-lab procedure uploaded in the Assignments tab so we can start on time.', when: 'Yesterday, 4:15 PM', pinned: false, seen: 19, total: 24 },
  { id: 3, cls: 'All Classes', title: 'Updated Weekly Office Hours', text: 'Starting this week, I will be holding extra drop-in office hours every Wednesday and Thursday from 3:00 PM to 4:15 PM for anyone who wants additional help with weak chapters or upcoming quizzes.', when: 'Oct 14, 11:20 AM', pinned: false, seen: 68, total: 74 },
];
const CLASSES = ['Grade 10 - Physics A', 'Grade 11 - Chemistry B'];

/** Stitch: "Teacher Announcements": compose a post for a class and see the recent ones with read counts. */
@Component({
  selector: 'app-teacher-announcements',
  imports: [Button, Icon, Select, SelectOption, Switch, TranslocoDirective],
  providers: [provideTranslocoScope('teacher')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'teacher.announcements'">
      <header><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></header>

      <form class="card cp-card" (submit)="$event.preventDefault(); post()">
        <div class="two">
          <div class="f"><span class="label" id="an-cls">{{ t('target') }}</span><app-select labelledBy="an-cls" [value]="target()" (valueChange)="target.set($event)"><app-option value="">{{ t('allClasses') }}</app-option>@for (c of classes; track c) { <app-option [value]="c">{{ c }}</app-option> }</app-select></div>
          <div class="f"><label class="label" for="an-title">{{ t('titleLabel') }}</label><input id="an-title" class="input" [placeholder]="t('titlePlaceholder')" [value]="title()" (input)="title.set($any($event.target).value)" /></div>
        </div>
        <div class="f"><label class="label" for="an-msg">{{ t('message') }}</label><textarea id="an-msg" class="input" rows="4" [placeholder]="t('messagePlaceholder')" [value]="text()" (input)="text.set($any($event.target).value)"></textarea></div>
        <div class="foot"><span class="cp-row"><app-switch [(checked)]="pin" [label]="t('pin')" /><app-icon name="star" [size]="16" /><span class="cp-title">{{ t('pin') }}</span></span><button appButton type="submit" [disabled]="!title().trim() || !text().trim()"><app-icon name="send" [size]="16" />{{ t('post') }}</button></div>
      </form>

      <div class="cp-row"><h2 class="card__title cp-row__main">{{ t('recent') }}</h2>
        <div class="cp-pills"><button type="button" class="cp-pill" [class.is-active]="filter() === ''" (click)="filter.set('')">{{ t('all') }}</button><button type="button" class="cp-pill" [class.is-active]="filter() === 'pinned'" (click)="filter.set('pinned')">{{ t('pinned') }}</button>@for (c of classes; track c) { <button type="button" class="cp-pill" [class.is-active]="filter() === c" (click)="filter.set(c)">{{ c.split(' - ')[1] }}</button> }</div></div>

      <ul class="list">
        @for (p of shown(); track p.id) {
          <li class="card cp-card">
            <div class="cp-row"><span class="chip" [class]="p.cls === 'All Classes' ? 'tone-neutral' : 'tone-primary'">{{ p.cls === 'All Classes' ? t('allClasses') : p.cls }}</span>@if (p.pinned) { <span class="chip tone-warning"><app-icon name="star" [size]="14" />{{ t('pinnedChip') }}</span> }<span class="cp-meta end">{{ p.when }}</span></div>
            <h3 class="card__title">{{ p.title }}</h3><p class="cp-muted">{{ p.text }}</p>
            <div class="cp-row foot2"><span class="seen"><app-icon name="eye" [size]="16" />{{ t('seen', { seen: p.seen, total: p.total }) }}</span><span class="end"><button type="button" class="row-action" [attr.aria-label]="t('pinToggle')" (click)="togglePin(p.id)"><app-icon name="star" [size]="14" /></button> <button type="button" class="row-action row-action--danger" [attr.aria-label]="t('delete')" (click)="remove(p.id)"><app-icon name="trash" [size]="14" /></button></span></div>
          </li>
        } @empty { <li class="card cp-empty">{{ t('empty') }}</li> }
      </ul>
    </ng-container>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .two { display: grid; grid-template-columns: 1fr 2fr; gap: 16px; }
    @container page (width < 640px) { .two { grid-template-columns: 1fr; } }
    .f { display: flex; flex-direction: column; gap: 6px; }
    .foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 16px; border-top: 1px solid var(--color-border-subtle); }
    .list { display: flex; flex-direction: column; gap: 16px; margin: 0; padding: 0; list-style: none; }
    .end { margin-inline-start: auto; }
    .foot2 { padding-top: 14px; border-top: 1px solid var(--color-border-subtle); }
    .seen { display: inline-flex; align-items: center; gap: 8px; color: var(--color-success-strong); font-size: var(--text-sm, 14px); }
  `,
})
export class Announcements {
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private async ok(): Promise<boolean> {
    const t = (k: string) => this.transloco.translate('common.confirm.' + k);
    return this.confirm.ask({ heading: t('deleteHeading'), text: t('deleteText'), confirmLabel: t('delete'), danger: true });
  }
  protected readonly classes = CLASSES;
  protected readonly posts = signal(POSTS);
  protected readonly target = signal('');
  protected readonly title = signal('');
  protected readonly text = signal('');
  protected readonly pin = signal(false);
  protected readonly filter = signal('');
  protected readonly shown = computed(() => this.posts().filter((p) => !this.filter() || (this.filter() === 'pinned' ? p.pinned : p.cls === this.filter())).sort((a, b) => Number(b.pinned) - Number(a.pinned)));
  protected post(): void {
    this.posts.update((all) => [{ id: Date.now(), cls: this.target() || 'All Classes', title: this.title().trim(), text: this.text().trim(), when: 'Just now', pinned: this.pin(), seen: 0, total: 28 }, ...all]);
    this.title.set(''); this.text.set(''); this.pin.set(false);
    this.toast.saved();
  }
  protected togglePin(id: number): void { this.posts.update((all) => all.map((p) => (p.id === id ? { ...p, pinned: !p.pinned } : p))); }
  protected async remove(id: number): Promise<void> {
    if (!(await this.ok())) return;
    this.posts.update((all) => all.filter((p) => p.id !== id));
    this.toast.deleted();
  }
}
