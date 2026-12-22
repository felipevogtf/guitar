import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Shell } from '@core/layout/shell/shell';
import { ConfirmHost } from '@shared/ui/confirm-dialog/confirm-host';
import { ToastHost } from '@shared/ui/toast/toast-host';

@Component({
  selector: 'app-root',
  imports: [Shell, ToastHost, ConfirmHost],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="noise" aria-hidden="true" [style.background-image]="noiseUrl"></div>
    <app-shell />
    <app-toast-host />
    <app-confirm-host />
  `,
})
export class App {
  /** La textura vive en `public/textures`; se resuelve contra el <base href> (GitHub Pages sirve bajo /guitar/). */
  protected readonly noiseUrl = `url("${new URL('textures/noise.png', inject(DOCUMENT).baseURI).href}")`;
}
