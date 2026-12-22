import { describe, expect, it } from 'vitest';
import { scoreScale } from './score-scale';

describe('scoreScale', () => {
  it('usa 1.1 desde 900 px', () => {
    expect(scoreScale(900)).toBe(1.1);
    expect(scoreScale(1600)).toBe(1.1);
  });

  it('baja a 0.7 en 360 px o menos', () => {
    expect(scoreScale(360)).toBe(0.7);
    expect(scoreScale(200)).toBe(0.7);
  });

  it('interpola en el medio y redondea a 2 decimales', () => {
    expect(scoreScale(630)).toBe(0.9);
    expect(scoreScale(375)).toBe(0.71);
  });
});
