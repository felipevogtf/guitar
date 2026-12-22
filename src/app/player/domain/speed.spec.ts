import { describe, expect, it } from 'vitest';
import { clampPercent, clampSpeed, effectiveBpm } from './speed';

describe('clampSpeed', () => {
  it('redondea al paso de 5', () => {
    expect(clampSpeed(73)).toBe(75);
    expect(clampSpeed(52)).toBe(50);
  });

  it('respeta los límites', () => {
    expect(clampSpeed(5)).toBe(25);
    expect(clampSpeed(500)).toBe(150);
  });
});

describe('clampPercent', () => {
  it('no redondea, solo limita', () => {
    expect(clampPercent(100.8)).toBe(100.8);
    expect(clampPercent(3)).toBe(25);
    expect(clampPercent(900)).toBe(150);
  });
});

describe('effectiveBpm', () => {
  it('aplica la velocidad al tempo base', () => {
    expect(effectiveBpm(120, 75)).toBe(90);
    expect(effectiveBpm(100, 100)).toBe(100);
  });
});
