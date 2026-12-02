import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';

/**
 * The flashcard: one button with a question face and an answer face; pressing it flips the card
 * (3D turn, instant with reduced motion). The hidden face is removed from the accessibility tree.
 */
@Component({
  selector: 'app-flashcard-card',
  template: `
    <button
      #button
      type="button"
      class="card"
      [class.is-flipped]="flipped()"
      [attr.aria-label]="(flipped() ? back() : front()) + '. ' + flipLabel()"
      [attr.aria-describedby]="describedBy() || null"
      (click)="flip.emit()"
    >
      <span class="inner">
        @for (face of faces; track face) {
          @let isBack = face === 'back';
          <span class="face" [class.face--back]="isBack" [attr.aria-hidden]="isBack !== flipped()">
            <span class="face__top">
              <span class="face__source">{{ source() }}</span>
              <span class="face__pill">{{ isBack ? answerLabel() : questionLabel() }}</span>
            </span>
            <span class="face__text" [class.face__text--answer]="isBack" dir="auto">
              {{ isBack ? back() : front() }}
            </span>
            <span class="face__foot">{{ isBack ? backFoot() : frontFoot() }}</span>
          </span>
        }
      </span>
    </button>
  `,
  styleUrl: './flashcard-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FlashcardCard {
  private readonly button = viewChild.required<ElementRef<HTMLButtonElement>>('button');

  readonly front = input.required<string>();
  readonly back = input.required<string>();
  readonly source = input('');
  readonly flipped = input(false);
  readonly questionLabel = input.required<string>();
  readonly answerLabel = input.required<string>();
  readonly frontFoot = input('');
  readonly backFoot = input('');
  /** Action read after the card text ("Show answer" / "Show question"). */
  readonly flipLabel = input('');
  readonly describedBy = input('');

  readonly flip = output();

  protected readonly faces = ['front', 'back'] as const;

  focus(): void {
    this.button().nativeElement.focus();
  }
}
