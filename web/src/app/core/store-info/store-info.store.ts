import { computed, inject, Injectable } from '@angular/core';
import { formatPhoneNumber } from '../../shared/util/format-phone-number';
import { StoreInfoApi } from './store-info.api';

/** Name of the store and its WhatsApp chat for headers, footers and page titles, loaded once per visit. */
@Injectable({ providedIn: 'root' })
export class StoreInfoStore {
  private readonly storeInfo = inject(StoreInfoApi).storeInfo();
  private readonly loadedInfo = computed(() =>
    this.storeInfo.hasValue() ? this.storeInfo.value() : undefined,
  );

  /** Name of the store, empty until it loads. */
  readonly storeName = computed(() => this.loadedInfo()?.storeName ?? '');
  /** Whether the store has a WhatsApp number for orders. */
  readonly hasWhatsApp = computed(() => this.loadedInfo()?.hasWhatsApp ?? false);
  /** Link that opens a chat with the store on WhatsApp, or null when it has no number. */
  readonly whatsAppUrl = computed(() => this.loadedInfo()?.whatsAppUrl ?? null);
  /** WhatsApp number as customers in Mexico write it, such as "33 1234 5678", or null when the store has none. */
  readonly whatsAppNumber = computed(() => {
    const digits = this.loadedInfo()?.whatsAppNumber;
    return digits ? formatPhoneNumber(digits) : null;
  });
}
