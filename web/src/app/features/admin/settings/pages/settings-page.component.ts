import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { StoreSettingsValues, SyncSettingsValues } from '../../../../core/api/api-models';
import { UnsavedChangesService } from '../../../../core/unsaved-changes/unsaved-changes.service';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { CardComponent } from '../../../../shared/ui/card/card.component';
import { EmptyStateComponent } from '../../../../shared/ui/empty-state/empty-state.component';
import { SkeletonComponent } from '../../../../shared/ui/skeleton/skeleton.component';
import { StoreSettingsFormComponent } from '../components/store-settings-form/store-settings-form.component';
import { SyncSettingsFormComponent } from '../components/sync-settings-form/sync-settings-form.component';
import { SettingsStore } from '../data-access/settings.store';
import { PageHeaderComponent } from '../../../../shared/ui/page-header/page-header.component';

/** Settings of the sync and of the store, each saved on its own; leaving with either form changed asks first. */
@Component({
  selector: 'app-settings-page',
  imports: [
    PageHeaderComponent,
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
  protected readonly isSyncDirty = signal(false);
  protected readonly isStoreDirty = signal(false);

  constructor() {
    const hasUnsavedChanges = computed(() => this.isSyncDirty() || this.isStoreDirty());
    inject(UnsavedChangesService).track(hasUnsavedChanges, inject(DestroyRef));
  }

  protected saveSync(settings: SyncSettingsValues): void {
    void this.store.saveSync(settings);
  }

  protected saveStore(settings: StoreSettingsValues): void {
    void this.store.saveStore(settings);
  }
}
