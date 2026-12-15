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

