/** Dernière saison exportée par le back : à passer à l'année suivante quand il l'exporte. */
export const LATEST_SEASON = 2026;

/** Saisons disponibles, de la plus récente à 2022. */
export const SEASONS = Array.from({ length: LATEST_SEASON - 2022 + 1 }, (_, i) => LATEST_SEASON - i);
