import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { ChampionshipChart } from './championship-chart';
import { DriverService } from '../../../drivers/services/driver.service';
import { TeamService } from '../../../teams/services/team-service';
import { ChampionshipEvolutionModel } from '../../../drivers/models/championshipEvolution.model';

const DATA: ChampionshipEvolutionModel = {
  rounds: [
    { round: 1, name: 'Australian Grand Prix', code: 'AUS', country: 'Australia' },
    { round: 2, name: 'Austrian Grand Prix', code: 'AUT', country: 'Austria' },
  ],
  drivers: [
    { driverId: 'norris', fullName: 'Lando Norris', code: 'NOR', team: 'McLaren', team_id: 'mclaren', points: [25, 50] },
    { driverId: 'piastri', fullName: 'Oscar Piastri', code: 'PIA', team: 'McLaren', team_id: 'mclaren', points: [null, 18] },
  ]
};

describe('ChampionshipChart', () => {
  let fixture: ComponentFixture<ChampionshipChart>;
  let component: ChampionshipChart;
  let service: jasmine.SpyObj<DriverService>;

  const series = () => component.chartOptions().series as { id: string; color: string }[];

  beforeEach(async () => {
    service = jasmine.createSpyObj('DriverService', ['getChampionshipEvolution', 'setYear'], {
      years: [2025, 2024],
      selectedYear: 2025
    });
    service.getChampionshipEvolution.and.returnValue(of(DATA));

    await TestBed.configureTestingModule({
      imports: [ChampionshipChart],
      providers: [
        { provide: DriverService, useValue: service },
        {
          provide: TeamService,
          useValue: {
            getChampionshipEvolution: () => of({
              rounds: DATA.rounds,
              teams: [{ team: 'Haas F1 Team', team_id: 'haas', points: [4, 10] }]
            })
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ChampionshipChart);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('affiche tous les pilotes par défaut, avec une nuance par coéquipier', () => {
    expect(series().map(s => s.id)).toEqual(['piastri', 'norris']);
    expect(series()[0].color).not.toBe(series()[1].color);
  });

  it('filtre les pilotes sans changer leur couleur', () => {
    const color = series()[0].color;
    component.selectedIds.set(['piastri']);
    expect(series().map(s => s.id)).toEqual(['piastri']);
    expect(series()[0].color).toBe(color);
  });

  it('retire de la sélection les pilotes absents de la nouvelle saison', () => {
    component.selectedIds.set(['norris', 'piastri']);
    service.getChampionshipEvolution.and.returnValue(of({ ...DATA, drivers: [DATA.drivers[0]] }));
    component.onYearChange(2024);
    expect(component.selectedIds()).toEqual(['norris']);
  });

  it('affiche les constructeurs sans filtre et conserve la sélection de pilotes', () => {
    component.selectedIds.set(['piastri']);
    component.onViewChange('teams');
    fixture.detectChanges();
    expect(series().map(s => s.id)).toEqual(['haas']);
    expect(fixture.nativeElement.querySelector('app-driver-filter')).toBeNull();

    component.onViewChange('drivers');
    expect(series().map(s => s.id)).toEqual(['piastri']);
  });

  it('signale une erreur de chargement', () => {
    service.getChampionshipEvolution.and.returnValue(throwError(() => new Error('500')));
    component.onYearChange(2024);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Impossible de charger');
  });
});
