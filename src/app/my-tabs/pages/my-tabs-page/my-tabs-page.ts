import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Alert } from '@shared/ui/alert/alert';
import { Button } from '@shared/ui/button/button';
import { ConfirmDialog } from '@shared/ui/confirm-dialog/confirm-dialog';
import { EmptyState } from '@shared/ui/empty-state/empty-state';
import { FileDropzone } from '@shared/ui/file-dropzone/file-dropzone';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { Skeleton } from '@shared/ui/skeleton/skeleton';
import { playerLink } from '@shared/util/tab-ref';
import { LocalTabItem } from '../../components/local-tab-item/local-tab-item';
import { LocalTabsStore } from '../../data-access/local-tabs.store';
import { ACCEPT } from '../../domain/file-name';
import { LocalTabMeta } from '../../models/local-tab';

@Component({
  selector: 'app-my-tabs-page',
  imports: [Alert, Button, EmptyState, FileDropzone, LocalTabItem, PageHeader, Skeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './my-tabs-page.html',
  styleUrl: './my-tabs-page.scss',
})
export class MyTabsPage {
  protected readonly store = inject(LocalTabsStore);
  private readonly confirm = inject(ConfirmDialog);
  private readonly router = inject(Router);

  protected readonly accept = ACCEPT;

  constructor() {
    void this.store.load();
  }

  protected async upload(files: File[]): Promise<void> {
    const lastId = await this.store.addFiles(files);
    // Si se subió un solo archivo, se abre directamente para tocarlo.
    if (lastId && files.length === 1) {
      void this.router.navigate(playerLink({ source: 'local', id: lastId }));
    }
  }

  protected async remove(tab: LocalTabMeta): Promise<void> {
    const confirmed = await this.confirm.ask({
      title: 'Eliminar tab',
      message: `"${tab.name}" se borrará de este navegador. No se puede deshacer.`,
      confirmLabel: 'Eliminar',
      tone: 'danger',
    });
    if (confirmed) await this.store.remove(tab.id);
  }
}
