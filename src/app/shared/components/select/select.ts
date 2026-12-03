import {
  afterEveryRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Icon } from '../icon/icon';

let nextId = 0;

/** Values are compared loosely by text, so `10` matches `'10'` (route params, native-like inputs). */
function sameValue(a: unknown, b: unknown): boolean {
  return a === b || (a != null && b != null && String(a) === String(b));
}

/**
 * Dropdown used everywhere instead of the native `<select>`, so the open list matches the design
 * system. Select-only combobox (WAI-ARIA): the button shows the choice, the list opens in the top
 * layer (never clipped by drawers, dialogs or cards) and flips above when there is no room below.
 * Keys: arrows, Home / End, Enter / Space, Escape, Tab, and type-ahead.
 *
 * Works with forms (`formControlName`, `ngModel`) or alone (`[value]` + `(valueChange)`):
 *   <label class="label" for="plan">Plan</label>
 *   <app-select inputId="plan" [value]="plan()" (valueChange)="plan.set($event)">
 *     <app-option value="">All plans</app-option>
 *     @for (p of plans; track p) { <app-option [value]="p">{{ p }}</app-option> }
 *   </app-select>
 * `variant="inline"`: small pill trigger for toolbars (chat header).
 */
@Component({
  selector: 'app-select',
  imports: [Icon],
  template: `
    <button
      #trigger
      type="button"
      class="trigger"
      role="combobox"
      aria-haspopup="listbox"
      [id]="triggerId()"
      [disabled]="isDisabled()"
      [attr.aria-expanded]="open()"
      [attr.aria-controls]="listId"
      [attr.aria-activedescendant]="open() ? activeOption()?.id : null"
      [attr.aria-label]="label() || null"
      [attr.aria-labelledby]="labelledBy() || null"
      [attr.aria-describedby]="describedBy() || null"
      [attr.aria-invalid]="invalid() || null"
      (click)="toggle()"
      (keydown)="onKeydown($event)"
      (blur)="onBlur()"
    >
      <span class="trigger__text" [class.is-placeholder]="!selectedLabel()">
        {{ selectedLabel() || placeholder() }}
      </span>
      <app-icon
        class="trigger__icon"
        name="chevron-down"
        [size]="variant() === 'inline' ? 12 : 16"
      />
    </button>
    <div
      #list
      popover="manual"
      class="list"
      role="listbox"
      tabindex="-1"
      [id]="listId"
      [attr.aria-labelledby]="labelledBy() || triggerId()"
      (mousedown)="$event.preventDefault()"
    >
      <ng-content />
    </div>
  `,
  styleUrl: './select.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => Select), multi: true }],
  host: {
    '[class.select--inline]': "variant() === 'inline'",
    '[class.is-open]': 'open()',
    '[class.is-invalid]': 'invalid()',
  },
})
export class Select<T = unknown> implements ControlValueAccessor {
  /** The chosen value; its type comes from the `[value]` binding. */
  readonly value = model<T>(undefined as T);
  /** Id of the trigger button, for `<label for>`. */
  readonly inputId = input<string>();
  readonly placeholder = input('');
  readonly variant = input<'field' | 'inline'>('field');
  /** Accessible name when there is no `<label for>`. */
  readonly label = input<string>();
  readonly labelledBy = input<string>();
  readonly describedBy = input<string | null>();
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly uid = `select-${nextId++}`;
  protected readonly listId = `${this.uid}-list`;
  protected readonly triggerId = computed(() => this.inputId() ?? `${this.uid}-trigger`);

  private readonly options = contentChildren(
    forwardRef(() => SelectOption),
    { descendants: true },
  );
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  protected readonly open = signal(false);
  private readonly activeIndex = signal(-1);
  private readonly formDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  readonly activeOption = computed(() => this.options()[this.activeIndex()]);
  private readonly selectedIndex = computed(() =>
    this.options().findIndex((o) => sameValue(o.value(), this.value())),
  );
  /** Text of the chosen option, read after each render (it is projected, and may be translated). */
  protected readonly selectedLabel = signal('');

  private onChange: (value: T) => void = () => {};
  private onTouched: () => void = () => {};
  private typed = '';
  private typedTimer?: ReturnType<typeof setTimeout>;
  private readonly cleanups: Array<() => void> = [];

  constructor() {
    afterEveryRender({
      read: () => {
        const label = this.options()[this.selectedIndex()]?.text() ?? '';
        if (label !== this.selectedLabel()) this.selectedLabel.set(label);
      },
    });
    // Keep the highlighted option in view while moving with the keys.
    effect(() => {
      const option = this.activeOption();
      if (this.open() && option) option.scrollIntoView();
    });
    inject(DestroyRef).onDestroy(() => this.removeListeners());
  }

  isSelected(option: SelectOption): boolean {
    return sameValue(option.value(), this.value());
  }

  /* ---------- ControlValueAccessor ---------- */
  writeValue(value: T): void {
    this.value.set(value);
  }

  registerOnChange(fn: (value: T) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }

  /* ---------- open / close ---------- */
  protected toggle(): void {
    if (this.open()) this.close();
    else this.show(this.selectedIndex());
  }

  private show(index: number): void {
    if (this.isDisabled() || this.open() || !this.options().length) return;
    this.activeIndex.set(this.enabledFrom(Math.max(index, 0), 1));
    this.open.set(true);
    // Shown now (not at the next render) so the list can be measured and placed.
    this.host.nativeElement.classList.add('is-open');
    const list = this.list().nativeElement;
    // Top layer where supported; otherwise the fixed list still opens (see the .is-open style).
    list.showPopover?.();
    this.position();
    // Follow the page when it scrolls, but not when the list itself scrolls.
    const reposition = (event: Event) => {
      if (event.target !== list) this.position();
    };
    const outside = (event: PointerEvent) => {
      if (!this.host.nativeElement.contains(event.target as Node)) this.close(false);
    };
    window.addEventListener('scroll', reposition, true);
    window.addEventListener('resize', reposition);
    document.addEventListener('pointerdown', outside, true);
    this.cleanups.push(
      () => window.removeEventListener('scroll', reposition, true),
      () => window.removeEventListener('resize', reposition),
      () => document.removeEventListener('pointerdown', outside, true),
    );
  }

  close(focus = true): void {
    if (!this.open()) return;
    this.open.set(false);
    this.removeListeners();
    const list = this.list().nativeElement;
    if (list.hidePopover && list.matches(':popover-open')) list.hidePopover();
    if (focus) this.trigger().nativeElement.focus();
  }

  private removeListeners(): void {
    while (this.cleanups.length) this.cleanups.pop()!();
  }

  /** Places the list under the trigger (above when there is more room there), inside the viewport. */
  private position(): void {
    const trigger = this.trigger().nativeElement.getBoundingClientRect();
    const list = this.list().nativeElement;
    const gap = 6;
    const margin = 8;
    const below = innerHeight - trigger.bottom - gap - margin;
    const above = trigger.top - gap - margin;
    list.style.minWidth = `${trigger.width}px`;
    // Measuring the full height drops the list's scroll position: put it back afterwards.
    const scrolled = list.scrollTop;
    list.style.maxHeight = '';
    const natural = Math.min(list.scrollHeight + 2, 320);
    const up = natural > below && above > below;
    const height = Math.min(natural, Math.max(up ? above : below, 120));
    list.style.maxHeight = `${height}px`;
    list.scrollTop = scrolled;
    list.style.top = `${up ? trigger.top - gap - height : trigger.bottom + gap}px`;
    const width = list.offsetWidth;
    const rtl = getComputedStyle(this.host.nativeElement).direction === 'rtl';
    const start = rtl ? trigger.right - width : trigger.left;
    list.style.left = `${Math.min(Math.max(start, margin), innerWidth - width - margin)}px`;
  }

  /* ---------- choosing ---------- */
  choose(option: SelectOption): void {
    if (option.disabled()) return;
    const value = option.value() as T;
    if (!sameValue(value, this.value())) {
      this.value.set(value);
      this.onChange(value);
    }
    this.close();
  }

  setActive(option: SelectOption): void {
    const index = this.options().indexOf(option);
    if (index >= 0 && !option.disabled()) this.activeIndex.set(index);
  }

  protected onBlur(): void {
    // Clicks in the list keep the focus on the trigger (mousedown is prevented), so a blur means
    // the focus really left.
    this.close(false);
    this.onTouched();
  }

  protected onKeydown(event: KeyboardEvent): void {
    const count = this.options().length;
    if (!count) return;
    const open = this.open();
    const current = this.activeIndex();
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!open) this.show(this.selectedIndex());
        else this.activeIndex.set(this.enabledFrom(current + 1, 1, current));
        return;
      case 'ArrowUp':
        event.preventDefault();
        if (!open) this.show(this.selectedIndex() < 0 ? count - 1 : this.selectedIndex());
        else this.activeIndex.set(this.enabledFrom(current - 1, -1, current));
        return;
      case 'Home':
      case 'PageUp':
        event.preventDefault();
        if (!open) this.show(0);
        this.activeIndex.set(this.enabledFrom(0, 1));
        return;
      case 'End':
      case 'PageDown':
        event.preventDefault();
        if (!open) this.show(count - 1);
        this.activeIndex.set(this.enabledFrom(count - 1, -1));
        return;
      case 'Enter':
      case ' ':
        if (event.key === ' ' && this.typed) break; // a space inside a type-ahead word
        event.preventDefault();
        if (!open) this.show(this.selectedIndex());
        else if (this.activeOption()) this.choose(this.activeOption()!);
        return;
      case 'Escape':
        if (open) {
          // Do not let a surrounding dialog or drawer close too.
          event.preventDefault();
          event.stopPropagation();
          this.close();
        }
        return;
      case 'Tab':
        if (open) this.close(false);
        return;
    }
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      this.typeAhead(event.key);
    }
  }

  /** Jumps to the next option whose text starts with what was typed in the last half second. */
  private typeAhead(key: string): void {
    clearTimeout(this.typedTimer);
    this.typed += key.toLocaleLowerCase();
    this.typedTimer = setTimeout(() => (this.typed = ''), 500);
    const options = this.options();
    const from = this.open() ? this.activeIndex() : this.selectedIndex();
    const repeat = this.typed.length > 1 && [...this.typed].every((c) => c === this.typed[0]);
    // "b", "bb": cycle through the options starting with b; "bio": stay on the current match.
    const word = repeat ? this.typed[0] : this.typed;
    const start = word.length === 1 ? from + 1 : Math.max(from, 0);
    for (let step = 0; step < options.length; step++) {
      const i = (start + step) % options.length;
      const option = options[i];
      if (!option.disabled() && option.text().toLocaleLowerCase().startsWith(word)) {
        if (!this.open()) this.show(i);
        this.activeIndex.set(i);
        return;
      }
    }
  }

  /** First enabled option from `index` going in `direction`; `fallback` when there is none. */
  private enabledFrom(index: number, direction: 1 | -1, fallback = -1): number {
    const options = this.options();
    for (let i = index; i >= 0 && i < options.length; i += direction) {
      if (!options[i].disabled()) return i;
    }
    return fallback;
  }
}

/** One choice of an `app-select`; its content is the text shown. */
@Component({
  selector: 'app-option',
  imports: [Icon],
  template: `
    <span class="text"><ng-content /></span>
    @if (selected()) {
      <app-icon class="check" name="check" [size]="16" />
    }
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      @include mx.type(sm);
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 9px 12px;
      border-radius: var(--radius-input);
      color: var(--color-text-body);
      cursor: pointer;
      user-select: none;
    }

    :host(.is-active) {
      background: var(--color-surface-muted);
      color: var(--color-text);
    }

    :host([aria-selected='true']) {
      font-weight: var(--weight-semibold);
      color: var(--color-primary);
    }

    :host([aria-selected='true'].is-active) {
      background: var(--color-primary-wash);
    }

    :host([aria-disabled='true']) {
      color: var(--color-text-subtle);
      cursor: not-allowed;
    }

    .text {
      flex: 1;
      min-width: 0;
    }

    .check {
      flex: none;
    }

    :host-context(.select--inline) {
      @include mx.type(xs);
      padding: 7px 10px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'option',
    '[id]': 'id',
    '[attr.aria-selected]': 'selected()',
    '[attr.aria-disabled]': 'disabled() || null',
    '[class.is-active]': 'select.activeOption() === this',
    '(click)': 'select.choose(this)',
    '(pointermove)': 'select.setActive(this)',
  },
})
export class SelectOption {
  readonly value = input<unknown>();
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly select: Select = inject(Select);
  private readonly el: ElementRef<HTMLElement> = inject(ElementRef);
  readonly id = `${this.select.uid}-option-${nextId++}`;
  protected readonly selected = computed(() => this.select.isSelected(this));

  text(): string {
    return this.el.nativeElement.querySelector('.text')?.textContent?.trim() ?? '';
  }

  scrollIntoView(): void {
    this.el.nativeElement.scrollIntoView?.({ block: 'nearest' });
  }
}

/** `imports: [...SELECT]` gives both parts. */
export const SELECT = [Select, SelectOption] as const;
