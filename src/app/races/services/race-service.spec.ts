import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { parseUtc } from '../utils/race-utils';

import { RaceService } from './race-service';

describe('RaceService', () => {
  let service: RaceService;
  let backend: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(RaceService);
    backend = TestBed.inject(HttpTestingController);
  });

  it("retrouve la manche d'après le nom du Grand Prix dans l'URL, pour la saison de l'URL", (done) => {
    const sessions = [{ name: 'Race', local_date: '2026-11-01 14:00:00-06:00', utc_date: '2026-11-01 20:00:00' }];
    const race = (round: number, short_name: string) =>
      ({ round, short_name, sessions, circuit_name: '', country: '', location: '', event_format: '', event_date: '' });

    service.getRound(2025, 'mexico-city-grand-prix').subscribe(round => {
      expect(round).toBe(19);
      done();
    });
    backend.expectOne(`${environment.API_URL}/races/2025`)
      .flush([race(18, 'United States Grand Prix'), race(19, 'Mexico City Grand Prix')]);
  });
});

describe('parseUtc', () => {
  it("lit l'heure de l'API comme de l'UTC, quel que soit le fuseau du visiteur", () => {
    expect(parseUtc('2026-11-20 00:30:00').toISOString()).toBe('2026-11-20T00:30:00.000Z');
  });
});
