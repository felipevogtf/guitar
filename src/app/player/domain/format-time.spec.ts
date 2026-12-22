import { describe, expect, it } from 'vitest';
import { formatTime } from './format-time';

describe('formatTime', () => {
  it('muestra minutos y segundos con dos cifras', () => {
    expect(formatTime(0)).toBe('00:00');
    expect(formatTime(83_000)).toBe('01:23');
    expect(formatTime(322_400)).toBe('05:22');
  });

  it('pasa de los 59 minutos sin reiniciar', () => {
    expect(formatTime(85 * 60_000 + 22_000)).toBe('85:22');
  });

  it('ignora valores negativos', () => {
    expect(formatTime(-500)).toBe('00:00');
  });
});
