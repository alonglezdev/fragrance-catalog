import { HttpClient, httpResource, HttpResourceRef } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  StoreSettings,
  StoreSettingsValues,
  SyncSettings,
  SyncSettingsValues,
} from '../../../../core/api/api-models';

const settingsPath = '/api/admin/settings';

/** Reads and saves the settings of the sync and of the store. */
@Injectable({ providedIn: 'root' })
export class SettingsApi {
  private readonly http = inject(HttpClient);

  /** Schedule and limits of the sync. Must be called where injection works. */
  syncSettings(): HttpResourceRef<SyncSettings | undefined> {
    return httpResource<SyncSettings>(() => `${settingsPath}/sync`);
  }

  /** Name, WhatsApp number and message of the store. Must be called where injection works. */
  storeSettings(): HttpResourceRef<StoreSettings | undefined> {
    return httpResource<StoreSettings>(() => `${settingsPath}/store`);
  }

  /** Saves the sync settings; out of range values come back as a 400 with their codes. */
  saveSyncSettings(settings: SyncSettingsValues): Promise<SyncSettings> {
    return firstValueFrom(this.http.put<SyncSettings>(`${settingsPath}/sync`, settings));
  }

  /** Saves the store settings; an invalid number or template comes back as a 400 with its codes. */
  saveStoreSettings(settings: StoreSettingsValues): Promise<StoreSettings> {
    return firstValueFrom(this.http.put<StoreSettings>(`${settingsPath}/store`, settings));
  }
}
