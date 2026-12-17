import { inject } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';
import { UnsavedChangesService } from './unsaved-changes.service';

/** Keeps a screen with unsaved changes on screen until the administrator chooses to discard them. */
export const unsavedChangesGuard: CanDeactivateFn<unknown> = () =>
  inject(UnsavedChangesService).confirmLeave();
