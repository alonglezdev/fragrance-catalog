import { NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { perfumePageTexts, photoAlt } from '../../data-access/catalog-labels';
import { PhotoPlaceholderComponent } from '../photo-placeholder/photo-placeholder.component';

interface GalleryPhoto {
  readonly url: string;
  readonly alt: string;
  readonly position: number;
}

/**
 * Photos of a perfume, swiped sideways. On a phone, dots on the photo jump between them; from tablets up, thumbnails
 * under it do, so a mouse does not have to drag. The first one loads first, and a photo that fails to load shows the
 * same "Sin foto" plate as the cards.
 */
@Component({
  selector: 'app-product-gallery',
  imports: [NgOptimizedImage, PhotoPlaceholderComponent],
  templateUrl: './product-gallery.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductGalleryComponent {
  /** Addresses of the photos, in order. */
  readonly imageUrls = input.required<readonly string[]>();
  /** Brand of the perfume, for the alternative text. */
  readonly brandName = input.required<string>();
  /** Name of the perfume as shown, without the brand, for the alternative text. */
  readonly productName = input.required<string>();

  private readonly track = viewChild<ElementRef<HTMLElement>>('track');
  private readonly failedUrls = linkedSignal<readonly string[], ReadonlySet<string>>({
    source: () => this.imageUrls(),
    computation: () => new Set<string>(),
  });

  protected readonly photosRegionLabel = perfumePageTexts.photosRegion;
  protected readonly activeIndex = signal(0);
  protected readonly photos = computed<GalleryPhoto[]>(() => {
    const urls = this.imageUrls();
    return urls.map((url, index) => ({
      url,
      position: index + 1,
      alt: photoAlt(this.brandName(), this.productName(), index + 1, urls.length),
    }));
  });
  protected readonly hasPhotos = computed(() => this.photos().length > 0);
  protected readonly hasSeveralPhotos = computed(() => this.imageUrls().length > 1);

  protected hasFailed(url: string): boolean {
    return this.failedUrls().has(url);
  }

  protected markAsFailed(url: string): void {
    this.failedUrls.update((failed) => new Set([...failed, url]));
  }

  protected updateActiveIndex(): void {
    const track = this.track()?.nativeElement;
    if (!track || track.clientWidth === 0) {
      return;
    }
    this.activeIndex.set(Math.round(track.scrollLeft / track.clientWidth));
  }

  protected showPhoto(index: number): void {
    const track = this.track()?.nativeElement;
    track?.scrollTo({ left: index * track.clientWidth, behavior: 'smooth' });
    this.activeIndex.set(index);
  }

  protected dotClasses(index: number): string {
    const base = 'size-2.5 rounded-pill ring-2 ring-surface-raised transition-colors';
    return index === this.activeIndex() ? `${base} bg-primary` : `${base} bg-border-strong`;
  }

  protected thumbnailClasses(index: number): string {
    return index === this.activeIndex()
      ? 'border-primary'
      : 'border-border hover:border-border-strong';
  }

  protected photoLabel(photo: GalleryPhoto): string {
    return `Ver foto ${photo.position} de ${this.imageUrls().length}`;
  }

  protected ariaCurrentOf(index: number): 'true' | null {
    return index === this.activeIndex() ? 'true' : null;
  }
}
