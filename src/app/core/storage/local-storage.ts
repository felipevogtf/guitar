/**
 * Acceso a localStorage que nunca lanza: en modo privado o con el almacenamiento bloqueado
 * la app sigue funcionando y el estado vive solo en memoria.
 */

export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sin almacenamiento o cuota llena: se ignora.
  }
}
