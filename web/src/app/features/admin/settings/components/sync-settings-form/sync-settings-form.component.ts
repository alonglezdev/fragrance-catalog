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
import { SyncSettings, SyncSettingsValues } from '../../../../../core/api/api-models';
import { ErrorMessage, formMessages } from '../../../../../core/errors/error-messages';
import { ButtonComponent, ButtonVariant } from '../../../../../shared/ui/button/button.component';
import { NumberFieldComponent } from '../../../../../shared/ui/number-field/number-field.component';
import { TextFieldComponent } from '../../../../../shared/ui/text-field/text-field.component';
import { ToggleComponent } from '../../../../../shared/ui/toggle/toggle.component';
import { FieldCodes, fieldError, formLevelErrors } from '../../../../../core/errors/field-errors';
import { syncSettingLimits } from '../../data-access/settings-limits';

type AdvancedSyncField =
  'failureThresholdPercent' | 'delayBetweenRequestsMs' | 'requestTimeoutSeconds';

type SyncField = 'dailySyncTime' | AdvancedSyncField;

interface SyncDraft {
  readonly isDailySyncEnabled: boolean;
  readonly dailySyncTime: string;
  readonly failureThresholdPercent: number | null;
  readonly delayBetweenRequestsMs: number | null;
  readonly requestTimeoutSeconds: number | null;
}

const syncFieldCodes: FieldCodes<SyncField> = {
  dailySyncTime: ['DailySyncTimeNotWholeMinute'],
  failureThresholdPercent: ['FailureThresholdPercentOutOfRange'],
  delayBetweenRequestsMs: ['DelayBetweenRequestsOutOfRange'],
  requestTimeoutSeconds: ['RequestTimeoutOutOfRange'],
};

const advancedFields: readonly AdvancedSyncField[] = [
  'failureThresholdPercent',
  'delayBetweenRequestsMs',
  'requestTimeoutSeconds',
];
const hoursAndMinutesLength = 5;
const zeroSeconds = ':00';

const draftOf = (settings: SyncSettings): SyncDraft => ({
  isDailySyncEnabled: settings.isDailySyncEnabled,
  dailySyncTime: settings.dailySyncTime.slice(0, hoursAndMinutesLength),
  failureThresholdPercent: settings.failureThresholdPercent,
  delayBetweenRequestsMs: settings.delayBetweenRequestsMs,
  requestTimeoutSeconds: settings.requestTimeoutSeconds,
});

/**
 * Settings of the daily sync: whether it runs and at what time of Mexico City. How gently it reads the supplier lives in
 * an "Avanzado" section, closed until the administrator opens it or one of its fields has a problem.
 */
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
  protected readonly draft = linkedSignal<SyncDraft>(() => draftOf(this.settings()));
  protected readonly isDirty = computed(
    () => !hasSameValues(this.draft(), draftOf(this.settings())),
  );
  /** Whether the form holds changes that were not saved, every time that changes. */
  readonly dirtyChange = outputFromObservable(toObservable(this.isDirty));
  protected readonly saveVariant = computed<ButtonVariant>(() =>
    this.isDirty() ? 'primary' : 'secondary',
  );
  protected readonly isSubmitted = linkedSignal({
    source: this.settings,
    computation: () => false,
  });
  private readonly hasAdvancedApiErrors = computed(() =>
    advancedFields.some((field) => fieldError(this.errors(), syncFieldCodes, field) !== null),
  );
  protected readonly isAdvancedOpen = linkedSignal(() => this.hasAdvancedApiErrors());
  protected readonly topErrors = computed(() => formLevelErrors(this.errors(), syncFieldCodes));
  protected readonly hasTopErrors = computed(() => this.topErrors().length > 0);

  protected change(change: Partial<SyncDraft>): void {
    this.draft.update((draft) => ({ ...draft, ...change }));
  }

  protected changeAdvancedOpen(event: Event): void {
    this.isAdvancedOpen.set((event.target as HTMLDetailsElement).open);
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
      requestTimeoutSeconds === null
    ) {
      this.isAdvancedOpen.set(true);
      return;
    }
    if (draft.dailySyncTime === '') {
      return;
    }
    this.saveRequested.emit({
      isDailySyncEnabled: draft.isDailySyncEnabled,
      dailySyncTime: `${draft.dailySyncTime}${zeroSeconds}`,
      failureThresholdPercent,
      delayBetweenRequestsMs,
      requestTimeoutSeconds,
    });
  }
}
