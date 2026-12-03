import { NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { photoAlt } from '../../data-access/catalog-labels';

interface GalleryPhoto {
  readonly url: string;
  readonly alt: string;
  readonly position: number;
}

/** Photos of a perfume, swiped sideways on a phone, with dots to jump between them. The first one loads first. */
@Component({
  selector: 'app-product-gallery',
  imports: [NgOptimizedImage],
  templateUrl: './product-gallery.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductGalleryComponent {
  /** Addresses of the photos, in order. */
  readonly imageUrls = input.required<readonly string[]>();
  /** Brand of the perfume, for the alternative text. */
  readonly brandName = input.required<string>();
  /** Name of the perfume, for the alternative text. */
  readonly productName = input.required<string>();

  private readonly track = viewChild<ElementRef<HTMLElement>>('track');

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
    const base = 'size-2.5 rounded-pill transition-colors';
    return index === this.activeIndex() ? `${base} bg-primary` : `${base} bg-border-strong`;
  }

  protected dotLabel(photo: GalleryPhoto): string {
    return `Ver foto ${photo.position} de ${this.imageUrls().length}`;
  }

  protected ariaCurrentOf(index: number): 'true' | null {
    return index === this.activeIndex() ? 'true' : null;
  }
}
