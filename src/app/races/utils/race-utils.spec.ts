import { formatDateRange } from './race-utils';

describe('formatDateRange', () => {
  const fp1 = (local_date: string) => [{ name: 'Practice 1', local_date }];

  it('affiche les deux mois quand le week-end change de mois', () => {
    expect(formatDateRange(fp1('2026-10-30 12:30:00-06:00'), '2026-11-01 00:00:00')).toBe('30 OCT - 01 NOV');
  });

  it("garde le jour du circuit, quel que soit le fuseau du visiteur", () => {
    expect(formatDateRange(fp1('2026-11-19 16:30:00-08:00'), '2026-11-21 00:00:00')).toBe('19 - 21 NOV');
  });
});
