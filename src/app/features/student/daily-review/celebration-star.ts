import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Smiling star with confetti (Session complete). Decorative. */
@Component({
  selector: 'app-celebration-star',
  template: `
    @for (bit of confetti; track $index) {
      <span class="bit" [class]="'bit--' + $index"></span>
    }
    <svg class="star" viewBox="0 0 100 100" fill="none">
      <polygon
        class="star__body"
        points="50,5 64,34 96,39 73,61 78,93 50,78 22,93 27,61 4,39 36,34"
        stroke-width="3"
        stroke-linejoin="round"
      />
      <ellipse class="star__face" cx="43" cy="48" rx="2" ry="2.6" />
      <ellipse class="star__face" cx="57" cy="48" rx="2" ry="2.6" />
      <path class="star__smile" d="M43 56q7 7 14 0" stroke-width="2.2" stroke-linecap="round" />
    </svg>
  `,
  styles: `
    :host {
      position: relative;
      display: grid;
      place-items: center;
      width: 176px;
      height: 144px;
    }

    .star {
      width: 112px;
      height: 112px;
      overflow: visible;
    }

    .star__body {
      fill: var(--color-warning);
      stroke: var(--color-warning-text);
    }

    .star__face {
      fill: var(--art-star-face);
    }

    .star__smile {
      stroke: var(--art-star-face);
    }

    .bit {
      position: absolute;
      width: 10px;
      height: 10px;
      border-radius: 2px;
    }

    .bit--0 {
      top: 40px;
      left: 12px;
      width: 12px;
      height: 12px;
      background: var(--color-success);
      transform: rotate(-18deg);
    }

    .bit--1 {
      top: 12px;
      left: 56px;
      border-radius: 50%;
      background: var(--color-warning);
    }

    .bit--2 {
      top: 16px;
      right: 56px;
      background: var(--color-success-strong);
      transform: rotate(45deg);
    }

    .bit--3 {
      top: 32px;
      right: 20px;
      width: 12px;
      height: 14px;
      background: var(--color-primary-accent);
      transform: rotate(15deg);
    }

    .bit--4 {
      bottom: 24px;
      left: 28px;
      border-radius: 50%;
      background: var(--art-confetti-orange);
    }

    .bit--5 {
      right: 28px;
      bottom: 28px;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: var(--color-accent-strong);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
})
export class CelebrationStar {
  protected readonly confetti = Array.from({ length: 6 });
}
