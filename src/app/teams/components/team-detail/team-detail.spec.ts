import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';

import { STATS, TEAM } from '../../../testing/test-data';
import { TeamDetail } from './team-detail';

describe('TeamDetail', () => {
  let fixture: ComponentFixture<TeamDetail>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TeamDetail],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { params: { season: 2026, teamId: 'ferrari' } } } }
      ]
    });
    fixture = TestBed.createComponent(TeamDetail);
    fixture.detectChanges();
  });

  const request = () => TestBed.inject(HttpTestingController).expectOne(r => r.url.endsWith('/teams/2026/ferrari/stats'));

  it('affiche l\'écurie et un lien vers ses deux titulaires seulement', () => {
    const substitute = { ...TEAM.drivers[0], driverId: 'bearman' };
    request().flush({ ...STATS, Team: { ...TEAM, drivers: [...TEAM.drivers, substitute] } });
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('h1')?.textContent).toBe('Ferrari');
    expect(Array.from(element.querySelectorAll('.drivers a')).map(a => a.getAttribute('href')))
      .toEqual(['/pilotes/2026/leclerc', '/pilotes/2026/hamilton']);
  });

  it('propose de réessayer en cas d\'erreur', () => {
    request().flush('', { status: 500, statusText: 'KO' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.status button')).toBeTruthy();
  });
});
