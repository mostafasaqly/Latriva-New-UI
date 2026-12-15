import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { IconName } from '@shared/components/icon/icons';
import { ToastService } from '@shared/components/toast/toast.service';

type Lang = 'en' | 'ar';
type Mode = 'rich' | 'html';
interface Copy { subject: string; body: string }
interface Template { id: string; group: string; icon: IconName; en: Copy; ar: Copy }

const VARIABLES = ['{{student_name}}', '{{accuracy}}', '{{weak_chapters}}'];

const SEED: Template[] = [
  { id: 'welcome', group: 'onboarding', icon: 'mail',
    en: { subject: 'Welcome to Latriva, {{student_name}}!', body: 'Hi {{student_name}},\n\nWelcome to Latriva! Your account is ready. Start exploring your personalized learning path today.\n\nBest,\nThe Latriva Team' },
    ar: { subject: 'مرحبًا بك في لاتريفا يا {{student_name}}!', body: 'مرحبًا {{student_name}}،\n\nأهلًا بك في لاتريفا! حسابك جاهز. ابدأ رحلة التعلّم المخصصة لك اليوم.\n\nمع التحية،\nفريق لاتريفا' } },
  { id: 'verify', group: 'onboarding', icon: 'shield',
    en: { subject: 'Verify your Latriva account email', body: 'Hello {{student_name}},\n\nPlease click the link below to verify your email address and activate your Latriva account.\n\nThank you,\nLatriva Security' },
    ar: { subject: 'أكّد بريدك الإلكتروني في لاتريفا', body: 'مرحبًا {{student_name}}،\n\nيرجى الضغط على الرابط أدناه لتأكيد بريدك الإلكتروني وتفعيل حسابك في لاتريفا.\n\nشكرًا لك،\nأمن لاتريفا' } },
  { id: 'weekly_parent', group: 'academic', icon: 'chart',
    en: { subject: 'Weekly Progress Digest for {{student_name}} — {{accuracy}} Accuracy', body: 'Hello Parent,\n\nHere is the weekly learning summary for {{student_name}}.\n\nThis week, {{student_name}} achieved an overall accuracy of {{accuracy}} across completed quizzes and practice sessions.\n\nAreas recommended for review:\n• {{weak_chapters}}\n\nLog in to your Latriva Parent Dashboard to view detailed question-by-question insights and AI-recommended practice sets.\n\nBest regards,\nThe Latriva Academic Team' },
    ar: { subject: 'الملخص الأسبوعي لتقدّم {{student_name}} — دقة {{accuracy}}', body: 'عزيزي وليّ الأمر،\n\nإليك الملخص التعليمي الأسبوعي لـ {{student_name}}.\n\nحقق {{student_name}} هذا الأسبوع دقة إجمالية بلغت {{accuracy}} في الاختبارات وجلسات التدريب المكتملة.\n\nالمجالات الموصى بمراجعتها:\n• {{weak_chapters}}\n\nسجّل الدخول إلى لوحة وليّ الأمر في لاتريفا لعرض تحليل كل سؤال ومجموعات التدريب التي يقترحها الذكاء الاصطناعي.\n\nمع أطيب التحيات،\nالفريق الأكاديمي في لاتريفا' } },
  { id: 'weak_chapter', group: 'academic', icon: 'alert',
    en: { subject: 'Action Needed: {{student_name}} needs review in {{weak_chapters}}', body: 'Hello Parent,\n\nOur adaptive engine noticed {{student_name}} scored {{accuracy}} in {{weak_chapters}}.\n\nWe have queued a targeted 10-minute review session to help reinforce these concepts.\n\nBest regards,\nLatriva Academic Insights' },
    ar: { subject: 'إجراء مطلوب: {{student_name}} يحتاج إلى مراجعة {{weak_chapters}}', body: 'عزيزي وليّ الأمر،\n\nلاحظ نظامنا التكيّفي أن {{student_name}} حصل على {{accuracy}} في {{weak_chapters}}.\n\nجهّزنا جلسة مراجعة مركّزة مدتها 10 دقائق لتعزيز هذه المفاهيم.\n\nمع أطيب التحيات،\nرؤى لاتريفا الأكاديمية' } },
  { id: 'receipt', group: 'billing', icon: 'file',
    en: { subject: 'Your Latriva Payment Receipt', body: 'Hello,\n\nThank you for your payment. Your Latriva subscription is active.\n\nRegards,\nLatriva Billing' },
    ar: { subject: 'إيصال الدفع الخاص بك في لاتريفا', body: 'مرحبًا،\n\nشكرًا لك على الدفع. اشتراكك في لاتريفا فعّال.\n\nمع التحية،\nفواتير لاتريفا' } },
  { id: 'renewal', group: 'billing', icon: 'refresh',
    en: { subject: 'Your Latriva Subscription Renews Soon', body: 'Hello,\n\nThis is a friendly reminder that your Latriva subscription will renew automatically in 3 days.\n\nRegards,\nLatriva Billing' },
    ar: { subject: 'سيتجدد اشتراكك في لاتريفا قريبًا', body: 'مرحبًا،\n\nتذكير ودّي بأن اشتراكك في لاتريفا سيتجدد تلقائيًا خلال 3 أيام.\n\nمع التحية،\nفواتير لاتريفا' } },
];
const GROUPS = ['onboarding', 'academic', 'billing'];

/** Stitch: "Email & Notification Templates": grouped template list, EN/AR editor, variable chips, rich text / HTML body, test email. */
@Component({
  selector: 'app-admin-email-templates',
  imports: [Button, Icon, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.templates'">
      <header><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></header>

      <div class="layout">
        <section class="card list" [attr.aria-label]="t('listLabel')">
          <div class="list__head"><h2 class="card__title">{{ t('list') }}</h2><span class="chip chip--plain">{{ t('total', { n: items().length }) }}</span></div>
          @for (g of groups; track g) {
            <div class="group">
              <h3 class="group__title">{{ t('groups.' + g) }}</h3>
              @for (it of byGroup(g); track it.id) {
                <button type="button" class="item" [class.is-active]="it.id === activeId()" [attr.aria-current]="it.id === activeId() ? 'true' : null" (click)="pick(it.id)">
                  <app-icon [name]="it.icon" [size]="18" /><span class="item__name">{{ t('names.' + it.id) }}</span>
                  @if (it.id === activeId()) { <span class="dot" aria-hidden="true"></span> }
                </button>
              }
            </div>
          }
        </section>

        <section class="card editor">
          <div class="editor__head">
            <div><h2 class="card__title">{{ t('editor') }}</h2><p class="cp-meta">{{ t('editing', { name: t('names.' + activeId()) }) }}</p></div>
            <div class="seg" role="group" [attr.aria-label]="t('language')">
              <button type="button" class="seg__btn" [class.is-on]="lang() === 'en'" [attr.aria-pressed]="lang() === 'en'" (click)="lang.set('en')">English</button>
              <button type="button" class="seg__btn" [class.is-on]="lang() === 'ar'" [attr.aria-pressed]="lang() === 'ar'" (click)="lang.set('ar')">العربية</button>
            </div>
          </div>

          <div class="field">
            <label class="label" for="et-subject">{{ t('subject') }}</label>
            <input id="et-subject" class="input" [dir]="dir()" [value]="copy().subject" (input)="setSubject($any($event.target).value)" />
          </div>

          <div class="field">
            <div class="row"><span class="label">{{ t('variables') }}</span><span class="cp-meta">{{ t('variablesHint') }}</span></div>
            <div class="vars">
              @for (v of variables; track v) { <button type="button" class="var" (click)="insert(v)"><app-icon name="bullets" [size]="14" />{{ v }}</button> }
            </div>
          </div>

          <div class="field">
            <div class="row">
              <label class="label" for="et-body">{{ t('bodyLabel') }}</label>
              <div class="seg seg--sm" role="group" [attr.aria-label]="t('mode')">
                <button type="button" class="seg__btn" [class.is-on]="mode() === 'rich'" [attr.aria-pressed]="mode() === 'rich'" (click)="mode.set('rich')">{{ t('rich') }}</button>
                <button type="button" class="seg__btn" [class.is-on]="mode() === 'html'" [attr.aria-pressed]="mode() === 'html'" (click)="mode.set('html')">{{ t('html') }}</button>
              </div>
            </div>
            <div class="editor-box">
              <div class="toolbar" role="toolbar" [attr.aria-label]="t('format')">
                <button type="button" class="tool" [attr.aria-label]="t('bold')" [title]="t('bold')" (click)="wrap('b')"><b>B</b></button>
                <button type="button" class="tool" [attr.aria-label]="t('italic')" [title]="t('italic')" (click)="wrap('i')"><i>I</i></button>
                <button type="button" class="tool" [attr.aria-label]="t('underline')" [title]="t('underline')" (click)="wrap('u')"><u>U</u></button>
                <span class="sep" aria-hidden="true"></span>
                <button type="button" class="tool" [attr.aria-label]="t('bullet')" [title]="t('bullet')" (click)="bullet()"><app-icon name="list" [size]="16" /></button>
                <button type="button" class="tool" [attr.aria-label]="t('link')" [title]="t('link')" (click)="linkIt()"><app-icon name="link" [size]="16" /></button>
              </div>
              <textarea id="et-body" #body class="area" rows="11" [class.is-mono]="mode() === 'html'" [dir]="dir()" [value]="copy().body" (input)="setBody($any($event.target).value)"></textarea>
            </div>
          </div>

          <div class="actions">
            <button appButton variant="soft" type="button" (click)="sendTest()"><app-icon name="send" [size]="16" />{{ t('sendTest') }}</button>
            <button appButton type="button" (click)="save()"><app-icon name="check" [size]="16" />{{ t('save') }}</button>
          </div>
        </section>
      </div>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .label { font-size: 14px; font-weight: 500; color: var(--color-text); }
    .layout { display: grid; gap: 24px; align-items: start; }
    @container page (min-width: 900px) { .layout { grid-template-columns: minmax(240px, 1fr) minmax(0, 2fr); } }
    .list { display: flex; flex-direction: column; gap: 20px; padding: 20px; }
    .list__head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .group { display: flex; flex-direction: column; gap: 4px; }
    .group__title { margin: 0 0 4px; padding-inline: 12px; font-size: var(--text-xs, 12px); font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; color: var(--color-text-muted); }
    .item { display: flex; align-items: center; gap: 10px; width: 100%; padding: 10px 12px; border: 0; border-radius: var(--radius-lg); background: transparent; color: var(--color-text-muted); font: inherit; font-weight: 500; text-align: start; cursor: pointer; }
    .item:hover { background: var(--color-surface-muted); color: var(--color-text); }
    .item.is-active { background: var(--color-primary-soft, var(--color-surface-muted)); color: var(--color-primary); font-weight: 600; }
    .item__name { flex: 1; min-width: 0; }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--color-primary); }
    .editor { display: flex; flex-direction: column; gap: 20px; padding: 24px; }
    .editor__head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; padding-block-end: 20px; border-block-end: 1px solid var(--color-border); }
    .editor__head .card__title { margin: 0; }
    .field { display: flex; flex-direction: column; gap: 8px; }
    .row { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    .seg { display: inline-flex; gap: 2px; padding: 4px; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface-muted); }
    .seg__btn { padding: 6px 14px; border: 0; border-radius: var(--radius-md, 6px); background: transparent; color: var(--color-text-muted); font: inherit; font-size: 13px; font-weight: 500; cursor: pointer; }
    .seg--sm .seg__btn { padding: 4px 10px; font-size: 12px; }
    .seg__btn.is-on { background: var(--color-surface); color: var(--color-text); box-shadow: var(--shadow-sm, 0 1px 2px rgb(0 0 0 / 0.08)); }
    .vars { display: flex; flex-wrap: wrap; gap: 8px; }
    .var { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border: 0; border-radius: 999px; background: var(--color-primary-soft, var(--color-surface-muted)); color: var(--color-primary); font: inherit; font-size: 12px; font-weight: 500; cursor: pointer; }
    .var:hover { filter: brightness(0.96); }
    .editor-box { border: 1px solid var(--color-border); border-radius: var(--radius-lg); overflow: hidden; background: var(--color-surface); }
    .editor-box:focus-within { border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 20%, transparent); }
    .toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; padding: 8px 12px; background: var(--color-surface-muted); border-block-end: 1px solid var(--color-border); }
    .tool { display: inline-grid; place-items: center; min-width: 30px; height: 30px; padding: 0 6px; border: 0; border-radius: 6px; background: transparent; color: var(--color-text-muted); font: inherit; cursor: pointer; }
    .tool:hover { background: var(--color-border); color: var(--color-text); }
    .sep { width: 1px; height: 16px; margin-inline: 4px; background: var(--color-border); }
    .area { display: block; width: 100%; padding: 16px; border: 0; outline: 0; resize: vertical; background: transparent; color: var(--color-text); font: inherit; line-height: 1.6; }
    .area.is-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 13px; }
    .actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 12px; padding-block-start: 16px; border-block-start: 1px solid var(--color-border); }
  `,
})
export class EmailTemplates {
  private readonly toast = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  protected readonly groups = GROUPS;
  protected readonly variables = VARIABLES;
  protected readonly items = signal<Template[]>(structuredClone(SEED));
  protected readonly activeId = signal('weekly_parent');
  protected readonly lang = signal<Lang>('en');
  protected readonly mode = signal<Mode>('rich');
  protected readonly active = computed(() => this.items().find((i) => i.id === this.activeId()) ?? this.items()[0]);
  protected readonly copy = computed(() => this.active()[this.lang()]);
  protected readonly dir = computed(() => (this.lang() === 'ar' ? 'rtl' : 'ltr'));

  protected byGroup(g: string): Template[] { return this.items().filter((i) => i.group === g); }
  protected pick(id: string): void { this.activeId.set(id); }

  private patch(p: Partial<Copy>): void {
    const id = this.activeId(); const lang = this.lang();
    this.items.update((l) => l.map((i) => (i.id === id ? { ...i, [lang]: { ...i[lang], ...p } } : i)));
  }
  protected setSubject(v: string): void { this.patch({ subject: v }); }
  protected setBody(v: string): void { this.patch({ body: v }); }

  private area(): HTMLTextAreaElement | null { return document.getElementById('et-body') as HTMLTextAreaElement | null; }
  private splice(make: (sel: string) => string): void {
    const ta = this.area(); if (!ta) return;
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const ins = make(value.slice(s, e));
    const next = value.slice(0, s) + ins + value.slice(e);
    this.setBody(next);
    ta.value = next; ta.focus(); ta.selectionStart = ta.selectionEnd = s + ins.length;
  }
  protected insert(v: string): void { this.splice(() => v); }
  protected wrap(tag: 'b' | 'i' | 'u'): void {
    if (this.mode() === 'html') this.splice((sel) => `<${tag}>${sel}</${tag}>`);
    else { const m = tag === 'b' ? '**' : tag === 'i' ? '_' : '__'; this.splice((sel) => `${m}${sel}${m}`); }
  }
  protected bullet(): void { this.splice((sel) => (this.mode() === 'html' ? `<ul>\n  <li>${sel}</li>\n</ul>` : `• ${sel}`)); }
  protected linkIt(): void { this.splice((sel) => (this.mode() === 'html' ? `<a href="https://">${sel || 'link'}</a>` : `[${sel || 'link'}](https://)`)); }

  protected sendTest(): void { this.toast.show(this.transloco.translate('admin.templates.testSent', { email: 'admin@latriva.edu' })); }
  protected save(): void { this.toast.saved(); }
}
