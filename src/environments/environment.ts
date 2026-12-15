import type { Environment } from './environment.model';

/**
 * Production settings (`ng build`). `environment.development.ts` replaces this file in
 * `ng serve`, `ng test` and development builds.
 */
export const environment: Environment = {
  // The production web server must proxy /ai-api to the AI service (see Environment).
  aiApiUrl: '/ai-api',
  aiTimeoutMs: 120_000,
  aiStreamIdleMs: 60_000,
  // No real back end yet, so the hosted demo keeps the quick role sign-in.
  demoLogin: true,
};
