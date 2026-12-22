import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { PracticeStore } from '@practice/index';
import { Icon } from '@shared/ui/icon/icon';
import { IconButton } from '@shared/ui/icon-button/icon-button';
import { ListRow } from '@shared/ui/list-row/list-row';
import { TabRef, playerLink } from '@shared/util/tab-ref';
import { TabEntry } from '../../models/tab-entry';

/** Fila de una tab del catálogo: abre el reproductor, muestra lo practicado y permite marcarla favorita. */
@Component({
  selector: 'app-tab-list-item',
  imports: [Icon, IconButton, ListRow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-list-row [heading]="entry().title" [subtitle]="subtitle()" [link]="link()">
      <button
        trailing
        app-icon-button
        type="button"
        [label]="favorite() ? 'Quitar de favoritos' : 'Marcar como favorito'"
        [attr.aria-pressed]="favorite()"
        [style.color]="favorite() ? 'var(--warning)' : null"
        (click)="practice.toggleFavorite(ref())"
      >
        <app-icon name="star" [filled]="favorite()" />
      </button>
    </app-list-row>
  `,
})
export class TabListItem {
  protected readonly practice = inject(PracticeStore);

  readonly entry = input.required<TabEntry>();

  protected readonly ref = computed<TabRef>(() => ({ source: 'catalog', id: this.entry().id }));
  protected readonly favorite = computed(() => this.practice.isFavorite(this.ref()));
  protected readonly link = computed(() => playerLink(this.ref()));

  protected readonly subtitle = computed(() => {
    const bpm = this.entry().bpm;
    const parts = [bpm ? `${bpm} bpm` : '', this.practice.summary(this.ref())];
    return parts.filter(Boolean).join(' · ') || null;
  });
}
