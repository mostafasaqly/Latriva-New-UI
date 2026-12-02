import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Soft background shapes behind the Daily Review screens (decorative only). */
@Component({
  selector: 'app-review-ambient',
  template: `
    <span class="glow glow--start"></span>
    <span class="glow glow--end"></span>
    <span class="chip"></span>
    <span class="dot"></span>
  `,
  styleUrl: './review-ambient.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
})
export class ReviewAmbient {}
