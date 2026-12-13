import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { HeadToHead } from './head-to-head';
import { DriverService } from '../../services/driver.service';
import { DriverModel } from '../../models/driver.model';
import { DriverStats } from '../../models/driverStats.model';
import { SeasonResult } from '../../models/season-result.model';
import { buildComparison, countQualifyingDuels, countRaceDuels } from '../../utils/head-to-head';

const driver = (driverId: string, team_id: string) =>
  ({ driverId, fullName: driverId, team: team_id, team_id }) as DriverModel;

const stats = (values: Partial<DriverStats> = {}) => ({
  Driver: { familyName: 'Test' },
  points: '0.0', position: '1', win: '0', podium: 0, pole: 0, top10: 0, dnf: 0,
  sprint_win: 0, sprint_podium: 0, sprint_pole: 0, avg_race_finish: 1, avg_qualifying_finish: 1,
  total_races: 1, q3_appearance: 0, total_quali: 1, best_result: 1, best_quali_result: 1, ...values
}) as DriverStats;

const season = (code: string, ...positions: (number | string)[]): SeasonResult => ({
  driver: [code],
  gps: positions.map((_, i) => `GP${i}`),
  results: { [code]: Object.fromEntries(positions.map((p, i) => [`GP${i}`, p])) }
});

describe('comparaison de pilotes', () => {
  it('ignore les absences et les doubles abandons dans les duels', () => {
    const a = season('AAA', 1, 5, 'DNF', 'DNF', '-', 3);
    const b = season('BBB', 2, 4, 10, 'DSQ', 1, '-');
    expect(countRaceDuels(a, b)).toEqual([1, 2]);
  });

  it('associe les qualifications par nom, sans tenir compte des accents', () => {
    const sessions = [
      [{ last_name: 'Perez', position: 2 }, { last_name: 'Verstappen', position: 1 }],
      [{ last_name: 'Perez', position: 5 }, { last_name: 'Verstappen', position: null }],
      [{ last_name: 'Perez', position: 5 }]
    ];
    expect(countQualifyingDuels(sessions, 'Pérez', 'Verstappen')).toEqual([1, 1]);
  });

  it('avantage la position la plus basse et le moins d\'abandons', () => {
    const rows = buildComparison(
      { stats: stats({ best_result: 1, dnf: 3 }), results: season('AAA') },
      { stats: stats({ best_result: 3, dnf: 1 }), results: season('BBB') },
      []
    );
    const position = rows.find(r => r.label === 'Meilleur résultat')!;
    const dnf = rows.find(r => r.label === 'DNF')!;

    expect(position.leader).toBe(0);
    expect(position.fills[0]).toBeCloseTo(75);
    expect(dnf.leader).toBe(1);
    expect(dnf.fills).toEqual([75, 25]);
  });

  it('laisse les barres vides à 0 - 0 et gère une moyenne absente', () => {
    const rows = buildComparison(
      { stats: stats({ avg_race_finish: 0 }), results: season('AAA') },
      { stats: stats({ avg_race_finish: 8 }), results: season('BBB') },
      null
    );
    const wins = rows.find(r => r.label === 'Victoires')!;
    const average = rows.find(r => r.label === 'Position moyenne en course')!;
    const qualifying = rows.find(r => r.label === 'Qualification')!;

    expect(wins.fills).toEqual([0, 0]);
    expect(wins.leader).toBeNull();
    expect(average.values).toEqual([null, 8]);
    expect(average.leader).toBe(1);
    expect(qualifying.values).toEqual([null, null]);
  });
});

describe('HeadToHead', () => {
  let fixture: ComponentFixture<HeadToHead>;
  let component: HeadToHead;
  let service: jasmine.SpyObj<DriverService>;

  beforeEach(async () => {
    service = jasmine.createSpyObj(
      'DriverService',
      ['getAllDrivers', 'getDriverStats', 'getSeasonResult', 'getQualifyingResults', 'setYear'],
      { years: [2025, 2024], selectedYear: 2025 }
    );
    service.getAllDrivers.and.returnValue(of([
      driver('norris', 'mclaren'), driver('piastri', 'mclaren'),
      driver('leclerc', 'ferrari'), driver('hamilton', 'ferrari')
    ]));
    service.getDriverStats.and.returnValue(of(stats()));
    service.getSeasonResult.and.returnValue(of(season('AAA', 1)));
    service.getQualifyingResults.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      imports: [HeadToHead],
      providers: [provideRouter([]), { provide: DriverService, useValue: service }]
    }).compileComponents();

    fixture = TestBed.createComponent(HeadToHead);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('compare deux coéquipiers par défaut, avec deux couleurs distinctes', () => {
    const duo = component.duo()!;
    expect(component.selectedIds()).toEqual(['norris', 'piastri']);
    expect(duo[0].color).not.toBe(duo[1].color);
    expect(fixture.nativeElement.querySelectorAll('.row').length).toBe(9);
  });

  it('permet de choisir des pilotes d\'écuries différentes', () => {
    component.selectDriver(1, 'leclerc');
    expect(component.selectedIds()).toEqual(['norris', 'leclerc']);
    expect(component.activeTeamId()).toBeNull();
  });

  it('change de pilote depuis le menu déroulant', () => {
    const picker: HTMLElement = fixture.nativeElement.querySelectorAll('app-driver-picker')[1];
    picker.querySelector<HTMLButtonElement>('.trigger')!.click();
    fixture.detectChanges();
    const options = [...picker.querySelectorAll<HTMLButtonElement>('.option')];
    options.find(o => o.textContent!.includes('hamilton'))!.click();
    fixture.detectChanges();

    expect(component.selectedIds()).toEqual(['norris', 'hamilton']);
    expect(picker.querySelector('.options')).toBeNull();
  });

  it('échange les pilotes si on choisit celui d\'en face', () => {
    component.selectDriver(0, 'piastri');
    expect(component.selectedIds()).toEqual(['piastri', 'norris']);
  });

  it('revient à des coéquipiers si un pilote est absent de la nouvelle saison', () => {
    service.getAllDrivers.and.returnValue(of([driver('leclerc', 'ferrari'), driver('sainz', 'ferrari')]));
    component.onYearChange(2024);
    expect(component.selectedIds()).toEqual(['leclerc', 'sainz']);
  });

  it('garde la comparaison si les qualifications sont indisponibles', () => {
    service.getQualifyingResults.and.returnValue(throwError(() => new Error('500')));
    component.selectDriver(1, 'hamilton');
    expect(component.hasError()).toBeFalse();
    expect(component.rows().length).toBe(9);
  });

  it('signale une erreur de chargement', () => {
    service.getDriverStats.and.returnValue(throwError(() => new Error('500')));
    component.selectDriver(1, 'hamilton');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Impossible de charger');
  });
});
