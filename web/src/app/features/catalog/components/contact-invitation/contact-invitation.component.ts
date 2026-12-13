import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { homeTexts } from '../../data-access/catalog-labels';

/**
 * Closing invitation of the public pages: for whoever did not find the perfume, a direct way to ask the store on
 * WhatsApp. Only shown when the store has a number, so the page decides whether to render it.
 */
@Component({
  selector: 'app-contact-invitation',
  imports: [ButtonComponent],
  templateUrl: './contact-invitation.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactInvitationComponent {
  readonly whatsAppUrl = input.required<string>();

  protected readonly texts = homeTexts;
}
