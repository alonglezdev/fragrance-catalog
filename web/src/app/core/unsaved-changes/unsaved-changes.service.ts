import { DOCUMENT } from '@angular/common';
import { computed, DestroyRef, inject, Injectable, Signal, signal } from '@angular/core';

type DiscardDecision = (shouldDiscard: boolean) => void;

/**
 * Knows whether a form of the panel has changes that were not saved, and asks before they are lost: on any navigation
 * away from its screen, on sign out, and on reloading or closing the tab. Each screen with a form tracks its own state;
 * the shell shows the one question while it is pending.
 */
@Injectable({ providedIn: 'root' })
export class UnsavedChangesService {
  private readonly sources = signal<readonly Signal<boolean>[]>([]);
  private readonly pendingDecision = signal<DiscardDecision | null>(null);

  /** Whether some form on screen has changes that were not saved. */
  readonly hasUnsavedChanges = computed(() => this.sources().some((isDirty) => isDirty()));
  /** Whether the question "¿Descartar los cambios?" is waiting for an answer. */
  readonly isAsking = computed(() => this.pendingDecision() !== null);

  constructor() {
    const window = inject(DOCUMENT).defaultView;
    if (!window) {
      return;
    }
    const warnBeforeUnload = (event: BeforeUnloadEvent): void => {
      if (this.hasUnsavedChanges()) {
        event.preventDefault();
      }
    };
    window.addEventListener('beforeunload', warnBeforeUnload);
    inject(DestroyRef).onDestroy(() =>
      window.removeEventListener('beforeunload', warnBeforeUnload),
    );
  }

  /** Follows whether a form has unsaved changes for as long as the component that owns it lives. */
  track(isDirty: Signal<boolean>, destroyRef: DestroyRef): void {
    this.sources.update((sources) => [...sources, isDirty]);
    destroyRef.onDestroy(() =>
      this.sources.update((sources) => sources.filter((source) => source !== isDirty)),
    );
  }

  /**
   * Resolves true when the screen can be left: there is nothing to lose, or the administrator chose to discard it. After
   * discarding, the changes no longer count, so the navigation that follows does not ask again.
   */
  async confirmLeave(): Promise<boolean> {
    if (!this.hasUnsavedChanges()) {
      return true;
    }
    this.pendingDecision()?.(false);
    const shouldDiscard = await new Promise<boolean>((resolve) =>
      this.pendingDecision.set(resolve),
    );
    if (shouldDiscard) {
      this.sources.set([]);
    }
    return shouldDiscard;
  }

  /** Answers the pending question: discard the changes, or keep editing. */
  answer(shouldDiscard: boolean): void {
    const decide = this.pendingDecision();
    this.pendingDecision.set(null);
    decide?.(shouldDiscard);
  }
}
