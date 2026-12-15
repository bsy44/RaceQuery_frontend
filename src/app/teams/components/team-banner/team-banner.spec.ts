import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeamBanner } from './team-banner';
import { STATS, TEAM } from '../../../testing/test-data';

describe('TeamBanner', () => {
  let component: TeamBanner;
  let fixture: ComponentFixture<TeamBanner>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeamBanner]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TeamBanner);
    component = fixture.componentInstance;
    component.team = { ...STATS, Team: TEAM };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('affiche le nom de l\'écurie', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Ferrari');
  });
});
