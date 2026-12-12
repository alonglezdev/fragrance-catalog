import { ChangeDetectionStrategy, Component } from '@angular/core';
import { perfumePageTexts } from '../../data-access/catalog-labels';

/** Plate shown where a perfume photo should be, when it has none or it fails to load: a drawn bottle and "Sin foto". */
@Component({
  selector: 'app-photo-placeholder',
  template: `
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.25"
      stroke-linecap="round"
      stroke-linejoin="round"
      class="size-10"
      aria-hidden="true"
    >
      <path d="M10 2.5h4v3h-4z" />
      <path d="M9 5.5h6v2.5H9z" />
      <rect x="5.5" y="8" width="13" height="13.5" rx="2.5" />
      <path d="M9 14.5h6" />
    </svg>
    <span class="text-caption">{{ noPhoto }}</span>
  `,
  host: {
    class:
      'flex h-full w-full flex-col items-center justify-center gap-2 bg-surface-sunken text-muted',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PhotoPlaceholderComponent {
  protected readonly noPhoto = perfumePageTexts.noPhoto;
}
