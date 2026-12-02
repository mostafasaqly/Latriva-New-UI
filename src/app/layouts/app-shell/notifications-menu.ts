import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { ROLE_HOME, Role } from '@core/auth/role';
import {
  AppNotification,
  NotificationKind,
  NotificationsService,
} from '@core/data/notifications.service';
import { Icon } from '@shared/components/icon/icon';
import { IconName } from '@shared/components/icon/icons';
import { RelativeTimePipe } from '@shared/pipes/relative-time.pipe';
import { Tone } from '@shared/utils/tone';

const LOOK: Readonly<Record<NotificationKind, { icon: IconName; tone: Tone }>> = {
  review: { icon: 'calendar', tone: 'success' },
  weakChapter: { icon: 'alert', tone: 'warning' },
  report: { icon: 'chart', tone: 'primary' },
  usage: { icon: 'card', tone: 'violet' },
  linkRequest: { icon: 'link', tone: 'info' },
  studentAlert: { icon: 'users', tone: 'warning' },
  payment: { icon: 'wallet', tone: 'success' },
};

/** Bell in the top bar and its dropdown: newest first, unread marked, "Mark all as read". */
@Component({
  selector: 'app-notifications-menu',
  imports: [TranslocoDirective, Icon, RelativeTimePipe],
  templateUrl: './notifications-menu.html',
  styleUrl: './notifications-menu.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'close()',
    '(document:click)': 'closeOnOutsideClick($event)',
  },
})
export class NotificationsMenu {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly router = inject(Router);
  protected readonly notifications = inject(NotificationsService);

  readonly role = input.required<Role>();

  protected readonly look = LOOK;
  protected readonly open = signal(false);

  protected openItem(item: AppNotification): void {
    this.notifications.markRead(item.id);
    this.open.set(false);
    void this.router.navigateByUrl(`${ROLE_HOME[this.role()]}/${item.path}`);
  }

  protected close(): void {
    if (!this.open()) return;
    this.open.set(false);
    this.host.nativeElement.querySelector<HTMLElement>('.bell')?.focus();
  }

  protected closeOnOutsideClick(event: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node))
      this.open.set(false);
  }
}
