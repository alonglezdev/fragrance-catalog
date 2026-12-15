import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Places where the store can be reached, each with its own drawn mark. */
export type SocialNetwork = 'instagram' | 'facebook' | 'whatsapp';

/**
 * Line drawing of a social network, in the color of the text around it. It is decorative: the link that holds it must
 * carry the name, such as "Instagram de la tienda". The size comes from the classes of the host.
 */
@Component({
  selector: 'app-social-icon',
  template: `
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.75"
      stroke-linecap="round"
      stroke-linejoin="round"
      class="size-full"
      aria-hidden="true"
      focusable="false"
    >
      @switch (network()) {
        @case ('instagram') {
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
          <circle cx="12" cy="12" r="3.75" />
          <circle cx="17.1" cy="6.9" r="0.6" fill="currentColor" />
        }
        @case ('facebook') {
          <path d="M16 3h-2.5A4 4 0 0 0 9.5 7v14" />
          <path d="M6.5 10.5h8.5" />
        }
        @case ('whatsapp') {
          <path d="M4 20l1.2-4A8.25 8.25 0 1 1 8.4 19z" />
          <path
            d="M9.1 8.2c-.4 2.7 3.6 6.8 6.5 6.6l.9-1.3-1.9-1.1-.9.8c-1-.4-2.3-1.7-2.7-2.7l.8-.9-1-1.9z"
          />
        }
      }
    </svg>
  `,
  host: { class: 'inline-flex shrink-0' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SocialIconComponent {
  /** Which network to draw. */
  readonly network = input.required<SocialNetwork>();
}
