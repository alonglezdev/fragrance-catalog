import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { outputFromObservable, toObservable } from '@angular/core/rxjs-interop';
import { hasSameValues } from '../../../../../shared/util/has-same-values';
import { StoreSettings, StoreSettingsValues } from '../../../../../core/api/api-models';
import { ErrorMessage, messageForCode } from '../../../../../core/errors/error-messages';
import { ButtonComponent, ButtonVariant } from '../../../../../shared/ui/button/button.component';
import { TextFieldComponent } from '../../../../../shared/ui/text-field/text-field.component';
import { TextareaFieldComponent } from '../../../../../shared/ui/textarea-field/textarea-field.component';
import { FieldCodes, fieldError, formLevelErrors } from '../../../../../core/errors/field-errors';
import { messagePlaceholders, storeSettingLimits } from '../../data-access/settings-limits';
import { exampleWhatsAppMessage } from '../../data-access/whatsapp-message';

type StoreField = keyof StoreSettingsValues;

type StoreDraft = Readonly<Record<StoreField, string>>;

const storeFieldCodes: FieldCodes<StoreField> = {
  storeName: ['StoreNameRequired', 'StoreNameTooLong'],
  whatsAppNumber: ['InvalidWhatsAppNumber'],
  whatsAppMessageTemplate: [
    'MessageTemplateRequired',
    'MessageTemplateTooLong',
    'UnknownPlaceholder',
  ],
  instagramUrl: ['InvalidInstagramUrl'],
  facebookUrl: ['InvalidFacebookUrl'],
  businessHours: ['BusinessHoursTooLong'],
};

const draftOf = (settings: StoreSettings): StoreDraft => ({
  storeName: settings.storeName,
  whatsAppNumber: settings.whatsAppNumber,
  whatsAppMessageTemplate: settings.whatsAppMessageTemplate,
  instagramUrl: settings.instagramUrl ?? '',
  facebookUrl: settings.facebookUrl ?? '',
  businessHours: settings.businessHours ?? '',
});

const blankToNull = (value: string): string | null => {
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
};

const messageTemplateRows = 3;

/** Settings of the store: its name, the WhatsApp number and the message with its preview, and the social links and hours the footer shows. */
@Component({
  selector: 'app-store-settings-form',
  imports: [ButtonComponent, TextFieldComponent, TextareaFieldComponent],
  templateUrl: './store-settings-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StoreSettingsFormComponent {
  /** Settings saved today. */
  readonly settings = input.required<StoreSettings>();
  /** Errors the API found in the last save. */
  readonly errors = input<readonly ErrorMessage[]>([]);
  /** Whether the form is being saved. */
  readonly isSaving = input(false);
  /** The administrator saves the settings. */
  readonly saveRequested = output<StoreSettingsValues>();

  protected readonly limits = storeSettingLimits;
  protected readonly placeholders = messagePlaceholders;
  protected readonly templateRows = messageTemplateRows;
  protected readonly draft = linkedSignal<StoreDraft>(() => draftOf(this.settings()));
  protected readonly isSubmitted = linkedSignal({
    source: this.settings,
    computation: () => false,
  });
  protected readonly topErrors = computed(() => formLevelErrors(this.errors(), storeFieldCodes));
  protected readonly hasTopErrors = computed(() => this.topErrors().length > 0);
  protected readonly isDirty = computed(
    () => !hasSameValues(this.draft(), draftOf(this.settings())),
  );
  /** Whether the form holds changes that were not saved, every time that changes. */
  readonly dirtyChange = outputFromObservable(toObservable(this.isDirty));
  protected readonly saveVariant = computed<ButtonVariant>(() =>
    this.isDirty() ? 'primary' : 'secondary',
  );
  protected readonly messagePreview = computed(() =>
    exampleWhatsAppMessage(this.draft().whatsAppMessageTemplate),
  );

  protected change(change: Partial<StoreDraft>): void {
    this.draft.update((draft) => ({ ...draft, ...change }));
  }

  protected errorOf(field: StoreField): string | null {
    if (this.isSubmitted() && field === 'storeName' && this.draft().storeName.trim() === '') {
      return messageForCode('StoreNameRequired');
    }
    if (
      this.isSubmitted() &&
      field === 'whatsAppMessageTemplate' &&
      this.draft().whatsAppMessageTemplate.trim() === ''
    ) {
      return messageForCode('MessageTemplateRequired');
    }
    return fieldError(this.errors(), storeFieldCodes, field);
  }

  protected submit(event: Event): void {
    event.preventDefault();
    this.isSubmitted.set(true);
    const draft = this.draft();
    if (draft.storeName.trim() === '' || draft.whatsAppMessageTemplate.trim() === '') {
      return;
    }
    this.saveRequested.emit({
      storeName: draft.storeName.trim(),
      whatsAppNumber: draft.whatsAppNumber.trim(),
      whatsAppMessageTemplate: draft.whatsAppMessageTemplate,
      instagramUrl: blankToNull(draft.instagramUrl),
      facebookUrl: blankToNull(draft.facebookUrl),
      businessHours: blankToNull(draft.businessHours),
    });
  }
}
