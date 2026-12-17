import { httpResource, HttpResourceRef } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { PopularBrand } from '../api/api-models';

/** Reads the brands with the most visible perfumes, which the home page and the footer of the catalog both show. */
@Injectable({ providedIn: 'root' })
export class PopularBrandsApi {
  /** Popular brands as a resource; must be created where injection works. */
  popularBrands(): HttpResourceRef<PopularBrand[]> {
    return httpResource<PopularBrand[]>(() => '/api/catalog/brands/popular', {
      defaultValue: [],
    });
  }
}
