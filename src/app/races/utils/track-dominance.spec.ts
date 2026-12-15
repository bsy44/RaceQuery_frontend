import { dominanceSegments } from './track-dominance';

describe('dominanceSegments', () => {
  it('donne chaque mini-secteur au pilote le plus rapide et partage les points aux limites', () => {
    const track: [number, number][] = [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4]];
    const segments = dominanceSegments(track, [0, 10, 25], [0, 12, 24]);
    expect(segments).toEqual([
      { points: '0,0 1,-1 2,-2', winner: 0 },
      { points: '2,-2 3,-3 4,-4', winner: 1 }
    ]);
  });
});
