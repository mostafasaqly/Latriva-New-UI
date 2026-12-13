import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Avatar } from '@shared/components/avatar/avatar';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Tabs } from '@shared/components/tabs/tabs';

interface Chat { id: number; name: string; sub: string; group: 'parents' | 'students'; last: string; time: string; unread: number; log: { mine: boolean; text: string; time: string }[] }
const CHATS: Chat[] = [
  { id: 1, name: 'Mr. & Mrs. Hassan', sub: 'Parent of Omar Hassan', group: 'parents', last: 'Thank you, we will review the plan tonight.', time: '10:42', unread: 2, log: [
    { mine: false, text: 'Hello, could you tell us how Omar is doing in Physics?', time: '10:30' }, { mine: true, text: 'Omar is struggling with Kinematics. I assigned a short practice set.', time: '10:36' }, { mine: false, text: 'Thank you, we will review the plan tonight.', time: '10:42' }] },
  { id: 2, name: 'Mrs. Khaled', sub: 'Parent of Sara Khaled', group: 'parents', last: 'Is there extra practice available?', time: 'Yesterday', unread: 0, log: [{ mine: false, text: 'Is there extra practice available?', time: '16:10' }] },
  { id: 3, name: 'Layla Al-Mansoor', sub: 'Grade 10 – Physics A', group: 'students', last: 'Could you check my last answer?', time: '09:15', unread: 1, log: [{ mine: false, text: 'Could you check my last answer?', time: '09:15' }] },
  { id: 4, name: 'Youssef Adel', sub: 'Grade 12 – Math', group: 'students', last: 'Thanks!', time: 'Mon', unread: 0, log: [{ mine: true, text: 'Great work on the integrals quiz.', time: '12:00' }, { mine: false, text: 'Thanks!', time: '12:05' }] },
];

/** Stitch: "Messages" (teacher) and "Parent Messages with Teachers": one conversation screen for both roles. */
@Component({
  selector: 'app-messages',
  imports: [Avatar, Button, Icon, Tabs, TranslocoDirective],
  providers: [provideTranslocoScope('teacher')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'teacher.messages'">
      <header><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t(parent ? 'subtitleParent' : 'subtitle') }}</p></header>
      <div class="box card">
        <aside class="side">
          @if (!parent) { <app-tabs [items]="tabItems(t)" [(value)]="group" [label]="t('title')" controls="msg-list" /> }
          <ul id="msg-list" class="list">
            @for (c of shown(); track c.id) {
              <li><button type="button" class="item" [class.is-active]="c.id === openId()" (click)="openId.set(c.id)"><app-avatar [name]="c.name" /><span class="item__main"><span class="cp-title">{{ c.name }}</span><span class="cp-meta line">{{ c.last }}</span></span><span class="item__end"><span class="cp-meta">{{ c.time }}</span>@if (c.unread) { <span class="chip tone-primary">{{ c.unread }}</span> }</span></button></li>
            }
          </ul>
        </aside>
        <section class="thread">
          @if (current(); as c) {
            <header class="thread__head"><app-avatar [name]="c.name" /><div><p class="cp-title">{{ c.name }}</p><p class="cp-meta">{{ c.sub }}</p></div></header>
            <div class="log" aria-live="polite">@for (m of c.log; track $index) { <p class="bubble" [class.is-mine]="m.mine">{{ m.text }}<span class="cp-meta">{{ m.time }}</span></p> }</div>
            <form class="compose" (submit)="$event.preventDefault(); send(box.value); box.value = ''">
              <input #box class="input" [placeholder]="t('placeholder')" [attr.aria-label]="t('placeholder')" />
              <button appButton type="submit"><app-icon name="send" [size]="16" class="flip-rtl" />{{ t('send') }}</button>
            </form>
          } @else { <p class="cp-empty">{{ t('empty') }}</p> }
        </section>
      </div>
    </ng-container>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .box { display: grid; grid-template-columns: 340px minmax(0, 1fr); min-height: 520px; padding: 0; overflow: hidden; }
    @container page (width < 760px) { .box { grid-template-columns: minmax(0, 1fr); min-height: 0; } .side { max-height: 280px; overflow-y: auto; border-inline-end: 0; border-block-end: 1px solid var(--color-border-subtle); } .thread { min-height: 420px; } }
    .side { min-width: 0; display: flex; flex-direction: column; gap: 8px; padding: 12px; border-inline-end: 1px solid var(--color-border-subtle); }
    .list { display: flex; flex-direction: column; gap: 4px; margin: 0; padding: 0; list-style: none; }
    .item { display: flex; width: 100%; min-width: 0; box-sizing: border-box; align-items: center; gap: 12px; padding: 10px; border: 0; border-radius: var(--radius-lg); background: transparent; text-align: start; cursor: pointer; color: inherit; }
    .item:hover, .item.is-active { background: var(--color-surface-muted); }
    .item__main { display: flex; flex: 1; flex-direction: column; min-width: 0; }
    .line { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .item__end { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
    .thread { display: flex; flex-direction: column; min-width: 0; }
    .thread__head { display: flex; align-items: center; gap: 12px; padding: 16px; border-bottom: 1px solid var(--color-border-subtle); }
    .log { display: flex; flex: 1; flex-direction: column; gap: 12px; padding: 16px; overflow-y: auto; }
    .bubble { display: flex; flex-direction: column; gap: 4px; max-width: 70%; padding: 10px 14px; border-radius: var(--radius-lg); background: var(--color-surface-muted); align-self: flex-start; }
    .bubble.is-mine { align-self: flex-end; background: var(--color-primary); color: var(--color-text-inverse); .cp-meta { color: inherit; opacity: .8; } }
    .compose { display: flex; gap: 12px; padding: 16px; border-top: 1px solid var(--color-border-subtle); .input { flex: 1; } }
  `,
})
export class Messages {
  protected readonly parent = inject(Router).url.startsWith('/parent');
  protected readonly group = signal<string>('parents');
  protected readonly chats = signal<Chat[]>(this.parent ? CHATS.filter((c) => c.group === 'parents').map((c, i) => ({ ...c, name: ['Ms. Sara Mansour', 'Mr. Adam Rafat'][i] ?? c.name, sub: 'Physics' })) : CHATS);
  protected readonly openId = signal(1);
  protected readonly shown = computed(() => (this.parent ? this.chats() : this.chats().filter((c) => c.group === this.group())));
  protected readonly current = computed(() => this.chats().find((c) => c.id === this.openId()));
  protected tabItems(t: (k: string) => string) {
    return ['parents', 'students'].map((value) => ({ value, label: t('tabs.' + value), count: this.chats().filter((c) => c.group === value).length }));
  }
  protected send(text: string): void {
    if (!text.trim()) return;
    this.chats.update((l) => l.map((c) => (c.id === this.openId() ? { ...c, last: text, log: [...c.log, { mine: true, text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }] } : c)));
  }
}
