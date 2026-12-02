import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../icon/icon';
import { IconName } from '../icon/icons';
import { Tone } from '../../utils/tone';

/** Shortcut tile: solid icon tile, title and one line of text; the whole card is a link. */
@Component({
  selector: 'app-action-card',
  imports: [RouterLink, Icon],
  template: `
    <a class="card action" [routerLink]="link()">
      <span class="icon-tile icon-tile--solid" [class]="'tone-' + tone()">
        <app-icon [name]="icon()" [size]="16" [filled]="filledIcon()" />
      </span>
      <span class="title">{{ title() }}</span>
      <span class="text">{{ text() }}</span>
    </a>
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      display: block;
      min-width: 0;
    }

    .action {
      display: flex;
      flex-direction: column;
      height: 100%;
      padding: 16px;
      transition: box-shadow var(--duration-fast) var(--ease-standard);

      &:hover {
        box-shadow: var(--shadow-md);
      }

      &:focus-visible {
        outline: none;
        box-shadow: var(--ring-focus);
      }
    }

    .icon-tile {
      margin-bottom: 12px;
    }

    .title {
      @include mx.type(sm, bold);
      margin-bottom: 2px;
      color: var(--color-text);
    }

    .text {
      @include mx.type(xs);
      color: var(--color-text-muted);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActionCard {
  readonly icon = input.required<IconName>();
  readonly filledIcon = input(false);
  readonly tone = input<Tone>('primary');
  readonly title = input.required<string>();
  readonly text = input.required<string>();
  readonly link = input.required<string | readonly unknown[]>();
}
