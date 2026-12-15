import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { DriverStanding } from './driver-standing';

describe('DriverStanding', () => {
  let fixture: ComponentFixture<DriverStanding>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DriverStanding],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DriverStanding);
    fixture.detectChanges();
  });

  it('propose de réessayer quand le classement ne se charge pas', () => {
    TestBed.inject(HttpTestingController).match(() => true)
      .forEach(req => req.flush('', { status: 404, statusText: 'Not Found' }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.status button')).not.toBeNull();
  });
});
