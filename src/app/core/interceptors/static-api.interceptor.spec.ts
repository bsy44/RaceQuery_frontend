import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { staticApiInterceptor } from './static-api.interceptor';

describe('staticApiInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  const initial = { ...environment };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([staticApiInterceptor])), provideHttpClientTesting()]
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    Object.assign(environment, initial);
    backend.verify();
  });

  it("ajoute .json aux appels de l'API en mode statique, et seulement à eux", () => {
    Object.assign(environment, { staticApi: true, API_URL: '/api' });
    http.get('/api/races/2026/1/Q-results').subscribe();
    http.get('/assets/logo.svg').subscribe();
    backend.expectOne('/api/races/2026/1/Q-results.json');
    backend.expectOne('/assets/logo.svg');
  });

  it("ne change rien quand l'API est un serveur", () => {
    Object.assign(environment, { staticApi: false, API_URL: 'http://127.0.0.1:5000' });
    http.get('http://127.0.0.1:5000/races/2026').subscribe();
    backend.expectOne('http://127.0.0.1:5000/races/2026');
  });
});
