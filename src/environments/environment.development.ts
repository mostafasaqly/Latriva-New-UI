import type { Environment } from './environment.model';

/** Development settings: `/ai-api` goes through the dev server proxy (proxy.conf.json). */
export const environment: Environment = {
  aiApiUrl: '/ai-api',
  aiTimeoutMs: 120_000,
  aiStreamIdleMs: 60_000,
  demoLogin: true,
};
