/** Settings that differ between builds (see `environment.ts`). */
export interface Environment {
  /**
   * Base URL of the AI service. The server sends no CORS headers and has no HTTPS, so the site's
   * own web server must proxy this path to it (as `proxy.conf.json` does in development), or the
   * server must allow the site's origin and this becomes its full URL.
   */
  readonly aiApiUrl: string;
  /** Longest wait for one AI service request (writing a quiz can take a while). */
  readonly aiTimeoutMs: number;
  /** Longest pause between two parts of a streamed chat answer. */
  readonly aiStreamIdleMs: number;
  /** Shows the "Development: sign in as" role buttons on the login page (demo/dev only). */
  readonly demoLogin: boolean;
}
