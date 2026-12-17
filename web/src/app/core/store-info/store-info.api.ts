import { httpResource, HttpResourceRef } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { StoreInfo } from '../api/api-models';

/** Reads the public data of the store: its name, its WhatsApp contact, its social links and its hours. */
@Injectable({ providedIn: 'root' })
export class StoreInfoApi {
  /** Store data as a resource; must be created where injection works. */
  storeInfo(): HttpResourceRef<StoreInfo | undefined> {
    return httpResource<StoreInfo>(() => '/api/catalog/store');
  }
}
