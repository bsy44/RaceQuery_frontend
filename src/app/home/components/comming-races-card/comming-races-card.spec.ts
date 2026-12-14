import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommingRacesCard } from './comming-races-card';
import { RACE } from '../../../testing/test-data';

describe('CommingRacesCard', () => {
  let component: CommingRacesCard;
  let fixture: ComponentFixture<CommingRacesCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommingRacesCard]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CommingRacesCard);
    component = fixture.componentInstance;
    component.race = RACE;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('affiche la course et son pays en français', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('R14');
    expect(text).toContain('Italie');
    expect(text).toContain('Italian Grand Prix');
  });
});
