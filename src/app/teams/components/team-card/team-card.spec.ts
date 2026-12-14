import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { TeamCard } from './team-card';
import { TEAM } from '../../../testing/test-data';

describe('TeamCard', () => {
  let component: TeamCard;
  let fixture: ComponentFixture<TeamCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeamCard],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TeamCard);
    component = fixture.componentInstance;
    component.team = TEAM;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('affiche l\'écurie et ses deux pilotes', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Ferrari');
    expect(text).toContain('Charles Leclerc');
    expect(text).toContain('Lewis Hamilton');
  });
});
