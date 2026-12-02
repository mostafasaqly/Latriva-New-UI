import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Decorative art of the auth brand panel: quiz card, chat bubble, flashcard, open book, plant. */
@Component({
  selector: 'app-auth-illustration',
  template: `
    <svg class="sparkle" viewBox="0 0 24 24"><path d="M12 2l2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8z" /></svg>

    <div class="bubble">
      <span></span><span></span><span></span>
    </div>

    <div class="quiz">
      <div class="quiz__row">
        <span class="quiz__check">
          <svg viewBox="0 0 20 20"><path d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0z" /></svg>
        </span>
        <span class="line line--muted" style="width: 64px"></span>
      </div>
      <span class="line line--success"></span>
      <span class="line line--muted" style="width: 80%"></span>
    </div>

    <div class="sticky">
      <span class="sticky__dot"><span></span></span>
      <span class="line line--ink"></span>
      <span class="line line--ink-soft" style="width: 66%"></span>
    </div>

    <div class="plant">
      <span class="plant__leaf"></span>
      <span class="plant__leaf plant__leaf--dark"></span>
      <span class="plant__pot"></span>
    </div>

    <span class="glow"></span>

    <div class="book">
      @for (page of pages; track $index) {
        <div class="book__page">
          @for (width of page; track $index) {
            <span class="line line--page" [style.width.%]="width" [style.opacity]="opacity[$index]"></span>
          }
        </div>
      }
    </div>
  `,
  styles: `
    :host {
      position: relative;
      display: block;
      width: 360px;
      max-width: 100%;
      height: 310px;
    }

    .line {
      display: block;
      height: 8px;
      border-radius: var(--radius-pill);
    }

    .sparkle {
      position: absolute;
      top: 144px;
      inset-inline-start: 4px;
      width: 28px;
      height: 28px;
      fill: var(--art-sparkle);
      filter: drop-shadow(var(--shadow-md));
    }

    .bubble {
      position: absolute;
      top: -4px;
      inset-inline-start: 112px;
      z-index: 2;
      display: flex;
      gap: 8px;
      padding: 12px 20px;
      border-radius: var(--radius-lg);
      background: var(--color-surface);
      box-shadow: var(--shadow-lg);
      transform: rotate(-1deg);

      span {
        width: 10px;
        height: 10px;
        border-radius: var(--radius-pill);
        background: var(--art-dot);
      }

      &::after {
        content: '';
        position: absolute;
        bottom: -6px;
        inset-inline-start: 24px;
        width: 12px;
        height: 12px;
        background: var(--color-surface);
        transform: rotate(45deg);
      }
    }

    .quiz {
      position: absolute;
      top: 32px;
      inset-inline-start: 8px;
      z-index: 1;
      display: flex;
      flex-direction: column;
      gap: 6px;
      width: 144px;
      padding: 16px;
      border-radius: var(--radius-lg);
      background: var(--color-surface);
      box-shadow: var(--shadow-elevated);
      transform: rotate(-6deg);
    }

    .quiz__row {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 4px;
    }

    .quiz__check {
      display: grid;
      place-items: center;
      width: 20px;
      height: 20px;
      border-radius: var(--radius-pill);
      background: var(--color-success-soft-border);

      svg {
        width: 14px;
        height: 14px;
        fill: var(--color-success-strong);
      }
    }

    .line--muted {
      background: var(--color-surface-sunken);
    }

    .line--success {
      height: 10px;
      background: var(--color-success);
    }

    .sticky {
      position: absolute;
      top: 40px;
      inset-inline-end: 12px;
      z-index: 1;
      display: flex;
      flex-direction: column;
      gap: 6px;
      width: 128px;
      padding: 16px;
      border: 1px solid var(--art-sticky-border);
      border-radius: var(--radius-lg);
      background: var(--art-sticky);
      box-shadow: var(--shadow-elevated);
    }

    .sticky__dot {
      display: grid;
      place-items: center;
      width: 28px;
      height: 28px;
      margin-bottom: 2px;
      border-radius: var(--radius-pill);
      background: rgb(245 158 11 / 20%);

      span {
        width: 12px;
        height: 12px;
        border-radius: var(--radius-pill);
        background: var(--art-sticky-ink);
      }
    }

    .line--ink {
      height: 10px;
      background: var(--art-sticky-ink);
      opacity: 0.9;
    }

    .line--ink-soft {
      background: rgb(180 83 9 / 40%);
    }

    .plant {
      position: absolute;
      bottom: 40px;
      inset-inline-end: 8px;
      z-index: 2;
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .plant__leaf {
      width: 20px;
      height: 32px;
      border-radius: var(--radius-pill);
      background: var(--art-leaf);
    }

    .plant__leaf--dark {
      width: 16px;
      height: 28px;
      margin-top: -24px;
      margin-inline-start: 8px;
      background: var(--art-leaf-dark);
    }

    .plant__pot {
      width: 36px;
      height: 24px;
      margin-top: 4px;
      border-radius: var(--radius-input);
      background: var(--art-pot);
      box-shadow: var(--shadow-sm);
    }

    .glow {
      position: absolute;
      bottom: 28px;
      inset-inline-start: calc(50% - 128px);
      width: 256px;
      height: 64px;
      border-radius: var(--radius-pill);
      background: rgb(255 255 255 / 20%);
      filter: blur(24px);
    }

    .book {
      position: absolute;
      bottom: 24px;
      inset-inline-start: calc(50% - 144px);
      z-index: 1;
      display: flex;
      width: 288px;
      height: 144px;
      overflow: hidden;
      border: 1px solid var(--color-primary-soft-border);
      border-radius: var(--radius-lg);
      background: var(--color-surface);
      filter: drop-shadow(var(--shadow-art-book));
    }

    .book__page {
      display: flex;
      flex: 1;
      flex-direction: column;
      justify-content: center;
      gap: 10px;
      padding: 16px;
      background: linear-gradient(to right, var(--color-surface-muted), var(--color-surface));

      & + & {
        border-inline-start: 1px solid rgb(224 231 255 / 60%);
        background: linear-gradient(to left, var(--color-surface-muted), var(--color-surface));
      }
    }

    .line--page {
      background: var(--art-page-line);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
})
export class AuthIllustration {
  /** Line widths (%) of the two open-book pages. */
  protected readonly pages = [
    [80, 100, 75, 66],
    [75, 100, 83, 50],
  ];
  protected readonly opacity = [0.7, 0.5, 0.5, 0.4];
}
