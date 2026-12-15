import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { DriverService } from '../../../drivers/services/driver.service';
import { RaceService } from '../../../races/services/race-service';
import { StandingsService } from '../../../standings/services/standings-service';
import { Dashboard } from './dashboard';

const driver = (id: string, name: string, points: number, position: number) => ({
  driver_id: id, fullName: `Test ${name}`, family_name: name, team: 'Mercedes', constructorId: 'mercedes',
  points: String(points), points_diff: '0', position: String(position)
});

const race = (round: number) => ({
  round, gpName: `Course ${round}`, country: 'Italy', eventDate: '', isFinished: true,
  sessions: [{ name: 'Race', utc_date: '2020-01-01 13:00:00', local_date: '' }]
});

describe('Dashboard', () => {
  let fixture: ComponentFixture<Dashboard>;

  /** Saison de deux courses, dont `scoredRounds` déjà comptées au championnat. */
  function render(scoredRounds: number, standings = of([driver('a', 'Alpha', 50, 1), driver('b', 'Beta', 40, 2)]) as any) {
    const setYear = () => {};
    const rounds = [1, 2].slice(0, scoredRounds).map(round => ({ round, name: '', code: '', country: '' }));
    const team = { Team: { constructorId: 'mercedes', constructorName: 'Mercedes' }, points: '90', position: '1' };
    TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        {
          provide: StandingsService,
          useValue: {
            years: [2026], selectedYear: 2026, setYear,
            getDriverStandings: () => standings, getTeamStandings: () => of([team])
          }
        },
        { provide: RaceService, useValue: { setYear, getAll: () => of([race(1), race(2)]) } },
        { provide: DriverService, useValue: { setYear, getChampionshipEvolution: () => of({ rounds, drivers: [] }) } }
      ]
    });
    fixture = TestBed.createComponent(Dashboard);
    fixture.detectChanges();
  }

  const champions = () => fixture.nativeElement.querySelectorAll('.champion');

  it('affiche les champions une fois la dernière course comptée', () => {
    render(2);
    expect(champions().length).toBe(2);
    expect(champions()[0].textContent).toContain('Alpha');
    expect(champions()[1].textContent).toContain('Mercedes');
  });

  it("n'affiche pas les champions tant que la dernière course n'est pas comptée", () => {
    render(1);
    expect(champions().length).toBe(0);
  });

  it('met les deux premiers du championnat en couverture du face à face', () => {
    render(2);
    expect(fixture.componentInstance.titleRivals()?.map(d => d.id)).toEqual(['a', 'b']);
  });

  it('propose de réessayer quand le chargement échoue', () => {
    render(2, throwError(() => new Error()));
    expect(fixture.nativeElement.querySelector('.status button')).not.toBeNull();
  });
});
