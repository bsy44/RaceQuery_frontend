import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { DriverDetail } from './driver-detail';

describe('DriverDetail', () => {
  let component: DriverDetail;
  let fixture: ComponentFixture<DriverDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DriverDetail],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DriverDetail);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
