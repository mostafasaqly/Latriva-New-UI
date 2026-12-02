import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { Role, ROLE_HOME } from './role';

/**
 * Lets only the given roles into a route. Use with `canMatch` (not `canActivate`) so the
 * lazy chunk of another role's area is never even downloaded.
 *
 * - Signed out: sends to /login and remembers where the user was going.
 * - Wrong role: sends to the user's own home instead of showing a blank page.
 */
export function roleGuard(...allowed: Role[]): CanMatchFn {
  return (_route, segments) => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const role = auth.role();

    if (role === null) {
      const returnUrl = '/' + segments.map((s) => s.path).join('/');
      return router.createUrlTree(['/login'], { queryParams: { returnUrl } });
    }

    return allowed.includes(role) ? true : router.parseUrl(ROLE_HOME[role]);
  };
}

/** Keeps signed-in users away from the login / sign-up pages. */
export const guestGuard: CanMatchFn = () => {
  const role = inject(AuthService).role();
  return role === null ? true : inject(Router).parseUrl(ROLE_HOME[role]);
};
