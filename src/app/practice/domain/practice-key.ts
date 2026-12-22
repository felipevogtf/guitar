import type { TabRef } from '@shared/util/tab-ref';

/** Clave estable de una tab en el registro de práctica: `catalog:<id>` o `local:<id>`. */
export function practiceKey(ref: TabRef): string {
  return `${ref.source}:${ref.id}`;
}

/** Día local como `YYYY-MM-DD` (no UTC: practicar a las 23:00 cuenta para ese día). */
export function dayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}
