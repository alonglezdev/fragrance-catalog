import { computed, inject, Injectable } from '@angular/core';
import { StoreInfoApi } from './store-info.api';

/** Name of the store for headers, footers and page titles, loaded once per visit. */
@Injectable({ providedIn: 'root' })
export class StoreInfoStore {
  private readonly storeInfo = inject(StoreInfoApi).storeInfo();

  /** Name of the store, empty until it loads. */
  readonly storeName = computed(() => this.storeInfo.value()?.storeName ?? '');
  /** Whether the store has a WhatsApp number for orders. */
  readonly hasWhatsApp = computed(() => this.storeInfo.value()?.hasWhatsApp ?? false);
}
