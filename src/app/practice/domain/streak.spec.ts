import { describe, expect, it } from 'vitest';
import { streak } from './streak';

const today = new Date(2026, 11, 22, 10);

describe('streak', () => {
  it('es 0 sin días de práctica', () => {
    expect(streak([], today)).toBe(0);
  });

  it('cuenta los días seguidos que terminan hoy', () => {
    expect(streak(['2026-12-20', '2026-12-21', '2026-12-22'], today)).toBe(3);
  });

  it('si hoy aún no hay práctica, la racha sigue desde ayer', () => {
    expect(streak(['2026-12-20', '2026-12-21'], today)).toBe(2);
  });

  it('se reinicia si falta más de un día', () => {
    expect(streak(['2026-12-19', '2026-12-20'], today)).toBe(0);
  });

  it('un día en blanco corta la racha', () => {
    expect(streak(['2026-12-18', '2026-12-20', '2026-12-21', '2026-12-22'], today)).toBe(3);
  });

  it('cruza el cambio de mes y de año', () => {
    expect(streak(['2026-12-30', '2026-12-31', '2027-01-01'], new Date(2027, 0, 1, 9))).toBe(3);
  });

  it('ignora los días repetidos y el orden', () => {
    expect(streak(['2026-12-22', '2026-12-21', '2026-12-22', '2026-12-21'], today)).toBe(2);
  });
});
