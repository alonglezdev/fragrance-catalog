import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { SyncSettings, SyncSettingsValues } from '../../../../../core/api/api-models';
import { ErrorMessage, formMessages } from '../../../../../core/errors/error-messages';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { NumberFieldComponent } from '../../../../../shared/ui/number-field/number-field.component';
import { TextFieldComponent } from '../../../../../shared/ui/text-field/text-field.component';
import { ToggleComponent } from '../../../../../shared/ui/toggle/toggle.component';
import { FieldCodes, fieldError, formLevelErrors } from '../../data-access/field-errors';
import { syncSettingLimits } from '../../data-access/settings-limits';

type SyncField =
  | 'dailySyncTime'
  | 'timeZoneId'
  | 'failureThresholdPercent'
  | 'delayBetweenRequestsMs'
  | 'requestTimeoutSeconds';

interface SyncDraft {
  readonly isDailySyncEnabled: boolean;
  readonly dailySyncTime: string;
  readonly timeZoneId: string;
  readonly failureThresholdPercent: number | null;
  readonly delayBetweenRequestsMs: number | null;
  readonly requestTimeoutSeconds: number | null;
}

const syncFieldCodes: FieldCodes<SyncField> = {
  dailySyncTime: ['DailySyncTimeNotWholeMinute'],
  timeZoneId: ['UnknownTimeZone'],
  failureThresholdPercent: ['FailureThresholdPercentOutOfRange'],
  delayBetweenRequestsMs: ['DelayBetweenRequestsOutOfRange'],
  requestTimeoutSeconds: ['RequestTimeoutOutOfRange'],
};

const hoursAndMinutesLength = 5;
const zeroSeconds = ':00';

/** Settings of the daily sync: whether it runs, when, and how gently it reads the supplier. */
@Component({
  selector: 'app-sync-settings-form',
  imports: [ButtonComponent, NumberFieldComponent, TextFieldComponent, ToggleComponent],
  templateUrl: './sync-settings-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SyncSettingsFormComponent {
  /** Settings saved today. */
  readonly settings = input.required<SyncSettings>();
  /** Errors the API found in the last save. */
  readonly errors = input<readonly ErrorMessage[]>([]);
  /** Whether the form is being saved. */
  readonly isSaving = input(false);
  /** The administrator saves the settings. */
  readonly saveRequested = output<SyncSettingsValues>();

  protected readonly limits = syncSettingLimits;
  protected readonly draft = linkedSignal<SyncDraft>(() => ({
    ...this.settings(),
    dailySyncTime: this.settings().dailySyncTime.slice(0, hoursAndMinutesLength),
  }));
  protected readonly isSubmitted = linkedSignal({
    source: this.settings,
    computation: () => false,
  });
  protected readonly topErrors = computed(() => formLevelErrors(this.errors(), syncFieldCodes));
  protected readonly hasTopErrors = computed(() => this.topErrors().length > 0);

  protected change(change: Partial<SyncDraft>): void {
    this.draft.update((draft) => ({ ...draft, ...change }));
  }

  protected errorOf(field: SyncField): string | null {
    const value = this.draft()[field];
    if (this.isSubmitted() && (value === null || value === '')) {
      return formMessages.requiredValue;
    }
    return fieldError(this.errors(), syncFieldCodes, field);
  }

  protected submit(event: Event): void {
    event.preventDefault();
    this.isSubmitted.set(true);
    const draft = this.draft();
    const { failureThresholdPercent, delayBetweenRequestsMs, requestTimeoutSeconds } = draft;
    if (
      failureThresholdPercent === null ||
      delayBetweenRequestsMs === null ||
      requestTimeoutSeconds === null ||
      draft.dailySyncTime === '' ||
      draft.timeZoneId.trim() === ''
    ) {
      return;
    }
    this.saveRequested.emit({
      isDailySyncEnabled: draft.isDailySyncEnabled,
      dailySyncTime: `${draft.dailySyncTime}${zeroSeconds}`,
      timeZoneId: draft.timeZoneId.trim(),
      failureThresholdPercent,
      delayBetweenRequestsMs,
      requestTimeoutSeconds,
    });
  }
}
