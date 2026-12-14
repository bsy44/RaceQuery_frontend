import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { RaceResult } from './race-result';

describe('RaceResult', () => {
  let component: RaceResult;
  let fixture: ComponentFixture<RaceResult>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RaceResult],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RaceResult);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
