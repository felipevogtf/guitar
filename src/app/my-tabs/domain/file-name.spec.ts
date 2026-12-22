import { describe, expect, it } from 'vitest';
import { isSupportedTab, titleFromFileName } from './file-name';

describe('isSupportedTab', () => {
  it('acepta las extensiones de Guitar Pro sin importar mayúsculas', () => {
    for (const name of ['a.gp5', 'a.GP4', 'a.gp3', 'a.gpx', 'a.gp']) {
      expect(isSupportedTab(name)).toBe(true);
    }
  });

  it('rechaza otros formatos y nombres sin extensión', () => {
    for (const name of ['a.pdf', 'a.txt', 'gp5', 'a.gp5.zip', '']) {
      expect(isSupportedTab(name)).toBe(false);
    }
  });
});

describe('titleFromFileName', () => {
  it('quita la extensión', () => {
    expect(titleFromFileName('Arpegio Am.gp5')).toBe('Arpegio Am');
  });

  it('conserva los puntos intermedios', () => {
    expect(titleFromFileName('v1.2 escala.gp4')).toBe('v1.2 escala');
  });
});
