import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { DriverStanding } from './driver-standing';

describe('Drivers', () => {
  let component: DriverStanding;
  let fixture: ComponentFixture<DriverStanding>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DriverStanding],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DriverStanding);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
