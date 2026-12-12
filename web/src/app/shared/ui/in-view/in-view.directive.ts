import { afterNextRender, DestroyRef, Directive, ElementRef, inject, output } from '@angular/core';

/**
 * Tells when its element enters or leaves the screen, so a page can react to what the customer is looking at, such as
 * showing a fixed bar once a button has scrolled away. Only in a browser that can tell; the server never emits.
 */
@Directive({ selector: '[appInView]' })
export class InViewDirective {
  /** Emits true when any part of the element is on screen and false when none is. */
  readonly appInView = output<boolean>();

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') {
        return;
      }
      const observer = new IntersectionObserver(([entry]) => {
        if (entry) {
          this.appInView.emit(entry.isIntersecting);
        }
      });
      observer.observe(element);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
