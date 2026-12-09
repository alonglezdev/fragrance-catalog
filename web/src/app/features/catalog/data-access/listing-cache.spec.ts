import { CatalogPage } from '../../../core/api/api-models';
import { ListingCache, rememberedListings } from './listing-cache';

const pageNumber = (page: number): CatalogPage => ({
  items: [],
  totalCount: 0,
  page,
  pageSize: 24,
  totalPages: 0,
});

describe('ListingCache', () => {
  it('finds a listing again by the same query only', () => {
    const cache = new ListingCache();
    cache.remember({ Page: 1 }, pageNumber(1));

    expect(cache.find({ Page: 1 })).toEqual(pageNumber(1));
    expect(cache.find({ Page: 2 })).toBeUndefined();
  });

  it('forgets the oldest listing when there are too many', () => {
    const cache = new ListingCache();
    for (let page = 1; page <= rememberedListings + 1; page++) {
      cache.remember({ Page: page }, pageNumber(page));
    }

    expect(cache.find({ Page: 1 })).toBeUndefined();
    expect(cache.find({ Page: 2 })).toBeDefined();
  });
});
