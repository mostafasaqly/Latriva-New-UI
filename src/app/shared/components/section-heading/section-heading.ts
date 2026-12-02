import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-section-heading',
  templateUrl: './section-heading.html',
  styleUrl: './section-heading.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.on-dark]': 'tone() === "dark"' },
})
export class SectionHeading {
  readonly badge = input<string>();
  /** Heading text. Use "\n" to force a line break. */
  readonly title = input.required<string>();
  readonly subtitle = input<string>();
  readonly headingId = input.required<string>();
  readonly tone = input<'light' | 'dark'>('light');
}
