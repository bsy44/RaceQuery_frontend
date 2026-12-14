import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeamDriverCard } from './team-driver-card';
import { DRIVER } from '../../../testing/test-data';

describe('TeamDriverCard', () => {
  let component: TeamDriverCard;
  let fixture: ComponentFixture<TeamDriverCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeamDriverCard]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TeamDriverCard);
    component = fixture.componentInstance;
    component.driver = DRIVER;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('affiche le pilote', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Charles Leclerc');
    expect(text).toContain('Ferrari');
    expect(text).toContain('16');
  });
});
