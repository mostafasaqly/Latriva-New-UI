import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Select, SelectOption } from './select';

@Component({
  imports: [ReactiveFormsModule, Select, SelectOption],
  template: `
    <app-select inputId="grade" [formControl]="grade">
      @for (g of grades; track g) {
        <app-option [value]="g">Grade {{ g }}</app-option>
      }
    </app-select>
    <app-select inputId="plan" [value]="plan()" (valueChange)="plan.set($event)">
      <app-option value="">All plans</app-option>
      <app-option value="basic">Basic</app-option>
      <app-option value="plus" disabled>Plus</app-option>
      <app-option value="premium">Premium</app-option>
    </app-select>
  `,
})
class Host {
  readonly grades = [8, 9, 10];
  readonly grade = new FormControl(9);
  readonly plan = signal('');
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  const trigger = (id: string) => el.querySelector<HTMLButtonElement>('#' + id)!;
  const key = (id: string, k: string) => {
    trigger(id).dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
    fixture.detectChanges();
  };
  return { fixture, el, trigger, key };
}

describe('Select', () => {
  it('keeps its place when the list itself scrolls, and follows the page', () => {
    const { fixture, el, trigger } = setup();
    trigger('grade').click();
    fixture.detectChanges();
    const list = el.querySelector<HTMLElement>('app-select:first-child .list')!;

    list.style.maxHeight = '77px';
    list.dispatchEvent(new Event('scroll'));
    expect(list.style.maxHeight).toBe('77px');

    document.dispatchEvent(new Event('scroll'));
    expect(list.style.maxHeight).not.toBe('77px');
  });

  it('shows the form value and writes the chosen option back to the form', () => {
    const { fixture, el, trigger } = setup();
    expect(trigger('grade').textContent).toContain('Grade 9');

    trigger('grade').click();
    fixture.detectChanges();
    expect(trigger('grade').getAttribute('aria-expanded')).toBe('true');

    el.querySelectorAll<HTMLElement>('app-select:first-child app-option')[2].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.grade.value).toBe(10);
    expect(trigger('grade').getAttribute('aria-expanded')).toBe('false');
    expect(trigger('grade').textContent).toContain('Grade 10');
  });

  it('follows the form when it changes or is disabled', () => {
    const { fixture, trigger } = setup();
    fixture.componentInstance.grade.setValue(8);
    fixture.componentInstance.grade.disable();
    fixture.detectChanges();
    expect(trigger('grade').textContent).toContain('Grade 8');
    expect(trigger('grade').disabled).toBe(true);
  });

  it('moves with the arrow keys, skips disabled options and picks with Enter', () => {
    const { fixture, trigger, key } = setup();
    key('plan', 'ArrowDown'); // opens on "All plans"
    key('plan', 'ArrowDown'); // Basic
    key('plan', 'ArrowDown'); // Plus is disabled → Premium
    const active = trigger('plan').getAttribute('aria-activedescendant')!;
    expect(document.getElementById(active)?.textContent).toContain('Premium');
    key('plan', 'Enter');
    expect(fixture.componentInstance.plan()).toBe('premium');
  });

  it('jumps to an option by typing its first letters', () => {
    const { fixture, key } = setup();
    key('plan', 'b');
    key('plan', 'Enter');
    expect(fixture.componentInstance.plan()).toBe('basic');
  });

  it('closes on Escape without picking', () => {
    const { fixture, trigger, key } = setup();
    key('plan', 'ArrowDown');
    key('plan', 'ArrowDown');
    key('plan', 'Escape');
    expect(trigger('plan').getAttribute('aria-expanded')).toBe('false');
    expect(fixture.componentInstance.plan()).toBe('');
  });
});
