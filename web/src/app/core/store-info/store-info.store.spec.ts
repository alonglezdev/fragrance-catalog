import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { StoreInfo } from '../api/api-models';
import { StoreInfoStore } from './store-info.store';

const storeWithoutContact: StoreInfo = {
  storeName: 'Tienda',
  hasWhatsApp: false,
  whatsAppUrl: null,
  whatsAppNumber: null,
  instagramUrl: null,
  facebookUrl: null,
  businessHours: null,
};

const loadStore = async (storeInfo: StoreInfo): Promise<StoreInfoStore> => {
  TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  const store = TestBed.inject(StoreInfoStore);
  TestBed.tick();
  TestBed.inject(HttpTestingController).expectOne('/api/catalog/store').flush(storeInfo);
  await TestBed.inject(ApplicationRef).whenStable();
  return store;
};

describe('StoreInfoStore', () => {
  it('shows the WhatsApp number the way customers in Mexico write it', async () => {
    const store = await loadStore({
      ...storeWithoutContact,
      hasWhatsApp: true,
      whatsAppUrl: 'https://wa.me/523312345678',
      whatsAppNumber: '523312345678',
    });

    expect(store.whatsAppNumber()).toBe('33 1234 5678');
  });

  it('has no WhatsApp number when the store has none', async () => {
    const store = await loadStore(storeWithoutContact);

    expect(store.whatsAppNumber()).toBeNull();
  });
});
