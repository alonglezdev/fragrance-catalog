import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { StoreSettingsValues, SyncSettingsValues } from '../../../../core/api/api-models';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { CardComponent } from '../../../../shared/ui/card/card.component';
import { EmptyStateComponent } from '../../../../shared/ui/empty-state/empty-state.component';
import { SkeletonComponent } from '../../../../shared/ui/skeleton/skeleton.component';
import { StoreSettingsFormComponent } from '../components/store-settings-form/store-settings-form.component';
import { SyncSettingsFormComponent } from '../components/sync-settings-form/sync-settings-form.component';
import { SettingsStore } from '../data-access/settings.store';

/** Settings of the sync and of the store, each saved on its own. */
@Component({
  selector: 'app-settings-page',
  imports: [
    ButtonComponent,
    CardComponent,
    EmptyStateComponent,
    SkeletonComponent,
    StoreSettingsFormComponent,
    SyncSettingsFormComponent,
  ],
  providers: [SettingsStore],
  templateUrl: './settings-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsPage {
  protected readonly store = inject(SettingsStore);

  protected saveSync(settings: SyncSettingsValues): void {
    void this.store.saveSync(settings);
  }

  protected saveStore(settings: StoreSettingsValues): void {
    void this.store.saveStore(settings);
  }
}
