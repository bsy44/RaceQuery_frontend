import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RaceCard } from './race-card';
import { RACE } from '../../../testing/test-data';

describe('RaceCard', () => {
  let component: RaceCard;
  let fixture: ComponentFixture<RaceCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RaceCard]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RaceCard);
    component = fixture.componentInstance;
    component.race = RACE;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('affiche la course', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Manche 14');
    expect(text).toContain('Italian Grand Prix');
    expect(text).toContain('Monza');
  });
});
