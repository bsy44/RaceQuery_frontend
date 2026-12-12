/**
 * Couleurs d'écurie pour les graphiques. Proches de celles des classements, mais
 * éclaircies ou écartées pour rester lisibles en trait fin sur fond sombre.
 */
const TEAM_COLORS: Record<string, string> = {
  mercedes: '#00d2be',
  ferrari: '#e8202a',
  red_bull: '#3f57ff',
  mclaren: '#ff8700',
  aston_martin: '#1f9b76',
  alpine: '#22b5e0',
  haas: '#ffffff',
  rb: '#8aa4ff',
  alphatauri: '#8aa4ff',
  williams: '#0a84ff',
  sauber: '#52e252',
  alfa: '#c92d4b',
  audi: '#ff4f78',
  cadillac: '#9a9a9a',
};

const DEFAULT_COLOR = '#888888';

/** Nuance par rang du pilote dans l'écurie : > 0 éclaircit, < 0 assombrit. */
const SHADES = [0, 0.45, -0.3, 0.7];
/** Le blanc de Haas ne peut pas être éclairci. */
const LIGHT_TEAM_SHADES = [0, -0.25, -0.4, -0.55];

export function getDriverColor(teamId: string, indexInTeam: number): string {
  const base = TEAM_COLORS[teamId] ?? DEFAULT_COLOR;
  const shades = teamId === 'haas' ? LIGHT_TEAM_SHADES : SHADES;
  return shade(base, shades[indexInTeam % shades.length]);
}

function shade(hex: string, amount: number): string {
  const target = amount > 0 ? 255 : 0;
  const channels = [1, 3, 5].map(i => {
    const value = parseInt(hex.slice(i, i + 2), 16);
    return Math.round(value + (target - value) * Math.abs(amount));
  });
  return '#' + channels.map(c => c.toString(16).padStart(2, '0')).join('');
}
