import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TopStandingsItem } from './top-standings-item';
import { DRIVER_STANDING } from '../../../testing/test-data';

describe('StandingsItem', () => {
  let component: TopStandingsItem;
  let fixture: ComponentFixture<TopStandingsItem>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TopStandingsItem]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TopStandingsItem);
    component = fixture.componentInstance;
    component.item = DRIVER_STANDING;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('affiche le pilote, ses points et l\'écart', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Charles Leclerc');
    expect(text).toContain('250');
    expect(text).toContain('-12');
  });
});
