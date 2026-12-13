import { Routes } from '@angular/router';
import { guestGuard, roleGuard } from '@core/auth/guards';

export const routes: Routes = [
  /* ---------- public ---------- */
  {
    path: '',
    pathMatch: 'full',
    data: { titleKey: 'titles.landing', titleIsFull: true },
    loadComponent: () => import('@features/landing/landing').then((m) => m.Landing),
  },
  {
    // Log in & Sign up share one frame (brand panel + tabs).
    // Guards sit on the children: a guard on this empty-path parent would run for every URL.
    path: '',
    loadComponent: () => import('@features/auth/auth-layout/auth-layout').then((m) => m.AuthLayout),
    children: [
      {
        path: 'login',
        canMatch: [guestGuard],
        data: { titleKey: 'titles.login', authPanel: 'login' },
        loadComponent: () => import('@features/auth/login/login').then((m) => m.Login),
      },
      {
        path: 'sign-up',
        canMatch: [guestGuard],
        data: { titleKey: 'titles.signUp', authPanel: 'signUp' },
        loadComponent: () => import('@features/auth/sign-up/sign-up').then((m) => m.SignUp),
      },
      {
        path: 'forgot-password',
        canMatch: [guestGuard],
        data: { titleKey: 'titles.forgotPassword', authPanel: 'login', authTabs: false },
        loadComponent: () =>
          import('@features/auth/forgot-password/forgot-password').then((m) => m.ForgotPassword),
      },
    ],
  },

  {
    path: 'access-denied',
    data: { titleKey: 'titles.accessDenied', kind: 'forbidden' },
    loadComponent: () => import('@features/status/status-page').then((m) => m.StatusPage),
  },
  {
    path: 'subscription-expired',
    data: { titleKey: 'titles.subscriptionExpired', kind: 'expired' },
    loadComponent: () => import('@features/status/status-page').then((m) => m.StatusPage),
  },
  {
    path: 'error',
    data: { titleKey: 'titles.serverError', kind: 'server' },
    loadComponent: () => import('@features/status/status-page').then((m) => m.StatusPage),
  },
  {
    path: 'offline',
    data: { titleKey: 'titles.offline', kind: 'offline' },
    loadComponent: () => import('@features/status/status-page').then((m) => m.StatusPage),
  },
  {
    path: 'terms',
    data: { titleKey: 'titles.terms' },
    loadComponent: () => import('@features/shared-pages/terms').then((m) => m.Terms),
  },
  {
    path: 'onboarding',
    data: { titleKey: 'titles.onboarding' },
    loadComponent: () => import('@features/shared-pages/onboarding').then((m) => m.Onboarding),
  },

  /* ---------- one area per role (lazy, and only downloaded by that role) ---------- */
  {
    path: 'student',
    canMatch: [roleGuard('student')],
    loadChildren: () => import('@features/student/student.routes'),
  },
  {
    path: 'teacher',
    canMatch: [roleGuard('teacher')],
    loadChildren: () => import('@features/teacher/teacher.routes'),
  },
  {
    path: 'parent',
    canMatch: [roleGuard('parent')],
    loadChildren: () => import('@features/parent/parent.routes'),
  },
  {
    path: 'admin',
    canMatch: [roleGuard('admin')],
    loadChildren: () => import('@features/admin/admin.routes'),
  },

  {
    path: '**',
    data: { titleKey: 'titles.notFound' },
    loadComponent: () => import('@features/not-found/not-found').then((m) => m.NotFound),
  },
];
