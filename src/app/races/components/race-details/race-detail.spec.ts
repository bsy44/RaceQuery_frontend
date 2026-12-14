import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { RaceDetail } from './race-detail';

describe('RaceDetail', () => {
  let component: RaceDetail;
  let fixture: ComponentFixture<RaceDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RaceDetail],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RaceDetail);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
