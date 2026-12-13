import { ChangeDetectionStrategy, Component, computed, signal, inject } from '@angular/core';
import { ConfirmService } from '@shared/components/toast/confirm.service';
import { ToastService } from '@shared/components/toast/toast.service';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';
import { Tabs } from '@shared/components/tabs/tabs';

interface Assign { id: number; cls: string; book: string; subject: string; total: number; visible: number }
const DATA: Assign[] = [
  { id: 1, cls: 'g10', book: 'Physics Fundamentals', subject: 'Physics', total: 12, visible: 12 },
  { id: 2, cls: 'g10', book: 'Mathematics: Calculus I', subject: 'Math', total: 10, visible: 6 },
  { id: 3, cls: 'g10', book: 'Organic Chemistry Basics', subject: 'Chemistry', total: 14, visible: 14 },
  { id: 4, cls: 'g11', book: 'Advanced Chemistry', subject: 'Chemistry', total: 16, visible: 9 },
  { id: 5, cls: 'g11', book: 'Cell Biology', subject: 'Biology', total: 8, visible: 8 },
  { id: 6, cls: 'g12', book: 'Calculus II', subject: 'Math', total: 12, visible: 3 },
];

/** Stitch: "Book Assignment to Class": which books each class sees and how many chapters are unlocked. */
@Component({
  selector: 'app-teacher-book-assignment',
  imports: [Button, Icon, ProgressBar, Tabs, TranslocoDirective],
  providers: [provideTranslocoScope('teacher')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'teacher.bookAssign'">
      <header class="cp-head"><div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <div class="cp-head__actions"><button appButton type="button" (click)="assign()"><app-icon name="plus" [size]="18" />{{ t('assign') }}</button></div></header>
      <app-tabs [items]="tabItems(t)" [(value)]="cls" [label]="t('title')" controls="ba-panel" />
      <div id="ba-panel" role="tabpanel" class="cp-grid" style="--cp-cols: 3">
        @for (a of shown(); track a.id) {
          <article class="card cp-card">
            <div class="cp-row"><span class="icon-tile tone-primary"><app-icon name="book" [size]="20" /></span><span class="chip end" [class]="a.visible === a.total ? 'tone-success' : 'tone-warning'">{{ a.visible === a.total ? t('active') : t('partial') }}</span></div>
            <div><h2 class="card__title">{{ a.book }}</h2><p class="cp-meta">{{ a.subject }}</p></div>
            <p class="cp-row"><span class="cp-muted cp-row__main">{{ t('chapters', { visible: a.visible, total: a.total }) }}</span></p>
            <app-progress-bar [value]="(a.visible / a.total) * 100" [tone]="a.visible === a.total ? 'success' : 'warning'" [label]="a.book" />
            <div class="cp-row foot"><button appButton variant="soft" size="sm" type="button" (click)="more(a.id)"><app-icon name="eye" [size]="16" />{{ t('manage') }}</button><button appButton variant="outline-danger" size="sm" type="button" (click)="unassign(a.id)">{{ t('unassign') }}</button></div>
          </article>
        } @empty { <p class="card cp-empty">{{ t('empty') }}</p> }
      </div>
    </ng-container>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .end { margin-inline-start: auto; }
    .foot { padding-top: 14px; border-top: 1px solid var(--color-border-subtle); }
  `,
})
export class BookAssignment {
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private async ok(): Promise<boolean> {
    const t = (k: string) => this.transloco.translate('common.confirm.' + k);
    return this.confirm.ask({ heading: t('deleteHeading'), text: t('deleteText'), confirmLabel: t('delete'), danger: true });
  }
  protected readonly cls = signal('g10');
  protected readonly items = signal(DATA);
  protected readonly shown = computed(() => this.items().filter((a) => a.cls === this.cls()));
  protected tabItems(t: (k: string) => string) {
    return ['g10', 'g11', 'g12'].map((value) => ({ value, label: t('classes.' + value), count: this.items().filter((a) => a.cls === value).length }));
  }
  protected more(id: number): void { this.items.update((l) => l.map((a) => (a.id === id ? { ...a, visible: Math.min(a.total, a.visible + 2) } : a))); }
  protected async unassign(id: number): Promise<void> {
    if (!(await this.ok())) return;
    this.items.update((l) => l.filter((a) => a.id !== id));
    this.toast.deleted();
  }
  protected assign(): void { this.items.update((l) => [...l, { id: Date.now(), cls: this.cls(), book: 'Physics Fundamentals II', subject: 'Physics', total: 10, visible: 0 }]); }
}
