import { computed, inject, Injectable, signal } from '@angular/core';
import { StoreSettingsValues, SyncSettingsValues } from '../../../../core/api/api-models';
import {
  ErrorMessage,
  errorMessagesOf,
  firstErrorMessage,
} from '../../../../core/errors/error-messages';
import { ToastService } from '../../../../core/toast/toast.service';
import { settingsToastLabels } from './settings-labels';
import { SettingsApi } from './settings.api';

/** Which settings form a save came from. */
export type SettingsForm = 'sync' | 'store';

/** State of the settings page: the two forms load, save and fail on their own. */
@Injectable()
export class SettingsStore {
  private readonly api = inject(SettingsApi);
  private readonly toastService = inject(ToastService);
  private readonly sync = this.api.syncSettings();
  private readonly store = this.api.storeSettings();
  private readonly saveErrors = signal<Readonly<Record<SettingsForm, readonly ErrorMessage[]>>>({
    sync: [],
    store: [],
  });
  private readonly savingForms = signal<ReadonlySet<SettingsForm>>(new Set());

  /** Sync settings saved today, or undefined until they load. */
  readonly syncSettings = computed(() => this.sync.value());
  /** Store settings saved today, or undefined until they load. */
  readonly storeSettings = computed(() => this.store.value());
  /** Whether anything is loading for the first time. */
  readonly isLoading = computed(
    () =>
      (this.sync.isLoading() && !this.sync.hasValue()) ||
      (this.store.isLoading() && !this.store.hasValue()),
  );
  /** Message of a failed load, or null. */
  readonly errorMessage = computed(() => {
    const error = this.sync.error() ?? this.store.error();
    return error ? firstErrorMessage(error) : null;
  });

  /** Errors of the last save of a form. */
  errorsOf(form: SettingsForm): readonly ErrorMessage[] {
    return this.saveErrors()[form];
  }

  /** Whether a form is being saved. */
  isSaving(form: SettingsForm): boolean {
    return this.savingForms().has(form);
  }

  /** Loads both forms again. */
  retry(): void {
    this.sync.reload();
    this.store.reload();
  }

  /** Saves the sync settings. Returns whether they were saved. */
  saveSync(settings: SyncSettingsValues): Promise<boolean> {
    return this.save(
      'sync',
      async () => this.sync.set(await this.api.saveSyncSettings(settings)),
      settingsToastLabels.syncSaved,
    );
  }

  /** Saves the store settings. Returns whether they were saved. */
  saveStore(settings: StoreSettingsValues): Promise<boolean> {
    return this.save(
      'store',
      async () => this.store.set(await this.api.saveStoreSettings(settings)),
      settingsToastLabels.storeSaved,
    );
  }

  private async save(
    form: SettingsForm,
    request: () => Promise<void>,
    successMessage: string,
  ): Promise<boolean> {
    if (this.isSaving(form)) {
      return false;
    }
    this.setSaving(form, true);
    this.setErrors(form, []);
    try {
      await request();
      this.toastService.success(successMessage);
      return true;
    } catch (error: unknown) {
      this.setErrors(form, errorMessagesOf(error));
      return false;
    } finally {
      this.setSaving(form, false);
    }
  }

  private setErrors(form: SettingsForm, errors: readonly ErrorMessage[]): void {
    this.saveErrors.update((current) => ({ ...current, [form]: errors }));
  }

  private setSaving(form: SettingsForm, isSaving: boolean): void {
    this.savingForms.update((forms) => {
      const next = new Set(forms);
      if (isSaving) {
        next.add(form);
      } else {
        next.delete(form);
      }
      return next;
    });
  }
}
