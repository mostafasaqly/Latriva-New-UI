import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { translocoTesting } from '../../../../testing/i18n';
import { Login } from './login';

describe('Login', () => {
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [Login, translocoTesting()],
      providers: [provideRouter([])],
    });
    navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
  });

  async function logIn(email: string, password: string) {
    const fixture = TestBed.createComponent(Login);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    for (const [id, value] of [['email', email], ['password', password]]) {
      const input = el.querySelector<HTMLInputElement>('#' + id)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }
    el.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();
    return el;
  }

  it('shows errors and stays signed out when fields are empty', async () => {
    const el = await logIn('', '');
    expect(TestBed.inject(AuthService).isAuthenticated()).toBe(false);
    expect(el.querySelectorAll('.field-error').length).toBe(2);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('signs in and opens the role area', async () => {
    await logIn('teacher@school.edu', 'secret');
    expect(TestBed.inject(AuthService).role()).toBe('teacher');
    expect(navigate).toHaveBeenCalledWith('/teacher');
  });
});
