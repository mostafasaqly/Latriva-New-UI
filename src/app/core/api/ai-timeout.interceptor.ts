import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { timeout } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AI_API_URL } from './ai-api';

/**
 * Gives up on an AI service request that takes too long, so a page waiting for it shows its
 * error state (with "try again") instead of loading forever.
 */
export const aiTimeoutInterceptor: HttpInterceptorFn = (req, next) => {
  const base = inject(AI_API_URL);
  return req.url.startsWith(base) ? next(req).pipe(timeout(environment.aiTimeoutMs)) : next(req);
};
