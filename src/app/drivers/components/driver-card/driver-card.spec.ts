import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DRIVER } from '../../../testing/test-data';
import { DriverCard } from './driver-card';

describe('DriverCard', () => {
  let component: DriverCard;
  let fixture: ComponentFixture<DriverCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DriverCard]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DriverCard);
    component = fixture.componentInstance;
    component.driver = DRIVER;
    component.season = 2026;
    fixture.detectChanges();
  });

  it('affiche prénom, nom, numéro et photo de la saison', () => {
    const card: HTMLElement = fixture.nativeElement;
    expect(card.querySelector('.first-name')?.textContent).toBe('Charles');
    expect(card.querySelector('.last-name')?.textContent).toBe('Leclerc');
    expect(card.querySelector('.driver-number')?.textContent).toBe('16');
    expect(card.querySelector('img')?.getAttribute('src')).toBe('/driver-profile/2026/leclerc.png');
  });

  it('se replie sur la photo de la saison, puis sur la silhouette', () => {
    const img: HTMLImageElement = fixture.nativeElement.querySelector('img');
    const srcAfterError = () => {
      img.dispatchEvent(new Event('error'));
      return img.getAttribute('src');
    };
    expect(srcAfterError()).toBe('/drivers/2026/leclerc.png');
    expect(srcAfterError()).toBe('/drivers/default.png');
    expect(srcAfterError()).toBe('/drivers/default.png');
  });
});
