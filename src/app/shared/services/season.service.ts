import { Injectable } from '@angular/core';
import { LATEST_SEASON } from '../seasons';

/** Saison choisie, partagée par toutes les pages : changer d'année sur l'une la change partout. */
@Injectable({
  providedIn: 'root'
})
export class SeasonService {
  selectedYear = LATEST_SEASON;
}
