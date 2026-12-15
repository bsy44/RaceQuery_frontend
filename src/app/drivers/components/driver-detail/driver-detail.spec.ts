import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';

import { DRIVER, STATS } from '../../../testing/test-data';
import { DriverDetail } from './driver-detail';

describe('DriverDetail', () => {
  let component: DriverDetail;
  let fixture: ComponentFixture<DriverDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DriverDetail],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { params: { season: 2026, driverId: 'leclerc' } } } }]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DriverDetail);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('affiche le pilote même si les résultats de la saison échouent', () => {
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(r => r.url.endsWith('/detail')).flush({ ...STATS, Driver: DRIVER });
    http.expectOne(r => r.url.endsWith('/season-results')).flush('', { status: 500, statusText: 'KO' });
    fixture.detectChanges();

    expect(component.hasError).toBeFalse();
    expect(fixture.nativeElement.textContent).toContain('Leclerc');
    expect(fixture.nativeElement.querySelector('app-race-table-result')).toBeNull();
  });

  it('propose de réessayer si le pilote ne charge pas', () => {
    TestBed.inject(HttpTestingController).expectOne(r => r.url.endsWith('/detail')).flush('', { status: 500, statusText: 'KO' });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.status button')).toBeTruthy();
  });
});
