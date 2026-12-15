// Outils WebMCP : les agents IA intégrés au navigateur lisent les données du site sans analyser le HTML.
// Lecture seule. Ignoré par les navigateurs sans WebMCP.
import { environment } from './environments/environment';
import { LATEST_SEASON } from './app/shared/seasons';

const seasonInput = {
  type: 'object',
  properties: {
    season: { type: 'integer', minimum: 2022, maximum: LATEST_SEASON, description: `Saison (2022 à ${LATEST_SEASON}). Par défaut ${LATEST_SEASON}.` },
  },
};

/** Outil qui renvoie le JSON de l'API pour une saison (même fichiers que les pages du site). */
const seasonTool = (name: string, description: string, route: (season: number) => string) => ({
  name,
  description,
  inputSchema: seasonInput,
  annotations: { readOnlyHint: true },
  execute: async ({ season = LATEST_SEASON }: { season?: number } = {}) => {
    const year = Number(season);
    if (!Number.isInteger(year) || year < 2022 || year > LATEST_SEASON) {
      throw new Error(`Saison invalide : ${season} (2022 à ${LATEST_SEASON})`);
    }
    const res = await fetch(`${environment.API_URL}/${route(year)}${environment.staticApi ? '.json' : ''}`);
    if (!res.ok) throw new Error(`Données indisponibles (${res.status})`);
    return { content: [{ type: 'text', text: await res.text() }] };
  },
});

const tools = [
  seasonTool('get_race_calendar', 'Calendrier F1 d’une saison : Grands Prix, circuits et horaires des séances (UTC et local).', (s) => `races/${s}`),
  seasonTool('get_driver_standings', 'Classement du championnat pilotes F1 d’une saison.', (s) => `drivers/${s}/standings`),
  seasonTool('get_team_standings', 'Classement du championnat constructeurs F1 d’une saison.', (s) => `teams/${s}/standings`),
  seasonTool('list_drivers', 'Pilotes F1 d’une saison : nom, code, numéro, nationalité et écurie.', (s) => `drivers/${s}`),
];

export function registerWebMcpTools() {
  const mc = (navigator as any).modelContext;
  if (!mc?.registerTool) return;
  for (const tool of tools) {
    try {
      mc.registerTool(tool);
    } catch (err) {
      console.warn(`WebMCP : impossible d'enregistrer ${tool.name}`, err);
    }
  }
}
