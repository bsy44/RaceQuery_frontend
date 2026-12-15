import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../../environments/environment';

/**
 * En production, l'API est un ensemble de fichiers JSON statiques servis avec le site
 * (racequery.fr/api/…) : /races/2026/1/Q-results devient /races/2026/1/Q-results.json.
 */
export const staticApiInterceptor: HttpInterceptorFn = (req, next) =>
  environment.staticApi && req.url.startsWith(environment.API_URL)
    ? next(req.clone({ url: `${req.url}.json` }))
    : next(req);
