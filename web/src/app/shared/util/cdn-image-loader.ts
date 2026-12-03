import { ImageLoaderConfig } from '@angular/common';

const widthSegment = /\/\d+w\//;

/**
 * Image loader for NgOptimizedImage. Product photos carry their width in the path (/stencil/1280w/), so each width of the
 * srcset is asked for by replacing that segment. Any other address is left as it is.
 */
export function cdnImageLoader(config: ImageLoaderConfig): string {
  if (!config.width || !widthSegment.test(config.src)) {
    return config.src;
  }
  return config.src.replace(widthSegment, `/${config.width}w/`);
}
