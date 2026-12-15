/** L'API donne les heures UTC sans fuseau ("2026-11-20 00:30:00") : sans le Z, Date les lirait en heure locale. */
export function parseUtc(utcDate: string): Date {
  return new Date(utcDate.replace(' ', 'T') + 'Z');
}

export function formatDateRange(
  sessions: { local_date: string, name: string }[] | undefined,
  raceEndStr: string | null | undefined
): string {
  if (!sessions || sessions.length === 0) return '—';

  const fp1 = sessions.find(s =>
    s.name.toLowerCase().includes('fp1') ||
    s.name.toLowerCase().includes('practice 1')
  ) || sessions[0];

  const startStr = fp1?.local_date;
  const endStr = raceEndStr;

  if (!startStr || !endStr) return '—';

  // Jour du circuit tel qu'écrit par l'API : le convertir au fuseau du visiteur décalerait Las Vegas d'un jour
  const [start, end] = [startStr, endStr].map(date => new Date(date.slice(0, 10) + 'T00:00:00Z'));

  if (isNaN(start.getTime()) || isNaN(end.getTime())) return '—';

  const day = (date: Date) => date.getUTCDate().toString().padStart(2, '0');
  const month = (date: Date) => date.toLocaleDateString('fr-FR', { month: 'short', timeZone: 'UTC' })
    .replace('.', '')
    .toUpperCase();

  return month(start) === month(end)
    ? `${day(start)} - ${day(end)} ${month(end)}`
    : `${day(start)} ${month(start)} - ${day(end)} ${month(end)}`;
}


export function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')                 // enlève les accents
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')     // remplace tout ce qui n’est pas lettre ou chiffre par "-"
    .replace(/^-+|-+$/g, '');        // retire les tirets en trop
}


export interface SessionInfo {
  /** Nom affiché. */
  label: string;
  /** Code de l'API des résultats (`/races/:season/:round/:code-results`). */
  code: string;
  /** Classe CSS de la carte du programme. */
  kind: 'free-practice' | 'sprint' | 'quali' | 'race' | '';
}

/** Ordre important : « Sprint Qualifying » doit passer avant « Qualifying », « Sprint » avant « Race ». */
const SESSIONS: { names: string[]; info: SessionInfo }[] = [
  { names: ['practice 1', 'fp1'], info: { label: 'Essais libres 1', code: 'FP1', kind: 'free-practice' } },
  { names: ['practice 2', 'fp2'], info: { label: 'Essais libres 2', code: 'FP2', kind: 'free-practice' } },
  { names: ['practice 3', 'fp3'], info: { label: 'Essais libres 3', code: 'FP3', kind: 'free-practice' } },
  { names: ['sprint qualifying', 'sprint shootout'], info: { label: 'Qualification sprint', code: 'SQ', kind: 'sprint' } },
  { names: ['qualifying'], info: { label: 'Qualification', code: 'Q', kind: 'quali' } },
  { names: ['sprint'], info: { label: 'Course sprint', code: 'S', kind: 'sprint' } },
  { names: ['race'], info: { label: 'Course', code: 'R', kind: 'race' } },
];

/** Nom français, code et type d'une session d'après son nom dans l'API (« Sprint Qualifying »…). */
export function sessionInfo(apiName: string): SessionInfo {
  const name = apiName.toLowerCase();
  return SESSIONS.find(session => session.names.some(n => name.includes(n)))?.info
    ?? { label: apiName, code: 'R', kind: '' };
}
