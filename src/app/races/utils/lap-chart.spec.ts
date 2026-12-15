import { buildLapDrivers, formatLapTime } from './lap-chart';

const driver = (code: string, team_id: string, lap_times: (number | null)[], stints: Stint[] = []) =>
  ({ DriverNumber: code, code, driver: code, last_name: code, team_id, lap_times, stints }) as RaceResultModel;

describe('buildLapDrivers', () => {
  it('déduit positions et écarts des temps cumulés, comble un tour manquant par la médiane et suit les abandons', () => {
    const [nor, pia, ver, sai] = buildLapDrivers([
      driver('NOR', 'mclaren', [90000, 90000, 90000], [{ compound: 'SOFT', start: 1, end: 1 }, { compound: 'HARD', start: 2, end: 3 }]),
      driver('PIA', 'mclaren', [89000, 92000, 90000]),
      driver('VER', 'red_bull', [91000, null, 87000]),
      driver('SAI', 'williams', [95000]),
      driver('DNS', 'haas', []),
    ]);

    expect(nor.positions).toEqual([2, 1, 2]);
    expect(pia.positions).toEqual([1, 2, 3]);
    // Tour 2 manquant : médiane de 90 s et 92 s
    expect(ver.positions).toEqual([3, 3, 1]);
    expect(ver.gapsMs).toEqual([2000, 2000, 0]);
    expect(nor.gapsMs).toEqual([1000, 0, 1000]);
    expect(sai.positions).toEqual([4]);
    expect(nor.pitLaps).toEqual([1]);
    expect(nor.color).not.toBe(pia.color);
  });

  it("préfère l'heure de passage sur la ligne au cumul des temps", () => {
    const [a, b] = buildLapDrivers([
      { ...driver('A', 'ferrari', [null, 90000]), lap_ends: [100000, 190000] },
      { ...driver('B', 'ferrari', [null, 80000]), lap_ends: [101000, 192000] },
    ]);
    expect(a.positions).toEqual([1, 1]);
    expect(b.gapsMs).toEqual([1000, 2000]);
  });

  it('formate un temps au tour', () => {
    expect(formatLapTime(83066)).toBe('1:23.066');
    expect(formatLapTime(65004)).toBe('1:05.004');
  });
});
