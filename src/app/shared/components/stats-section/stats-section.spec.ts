import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatsSection } from './stats-section';
import { STATS } from '../../../testing/test-data';

describe('StatsSection', () => {
  let component: StatsSection;
  let fixture: ComponentFixture<StatsSection>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatsSection]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StatsSection);
    component = fixture.componentInstance;
    component.stats = STATS;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('affiche les statistiques', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Nombres de Grand Prix');
    expect(text).toContain('21 / 23');
  });
});
