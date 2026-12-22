import { describe, expect, it } from 'vitest';
import { formatAgo, formatMinutes } from './format-ago';

const now = new Date(2026, 11, 22, 10);

describe('formatAgo', () => {
  it('dice "hoy" para cualquier hora del mismo día', () => {
    expect(formatAgo(new Date(2026, 11, 22, 0, 1).getTime(), now)).toBe('hoy');
    expect(formatAgo(new Date(2026, 11, 22, 9).getTime(), now)).toBe('hoy');
  });

  it('cuenta por día del calendario, no por 24 horas', () => {
    expect(formatAgo(new Date(2026, 11, 21, 23, 59).getTime(), now)).toBe('ayer');
    expect(formatAgo(new Date(2026, 11, 21, 1).getTime(), now)).toBe('ayer');
  });

  it('dice "hace N días"', () => {
    expect(formatAgo(new Date(2026, 11, 20, 12).getTime(), now)).toBe('hace 2 días');
    expect(formatAgo(new Date(2026, 10, 22, 12).getTime(), now)).toBe('hace 30 días');
  });

  it('una fecha futura se trata como hoy', () => {
    expect(formatAgo(new Date(2026, 11, 25).getTime(), now)).toBe('hoy');
  });
});

describe('formatMinutes', () => {
  it('menos de un minuto', () => {
    expect(formatMinutes(0)).toBe('<1 min');
    expect(formatMinutes(59_999)).toBe('<1 min');
  });

  it('minutos', () => {
    expect(formatMinutes(60_000)).toBe('1 min');
    expect(formatMinutes(12 * 60_000 + 30_000)).toBe('12 min');
  });

  it('horas y minutos', () => {
    expect(formatMinutes(65 * 60_000)).toBe('1 h 05 min');
    expect(formatMinutes(120 * 60_000)).toBe('2 h 00 min');
  });
});
