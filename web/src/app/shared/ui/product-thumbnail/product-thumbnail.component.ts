import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

const thumbnailSize = 48;

/**
 * Small photo of a perfume next to its name in the panel, or an empty frame when the supplier has no photo. The name is
 * always beside it, so the photo is decorative.
 */
@Component({
  selector: 'app-product-thumbnail',
  imports: [NgOptimizedImage],
  template: `
    <div class="relative size-12 shrink-0 overflow-hidden rounded-control bg-surface-sunken">
      @if (imageUrl(); as url) {
        <img [ngSrc]="url" [width]="size" [height]="size" alt="" class="size-full object-contain" />
      } @else {
        <span class="sr-only">Sin foto</span>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductThumbnailComponent {
  /** Address of the main photo, or null when the perfume has none. */
  readonly imageUrl = input.required<string | null>();

  protected readonly size = thumbnailSize;
}
