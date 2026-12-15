import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TeamService } from '../../teams/services/team-service';

import { StandingsService } from './standings-service';

describe('StandingsService', () => {
  let service: StandingsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(StandingsService);
  });

  it("partage l'année choisie avec les autres pages", () => {
    service.setYear(2024);
    expect(TestBed.inject(TeamService).selectedYear).toBe(2024);
  });
});
