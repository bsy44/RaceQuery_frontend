import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { TeamStanding } from './teamStanding';

describe('Teams', () => {
  let component: TeamStanding;
  let fixture: ComponentFixture<TeamStanding>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeamStanding],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TeamStanding);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
