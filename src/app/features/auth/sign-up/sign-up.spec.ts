import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { translocoTesting } from '../../../../testing/i18n';
import { SignUp } from './sign-up';

describe('SignUp', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [SignUp, translocoTesting()],
      providers: [provideRouter([])],
    });
  });

  function setup() {
    const fixture = TestBed.createComponent(SignUp);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const type = (selector: string, value: string) => {
      const input = el.querySelector<HTMLInputElement>(selector)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    const submit = async () => {
      el.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
      await fixture.whenStable();
    };
    return { fixture, el, type, submit };
  }

  it('shows errors and does not sign in when the form is invalid', async () => {
    const { el, submit } = setup();
    await submit();

    expect(TestBed.inject(AuthService).isAuthenticated()).toBe(false);
    expect(el.querySelectorAll('.field-error').length).toBe(4);
  });

  it('signs up with the chosen role and opens that role area', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const { el, type, submit } = setup();

    el.querySelectorAll<HTMLButtonElement>('[role=radio]')[2].click(); // parent
    type('#name', ' Layla Ahmed ');
    type('#email', 'layla@example.com');
    type('#password', 'supersecret');
    el.querySelector<HTMLInputElement>('#terms')!.click();
    await submit();

    const user = TestBed.inject(AuthService).user();
    expect(user).toMatchObject({ name: 'Layla Ahmed', email: 'layla@example.com', role: 'parent' });
    expect(navigate).toHaveBeenCalledWith('/parent');
  });
});
