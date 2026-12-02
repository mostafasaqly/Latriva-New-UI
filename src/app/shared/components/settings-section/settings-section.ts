import { ChangeDetectionStrategy, Component, input } from '@angular/core';

let nextId = 0;

/**
 * One settings card (Stitch "Settings"): title, optional description, an optional control on the
 * end side (`[sectionAction]`, e.g. a language switch) and the body.
 *   <section appSettingsSection heading="Language" description="…">
 *     <app-segmented sectionAction … />
 *   </section>
 */
@Component({
  selector: 'section[appSettingsSection]',
  template: `
    <header class="head">
      <div class="head__text">
        <h2 class="title" [id]="id">{{ heading() }}</h2>
        @if (description()) {
          <p class="description">{{ description() }}</p>
        }
      </div>
      <ng-content select="[sectionAction]" />
    </header>
    <ng-content />
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      display: block;
      padding: 24px;

      @container page (width < 520px) {
        padding: 20px 16px;
      }
    }

    .head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px 16px;
    }

    .head__text {
      min-width: 0;
    }

    .title {
      @include mx.type(base, bold);
      color: var(--color-text);
    }

    .description {
      @include mx.type(xs);
      margin-top: 4px;
      color: var(--color-text-muted);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'card', '[attr.aria-labelledby]': 'id' },
})
export class SettingsSection {
  readonly heading = input.required<string>();
  readonly description = input<string>();

  protected readonly id = `settings-section-${nextId++}`;
}
