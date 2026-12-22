import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Alert } from '@shared/ui/alert/alert';
import { Button } from '@shared/ui/button/button';
import { EmptyState } from '@shared/ui/empty-state/empty-state';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { Skeleton } from '@shared/ui/skeleton/skeleton';
import { TextInput } from '@shared/ui/text-input/text-input';
import { CategorySection } from '../../components/category-section/category-section';
import { TabListItem } from '../../components/tab-list-item/tab-list-item';
import { CatalogStore } from '../../data-access/catalog.store';

@Component({
  selector: 'app-exercises-page',
  imports: [
    FormsModule,
    Alert,
    Button,
    EmptyState,
    PageHeader,
    Skeleton,
    TextInput,
    CategorySection,
    TabListItem,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './exercises-page.html',
  styleUrl: './exercises-page.scss',
})
export class ExercisesPage {
  protected readonly catalog = inject(CatalogStore);

  constructor() {
    void this.catalog.load();
  }
}
